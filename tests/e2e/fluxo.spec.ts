import { expect, test } from '@playwright/test';
import { ACTIVITIES, afterSolve, playSession, smallTargets, solveCurrent } from './helpers';

const TRACKERS =
  /facebook|fbcdn|google-analytics|googletagmanager|doubleclick|googlesyndication|hotjar|segment|mixpanel|amplitude|tiktok|clarity\.ms/i;

test.describe('Mundo do Conhecimento', () => {
  let external: string[];

  test.beforeEach(async ({ page }) => {
    external = [];
    page.on('request', (r) => {
      const u = new URL(r.url());
      if (
        !['localhost', '127.0.0.1'].includes(u.hostname) &&
        !u.protocol.startsWith('data') &&
        !u.protocol.startsWith('blob')
      )
        external.push(r.url());
    });
  });

  test.afterEach(() => {
    // Zero rastreadores e zero requisições para fora (fontes, scripts, CDN…).
    expect(
      external.filter((u) => TRACKERS.test(u)),
      'rastreadores',
    ).toEqual([]);
    expect(external, 'requisições externas').toEqual([]);
  });

  test('adulto cadastra a criança → criança joga → evolução aparece', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /Sou adulto/ }).click();
    await page.getByText('Sou o responsável').click();
    await page.getByRole('button', { name: 'Aceito e quero continuar' }).click();
    await page.fill('#apelido', 'Gabi');
    await page.getByRole('button', { name: 'Salvar' }).click();
    await page.getByRole('button', { name: /Jogar agora/ }).click();

    // Área da criança: mundo → Números → Contar até 5
    await expect(page).toHaveURL(/\/mundo$/);
    await expect(page.getByTestId('trilha-numeros')).toBeVisible();
    await expect(page.getByRole('button', { name: /Adicionar criança/ })).toHaveCount(0);
    expect(await smallTargets(page), 'alvos de toque < 64 px no mundo').toEqual([]);
    await page.getByTestId('trilha-numeros').click();
    await page.locator('[data-testid=fase-contar-5]').click({ force: true });
    await expect(page.getByTestId('ouvir-de-novo')).toBeVisible();
    await expect(page.getByTestId('enunciado')).not.toBeEmpty();
    expect(await smallTargets(page), 'alvos de toque < 64 px na atividade').toEqual([]);

    // 1º erro: acolhe, nunca "errado"
    const id = (await page.locator('[data-activity]').getAttribute('data-activity'))!;
    const act = ACTIVITIES[id]!;
    if (act.type === 'count-tap' || act.type === 'choose-image') {
      const wrong = await page
        .locator('[data-option]')
        .evaluateAll(
          (els, ans) => els.map((e) => e.getAttribute('data-option')).find((x) => x !== ans),
          act.answer,
        );
      if (wrong) await page.locator(`[data-option="${wrong}"]`).click({ force: true });
      await expect(page.locator('body')).not.toContainText(/errad|incorret/i);
    }

    await playSession(page);
    await expect(page.getByTestId('figurinha-nova')).toBeVisible();
    await expect(page.getByTestId('conquista-nova')).toBeVisible();
    // Os botões do fim aparecem sem rolar a tela.
    await expect(page.getByRole('button', { name: /Jogar mais/ })).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole('button', { name: /Descansar/ })).toBeInViewport({ ratio: 1 });

    // Coleção mostra a figurinha ganha
    await page.getByRole('button', { name: /Descansar/ }).click();
    await expect(page.getByTestId('despedida')).toBeVisible();
    await page.getByRole('button', { name: /Voltar ao mundo/ }).click();
    await page.waitForURL('**/mundo');
    await page.goto('/colecao');
    await expect(page.locator('[data-figurinha=fig-polvo][data-ganhou]')).toBeVisible();

    // Responsável vê a evolução
    await page.goto('/adulto');
    await page.getByRole('link', { name: /Ver evolução/ }).click();
    await expect(page.getByTestId('relatorio')).toBeVisible();
    await expect(page.getByTestId('kpi-Atividades feitas')).toContainText('5');
    await expect(page.getByTestId('sessoes-recentes')).toContainText('Contar até 5');
    await expect(page.getByTestId('sessoes-recentes')).toContainText('5/5');

    // Aba "Relatório": a semana em frases, palavras faladas e dicas para casa.
    await page
      .getByRole('navigation', { name: 'Seções' })
      .getByRole('link', { name: /Relatório/ })
      .click();
    await expect(page.getByTestId('relatorio-pais')).toBeVisible();
    await expect(page.getByTestId('frase-semana')).toContainText('Gabi brincou em 1 dia');
    await expect(page.locator('[data-dica]')).toHaveCount(3);
    await expect(page.getByTestId('palavras-faladas')).toBeVisible();
  });

  test('Nomes das coisas: sessão de vocabulário com alvos grandes', async ({ page }) => {
    test.setTimeout(180_000);
    await page.goto('/');
    await page.getByRole('button', { name: /Sou adulto/ }).click();
    await page.getByText('Sou o responsável').click();
    await page.getByRole('button', { name: 'Aceito e quero continuar' }).click();
    await page.fill('#apelido', 'Davi');
    await page.getByRole('button', { name: 'Salvar' }).click();
    await page.getByRole('button', { name: /Jogar agora/ }).click();

    await page.getByTestId('trilha-nomes').click();
    await page.locator('[data-testid=fase-bichos]').click({ force: true });
    const tipos = new Set<string>();
    for (let i = 0; i < 12 && !(await page.getByTestId('fim-sessao').count()); i++) {
      await page.locator('[data-activity]').waitFor();
      expect(await smallTargets(page), 'alvos de toque < 64 px').toEqual([]);
      await expect(page.locator('body')).not.toContainText(/errad|incorret/i);
      tipos.add((await solveCurrent(page)).type);
      await afterSolve(page);
    }
    await expect(page.getByTestId('fim-sessao')).toBeVisible();
    // Nível 1: parear igual → apontar → falar (See and Learn).
    for (const t of ['match', 'choose-image', 'say-word']) expect(tipos, t).toContain(t);
  });

  test('Brincar e pensar + Vista-se: cada brincadeira com alvos grandes', async ({ page }) => {
    test.setTimeout(240_000);
    await page.goto('/');
    await page.getByRole('button', { name: /Sou adulto/ }).click();
    await page.getByText('Sou o responsável').click();
    await page.getByRole('button', { name: 'Aceito e quero continuar' }).click();
    await page.fill('#apelido', 'Lia');
    await page.getByRole('button', { name: 'Salvar' }).click();
    await page.getByRole('button', { name: /Jogar agora/ }).click();
    await expect(page.getByTestId('trilha-brincar')).toBeVisible();

    const tipos = new Set<string>();
    const fases = ['quebra-cabeca', 'esconde', 'pregadores', 'livrinho', 'musica', 'memoria'].map(
      (f) => `/jogar/brincar/${f}`,
    );
    for (const url of [...fases, '/jogar/dia-a-dia/vestir']) {
      await page.goto(url);
      // Duas atividades de cada fase.
      for (let i = 0; i < 2 && !(await page.getByTestId('fim-sessao').count()); i++) {
        await page.locator('[data-activity]').waitFor();
        expect(await smallTargets(page), `${url}: alvos de toque < 64 px`).toEqual([]);
        await expect(page.locator('body')).not.toContainText(/errad|incorret/i);
        tipos.add((await solveCurrent(page)).type);
        await afterSolve(page);
      }
    }
    for (const t of ['puzzle', 'hide', 'clip', 'scene', 'dance', 'memory', 'dress'])
      expect(tipos, t).toContain(t);
  });

  test('sem nenhum script, fonte ou estilo de outro site', async ({ page }) => {
    await page.goto('/');
    const foreign = await page.evaluate(() =>
      [...document.querySelectorAll('script[src], link[href], img[src], iframe')]
        .map((e) => (e as HTMLScriptElement).src || (e as HTMLLinkElement).href)
        .filter((u) => u && new URL(u).origin !== location.origin),
    );
    expect(foreign).toEqual([]);
    await expect(page.locator('iframe')).toHaveCount(0);
  });

  test('a área dos pais abre direto, sem conta nem botão de segurar', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /Para os pais/ }).click();
    await expect(page.getByRole('button', { name: /Segure/ })).toHaveCount(0);
    await expect(page.locator('#conta')).toHaveCount(0);
    await expect(page.getByText('Sou o responsável')).toBeVisible();
  });
});
