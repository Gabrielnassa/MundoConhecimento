import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, type Page } from '@playwright/test';

type RawActivity = { id: string; type: string; answer?: string | string[]; freeTap?: { taps: number } };

const dir = fileURLToPath(new URL('../../src/content/atividades/', import.meta.url));
export const ACTIVITIES: Record<string, RawActivity> = Object.fromEntries(
  ['primeiros-passos', 'letras', 'numeros', 'dia-a-dia'].flatMap((t) =>
    (JSON.parse(readFileSync(`${dir}${t}.json`, 'utf8')) as RawActivity[]).map((a) => [a.id, a]),
  ),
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
  if (act.type === 'free-tap') {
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
