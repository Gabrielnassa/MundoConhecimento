import { expect, test } from '@playwright/test';
import { smallTargets } from './helpers';

/** Lugares livres: desenhar, cantar, falar com figuras e meus amigos. */
test('Desenhar, Cantar, Falar com figuras e Meus amigos', async ({ page }) => {
  test.setTimeout(120_000);
  const externas: string[] = [];
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (!['localhost', '127.0.0.1'].includes(u.hostname) && !/^(data|blob):/.test(u.protocol))
      externas.push(r.url());
  });

  await page.goto('/');
  await page.getByRole('button', { name: /Sou adulto/ }).click();
  await page.getByText('Sou o responsável').click();
  await page.getByRole('button', { name: 'Aceito e quero continuar' }).click();
  await page.fill('#apelido', 'Teo');
  await page.getByRole('button', { name: 'Salvar' }).click();
  await page.getByRole('button', { name: /Jogar agora/ }).click();
  await expect(page).toHaveURL(/\/mundo$/);
  await expect(page.getByTestId('extra-desenhar')).toBeVisible();
  await expect(page.getByRole('button', { name: /Adicionar criança/ })).toHaveCount(0);
  expect(await smallTargets(page), 'alvos < 64 px no mundo').toEqual([]);

  // Desenhar: escolhe o sol, pinta com o balde, guarda.
  await page.getByTestId('extra-desenhar').click();
  await expect(page.getByTestId('escolher-desenho')).toBeVisible();
  expect(await smallTargets(page), 'alvos < 64 px no desenho').toEqual([]);
  await page.locator('[data-contorno=sol]').click();
  await expect(page.getByTestId('escolher-desenho')).toBeHidden();
  await page.locator('[data-cor=azul]').click();
  await page.locator('[data-ferramenta=balde]').click();
  const tela = page.getByTestId('tela-desenho');
  const box = (await tela.boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  const azul = await tela.evaluate((c: HTMLCanvasElement) => {
    const d = c.getContext('2d')!.getImageData(Math.floor(c.width / 2), Math.floor(c.height / 2), 1, 1).data;
    return [d[0], d[1], d[2]];
  });
  expect(azul).toEqual([30, 136, 229]);
  await page.getByTestId('guardar-desenho').click();
  await page.locator('[data-ferramenta=outro]').click();
  await expect(page.locator('[data-desenho]')).toHaveCount(1);
  await page.locator('[data-contorno=branco]').click();
  await page.getByTestId('voltar').click();

  // Cantar: a letra anda no ritmo da música.
  await page.getByTestId('extra-cantar').click();
  expect(await smallTargets(page), 'alvos < 64 px nas músicas').toEqual([]);
  await page.locator('[data-cantiga=estrelinha]').click();
  await page.getByTestId('tocar').click();
  await expect(page.locator('[data-testid=letra] [data-ativa]')).toBeVisible();
  await expect(page.getByTestId('letra')).toHaveAttribute('data-linha', '1', { timeout: 12_000 });
  expect(await smallTargets(page), 'alvos < 64 px no palco').toEqual([]);
  await page.getByTestId('pausar').click();
  await expect(page.getByTestId('tocar')).toContainText('Continuar');
  await page.getByTestId('voltar').click();
  await page.getByTestId('voltar').click();

  // Falar com figuras: "Eu quero" + "Água" vira uma frase.
  await page.getByTestId('extra-falar-figuras').click();
  expect(await smallTargets(page), 'alvos < 64 px na prancha').toEqual([]);
  await page.locator('[data-cartao="Eu quero"]').click();
  await page.locator('[data-categoria=comer]').click();
  await page.locator('[data-cartao="Água"]').click();
  await expect(page.locator('[data-testid=frase] li')).toHaveCount(2);
  await expect(page.getByTestId('frase')).toContainText('Água');
  await expect(page.getByTestId('falar-frase')).toBeEnabled();
  await page.getByTestId('voltar').click();

  // Minha rotina: agora → feito → o "depois" vira "agora".
  await page.getByTestId('extra-rotina').click();
  await expect(page.getByTestId('agora')).toHaveAttribute('data-passo', 'acordar');
  await expect(page.getByTestId('depois')).toHaveAttribute('data-passo', 'escovar');
  expect(await smallTargets(page), 'alvos < 64 px na rotina').toEqual([]);
  await page.getByTestId('feito').click();
  await expect(page.locator('[data-testid=agora][data-passo=escovar]')).toBeVisible();
  await expect(page.getByTestId('agora')).toHaveCount(1);
  await expect(page.locator('[data-testid=dia] [data-feito]')).toHaveCount(1);
  await page.getByTestId('voltar').click();

  // Meus amigos: sem estrelas ainda, mostra quanto falta para o primeiro.
  await page.getByTestId('extra-amigos').click();
  await expect(page.getByTestId('proximo-amigo')).toBeVisible();
  await expect(page.locator('body')).not.toContainText(/errad|incorret/i);

  expect(externas, 'requisições externas').toEqual([]);
});
