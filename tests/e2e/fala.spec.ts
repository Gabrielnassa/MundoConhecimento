import { expect, test } from '@playwright/test';
import { alvoFala } from '../../src/content/falaAlvo.ts';
import { ACTIVITIES, afterSolve, playSession, smallTargets, solveCurrent } from './helpers';

/**
 * Microfone falso do Chromium (um bipe): o app ouve só no aparelho.
 * Este arquivo precisa do próprio navegador (opções de lançamento).
 */
test.use({
  launchOptions: { args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] },
  permissions: ['microphone'],
});

test('Vamos falar: microfone no aparelho, "Agora fale!" e evolução para a fono', async ({ page }) => {
  test.setTimeout(300_000);
  const externas: string[] = [];
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (!['localhost', '127.0.0.1'].includes(u.hostname) && !/^(data|blob):/.test(u.protocol))
      externas.push(r.url());
  });

  // Adulto cadastra e liga o microfone (a permissão é pedida neste toque).
  await page.goto('/');
  await page.getByRole('button', { name: /Sou adulto/ }).click();
  await page.getByText('Sou o responsável').click();
  await page.getByRole('button', { name: 'Aceito e quero continuar' }).click();
  await page.fill('#apelido', 'Bia');
  await page.getByRole('button', { name: 'Salvar' }).click();
  await page.locator('a[href$="/config"]').first().click();
  await expect(page.getByText('Nada é gravado nem enviado', { exact: false })).toBeVisible();
  await page.locator('#microfone').click();
  await expect(page.locator('#microfone')).toBeChecked({ timeout: 10_000 });
  await page.getByRole('button', { name: 'Salvar' }).click();
  await page.getByRole('link', { name: 'Crianças', exact: true }).click();
  await page.getByRole('button', { name: /Jogar agora/ }).click();

  // Criança: o lugar "Vamos falar" vem primeiro no mundo.
  await expect(page).toHaveURL(/\/mundo$/);
  await page.getByTestId('trilha-falar').click();
  await expect(page.getByTestId('fase-boca-esperta')).toBeVisible();
  await page.goto('/jogar/falar/sons-compridos');
  await page.locator('[data-activity]').waitFor();
  expect(await smallTargets(page), 'alvos de toque < 64 px na fala').toEqual([]);
  await expect(page.getByTestId('ouvindo')).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('body')).not.toContainText(/errad|incorret/i);
  await playSession(page);
  await expect(page.getByTestId('fim-sessao')).toBeVisible();

  // "Agora fale!" depois de um acerto em outro lugar.
  await page.goto('/jogar/numeros/contar-5');
  const id = (await page.locator('[data-activity]').getAttribute('data-activity'))!;
  await solveCurrent(page);
  await expect(page.getByTestId('fale-agora')).toBeVisible({ timeout: 20_000 });
  // A palavra pedida é a da atividade que a criança acabou de acertar.
  const esperado = alvoFala(ACTIVITIES[id] as unknown as Parameters<typeof alvoFala>[0])!.texto;
  await expect(page.getByTestId('fale-alvo')).toHaveText(new RegExp(esperado, 'i'));
  await expect(page.locator('[data-bolinha]').first()).toBeVisible();
  expect(await smallTargets(page), 'alvos de toque < 64 px no "Agora fale!"').toEqual([]);
  await expect(page.getByTestId('fale-agora').getByTestId('fale-depois')).toBeVisible();
  expect(await afterSolve(page)).toBe(true);
  await page.locator('[data-activity]').waitFor();

  // Fono: escolhe os sons e vê a evolução.
  await page.goto('/adulto');
  await page.getByRole('link', { name: /Ver evolução/ }).click();
  await page.getByRole('button', { name: /Fala/ }).click();
  await expect(page.getByTestId('fala-fono')).toBeVisible();
  await expect(page.getByTestId('fala-etapas')).toContainText('Sons compridos');
  await expect(page.getByTestId('fala-etapas')).toContainText('Agora fale!');
  await expect(page.getByTestId('fala-sons')).toBeVisible();
  await page.locator('[data-som-alvo=s]').check();
  await expect(page.getByTestId('sons-treino')).toContainText('1 som(ns) em foco');

  expect(externas, 'requisições externas').toEqual([]);
});
