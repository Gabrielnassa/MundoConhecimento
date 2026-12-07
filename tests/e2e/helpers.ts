import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, type Page } from '@playwright/test';
import { gerarNomes, type Vocabulario } from '../../src/content/nomes.ts';
import { podeVestir, type Roupa } from '../../src/content/roupas.ts';

type RawActivity = {
  id: string;
  type: string;
  answer?: string | string[];
  freeTap?: { taps: number };
  sort?: { items: { id: string; group: string }[] };
  dress?: { pieces: Roupa[] };
};

const content = fileURLToPath(new URL('../../src/content/', import.meta.url));
const nomes = gerarNomes(JSON.parse(readFileSync(`${content}vocabulario.json`, 'utf8')) as Vocabulario);
export const ACTIVITIES: Record<string, RawActivity> = Object.fromEntries(
  [
    ...(nomes.atividades as RawActivity[]),
    ...['falar', 'primeiros-passos', 'letras', 'numeros', 'dia-a-dia', 'brincar'].flatMap(
      (t) => JSON.parse(readFileSync(`${content}atividades/${t}.json`, 'utf8')) as RawActivity[],
    ),
  ].map((a) => [a.id, a]),
);

const FALA_TIPOS = new Set(['say-word', 'mouth', 'blow', 'sound', 'syllables', 'phrase']);

/** Resolve a atividade atual tocando na resposta (ou contando antes). */
export async function solveCurrent(page: Page) {
  const el = page.locator('[data-activity]');
  await el.waitFor();
  const id = (await el.getAttribute('data-activity'))!;
  // Palavras próprias do treino da fono não estão nos JSON: o tipo vem da tela.
  const act = ACTIVITIES[id] ?? ({ id, type: (await el.getAttribute('data-type'))! } as RawActivity);
  if (act.type === 'count-tap') {
    const objs = page.locator('[data-objeto]:not([disabled])');
    const n = await objs.count();
    for (let k = 0; k < n; k++) await objs.nth(k).click({ force: true });
  }
  if (FALA_TIPOS.has(act.type)) {
    // "Eu fiz!" (boca: um toque por movimento; sapo: um por pulo) ou, nas
    // palavras e frases, uma bolinha por sílaba / uma figura por palavra.
    // O microfone (se ligado) pode terminar antes: os botões somem.
    const fiz = page.locator(
      '[data-testid=eu-fiz], [data-bolinha]:not([data-acesa]):enabled, [data-palavra-frase]:not([data-acesa]):enabled',
    );
    await page
      .waitForFunction(
        () =>
          document.querySelector('[data-testid=eu-fiz]') ||
          document.querySelector('[data-bolinha]:enabled, [data-palavra-frase]:enabled'),
        null,
        { timeout: 10_000 },
      )
      .catch(() => {});
    for (let k = 0; k < 12 && (await fiz.count()); k++) {
      await fiz
        .first()
        .click({ timeout: 2000 })
        .catch(() => {});
      await page.waitForTimeout(150);
    }
    // O brinquedo comemora um instante antes da festa da sessão.
    await page.waitForFunction(
      () =>
        document.querySelector('[data-testid=fim-sessao]') ||
        document.querySelector('[data-testid=sessao]')?.getAttribute('data-status') !== 'jogando',
      null,
      { timeout: 15_000 },
    );
  } else if (act.type === 'sort') {
    const objeto = page.getByTestId('objeto-separar');
    while (await objeto.count()) {
      const item = await objeto.getAttribute('data-item');
      const grupo = act.sort?.items.find((i) => i.id === item)?.group;
      await page.locator(`[data-group="${grupo}"]`).click();
      await page.waitForFunction(
        (prev) => document.querySelector('[data-testid=objeto-separar]')?.getAttribute('data-item') !== prev,
        item,
      );
    }
  } else if (act.type === 'memory') {
    // Espera as cartas virarem (depois de a criança olhar todas abertas).
    await page.locator('[data-card]:not([data-up])').first().waitFor({ timeout: 15_000 });
    const ids = await page
      .locator('[data-card]')
      .evaluateAll((els) => [...new Set(els.map((e) => e.getAttribute('data-card')))]);
    for (const id of ids) {
      const par = page.locator(`[data-card="${id}"]`);
      await par.nth(0).click();
      await par.nth(1).click();
    }
    // A memória termina um instante depois do último par (a festa vem depois).
    await page.waitForFunction(
      () =>
        document.querySelector('[data-testid=fim-sessao]') ||
        document.querySelector('[data-testid=sessao]')?.getAttribute('data-status') !== 'jogando',
    );
  } else if (act.type === 'puzzle' || act.type === 'clip') {
    // Uma peça (ou pregador) por vez: tocar no lugar dela.
    const [peca, attr, alvo] =
      act.type === 'puzzle' ? ['peca', 'data-piece', 'data-slot'] : ['pregador', 'data-pin', 'data-card'];
    const atual = page.getByTestId(peca);
    while (await atual.count()) {
      const pid = await atual.first().getAttribute(attr);
      await page.locator(`[${alvo}="${pid}"]`).click();
      await page.waitForFunction(
        ([sel, a, prev]) => document.querySelector(sel!)?.getAttribute(a!) !== prev,
        [`[data-testid=${peca}]`, attr, pid],
      );
    }
  } else if (act.type === 'hide') {
    await page.waitForFunction(
      () => document.querySelector('[data-testid=esconde]')?.getAttribute('data-fase') === 'escolha',
      null,
      { timeout: 15_000 },
    );
    await page.locator('[data-testid=objeto-escondido] ~ [data-cover]').click();
  } else if (act.type === 'dance') {
    const fiz = page.getByTestId('eu-fiz');
    for (let k = 0; k < 4 && (await fiz.count()); k++) {
      await fiz.click();
      await page.waitForTimeout(150);
    }
  } else if (act.type === 'dress') {
    const pecas = act.dress?.pieces ?? [];
    const figura = page.getByTestId('figura-vestir');
    for (let k = 0; k < pecas.length && (await page.locator('[data-roupa]').count()); k++) {
      const vestidas = ((await figura.getAttribute('data-vestidas')) ?? '')
        .split(' ')
        .filter(Boolean) as Roupa[];
      const vistas = (await page
        .locator('[data-roupa]')
        .evaluateAll((els) => els.map((e) => e.getAttribute('data-roupa')))) as Roupa[];
      const prox = vistas.find((r) => podeVestir(r, vestidas, pecas))!;
      await page.locator(`[data-roupa="${prox}"]`).click();
      await page.waitForTimeout(150);
    }
  } else if (act.type === 'body-tap') {
    await page.locator(`[data-part="${act.answer}"]`).first().click();
  } else if (act.type === 'free-tap') {
    const box = (await page.getByTestId('area-toque').boundingBox())!;
    for (let k = 0; k < (act.freeTap?.taps ?? 8); k++)
      await page.mouse.click(box.x + 40 + k * 30, box.y + 60);
  } else if (Array.isArray(act.answer)) {
    const shown = await page
      .locator('[data-option]')
      .evaluateAll((els) => els.map((e) => e.getAttribute('data-option')));
    for (const o of act.answer.filter((x) => shown.includes(x)))
      await page.locator(`[data-option="${o}"]`).click({ force: true });
  } else {
    await page.locator(`[data-option="${act.answer}"]`).click({ force: true });
  }
  return act;
}

