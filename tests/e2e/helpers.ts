import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, type Page } from '@playwright/test';
import { gerarNomes, type Vocabulario } from '../../src/content/nomes.ts';

type RawActivity = {
  id: string;
  type: string;
  answer?: string | string[];
  freeTap?: { taps: number };
  sort?: { items: { id: string; group: string }[] };
};

const content = fileURLToPath(new URL('../../src/content/', import.meta.url));
const nomes = gerarNomes(JSON.parse(readFileSync(`${content}vocabulario.json`, 'utf8')) as Vocabulario);
export const ACTIVITIES: Record<string, RawActivity> = Object.fromEntries(
  [
    ...(nomes.atividades as RawActivity[]),
    ...['primeiros-passos', 'letras', 'numeros', 'dia-a-dia'].flatMap(
      (t) => JSON.parse(readFileSync(`${content}atividades/${t}.json`, 'utf8')) as RawActivity[],
    ),
  ].map((a) => [a.id, a]),
);

/** Portão parental: segurar 3 s + conta fácil. */
export async function passGate(page: Page) {
  const hold = page.getByRole('button', { name: 'Segure por 3 segundos' });
  await hold.hover();
  await page.mouse.down();
  await page.waitForTimeout(3300);
  await page.mouse.up();
  const q = await page.locator('label[for=conta]').innerText();
  const [a, b] = (q.match(/\d+/g) ?? []).map(Number);
  await page.fill('#conta', String((a ?? 0) + (b ?? 0)));
  await page.getByRole('button', { name: 'Entrar' }).click();
}

/** Resolve a atividade atual tocando na resposta (ou contando antes). */
export async function solveCurrent(page: Page) {
  const el = page.locator('[data-activity]');
  await el.waitFor();
  const id = (await el.getAttribute('data-activity'))!;
  const act = ACTIVITIES[id]!;
  if (act.type === 'count-tap') {
    const objs = page.locator('[data-objeto]:not([disabled])');
    const n = await objs.count();
    for (let k = 0; k < n; k++) await objs.nth(k).click({ force: true });
  }
  if (act.type === 'say-word') {
    await page.getByTestId('eu-falei').click();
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

/** Joga a sessão inteira até a tela de fim. */
export async function playSession(page: Page) {
  for (let i = 0; i < 12; i++) {
    if (await page.getByTestId('fim-sessao').count()) return;
    await solveCurrent(page);
    await page.waitForFunction(
      () =>
        document.querySelector('[data-testid=fim-sessao]') ||
        document.querySelector('[data-testid=sessao]')?.getAttribute('data-status') === 'jogando',
      null,
      { timeout: 20_000 },
    );
  }
  await expect(page.getByTestId('fim-sessao')).toBeVisible();
}

/** Botões visíveis menores que o mínimo da área da criança (64 px). */
export async function smallTargets(page: Page) {
  return page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('button, [role=button], a')]
      .filter((b) => b.offsetParent !== null && !b.closest('[aria-hidden=true]'))
      .map((b) => ({
        name: b.getAttribute('aria-label') ?? b.textContent?.trim() ?? '',
        r: b.getBoundingClientRect(),
      }))
      .filter(({ r }) => r.width > 0 && Math.min(r.width, r.height) < 64)
      .map(({ name, r }) => `${name} (${Math.round(r.width)}×${Math.round(r.height)})`),
  );
}