/**
 * Depois do acerto: espera a próxima atividade (ou o fim). Se vier o
 * "Agora fale!", toca nas bolinhas das sílabas (ou em "Depois", com `pular`).
 * Devolve se o "Agora fale!" apareceu.
 */
export async function afterSolve(page: Page, { pular = false } = {}) {
  const pronto = () =>
    page.waitForFunction(
      () =>
        document.querySelector('[data-testid=fim-sessao]') ||
        document.querySelector('[data-testid=fale-agora]') ||
        document.querySelector('[data-testid=sessao]')?.getAttribute('data-status') === 'jogando',
      null,
      { timeout: 20_000 },
    );
  await pronto();
  const fale = page.getByTestId('fale-agora');
  const apareceu = (await fale.count()) > 0;
  if (apareceu) {
    // Com o microfone ligado, ele pode perceber a fala e fechar sozinho antes do toque.
    if (pular)
      await fale
        .getByTestId('fale-depois')
        .click({ timeout: 5000 })
        .catch(() => {});
    else {
      const bolinha = fale.locator('[data-bolinha]:not([data-acesa]):enabled');
      await bolinha
        .first()
        .waitFor({ timeout: 8000 })
        .catch(() => {});
      for (let k = 0; k < 10 && (await bolinha.count()); k++)
        await bolinha
          .first()
          .click({ timeout: 2000 })
          .catch(() => {});
    }
    await fale.waitFor({ state: 'detached', timeout: 15_000 });
    await pronto();
  }
  return apareceu;
}

/** Joga a sessão inteira até a tela de fim. */
export async function playSession(page: Page) {
  for (let i = 0; i < 12; i++) {
    if (await page.getByTestId('fim-sessao').count()) return;
    await solveCurrent(page);
    await afterSolve(page);
    // Uma frutinha acesa por atividade terminada (nunca duas).
    if (!(await page.getByTestId('fim-sessao').count()))
      expect(await page.locator('[data-testid=progresso-frutas] [data-cheia=true]').count()).toBe(i + 1);
  }
  await expect(page.getByTestId('fim-sessao')).toBeVisible();
}

/**
 * Botões visíveis menores que o mínimo da área da criança (64 px).
 * Mede a caixa do layout (offsetWidth/Height), sem as animações de transform
 * (ex.: a carta da memória girando fica fininha por um instante).
 */
export async function smallTargets(page: Page) {
  return page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('button, [role=button], a')]
      .filter((b) => b.offsetParent !== null && !b.closest('[aria-hidden=true]'))
      .map((b) => ({
        name: b.getAttribute('aria-label') ?? b.textContent?.trim() ?? '',
        w: b.offsetWidth,
        h: b.offsetHeight,
      }))
      .filter(({ w, h }) => w > 0 && Math.min(w, h) < 64)
      .map(({ name, w, h }) => `${name} (${w}×${h})`),
  );
}
