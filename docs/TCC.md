# Material para a banca — Mundo do Conhecimento Inclusivo

Este documento liga **cada requisito** do projeto (`SPEC.md`) ao **que foi feito** e à
**evidência** de que funciona (teste automático, arquivo, documento). Serve de roteiro
para escrever a monografia e para responder à banca.

> Números de 05/12/2026. Para conferir de novo: `npm run check` (lint + tipos + testes) e
> `npm run e2e` (fluxo completo no navegador).

## 1. O app em números

| Item                                     | Quantidade                                                                                                     |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Lugares (trilhas) no mundo               | 7: Primeiros passos, Letras, Números, Dia a dia, Nomes das coisas, Brincar e pensar, Vamos falar               |
| Fases                                    | 47                                                                                                             |
| Atividades                               | 682 (24 tipos diferentes)                                                                                      |
| Habilidades acompanhadas                 | 47                                                                                                             |
| Palavras do banco de vocabulário         | 82, em 7 temas                                                                                                 |
| Lugares livres (sem pontos)              | Desenhar, Cantar (6 cantigas), Falar com figuras (6 grupos), Meus amigos (24 bichos), Minha rotina (19 passos) |
| Falas com voz gravada/sintética          | ~915 arquivos (voz natural, gerada offline, sem nuvem)                                                         |
| Testes unitários e de componente         | 261, em 33 arquivos (Vitest)                                                                                   |
| Testes de ponta a ponta                  | 7 cenários (Playwright, tablet)                                                                                |
| Rastreadores, anúncios, scripts externos | **0** (verificado em todo teste de ponta a ponta)                                                              |

## 2. Rastreabilidade: requisito → implementação → evidência

### 2.1 Perfil de aprendizagem (SPEC §3)

| Regra                     | Como foi feito                                                                            | Evidência                                                             |
| ------------------------- | ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| 1. Visual primeiro        | Toda atividade tem imagem; mãozinha demonstra no 3º erro                                  | `src/activities/*`, `useChoiceFeedback`                               |
| 2. Áudio complementa      | Frase curta + texto visível + botão 🔊 "Ouvir de novo" fixo no canto superior esquerdo    | `components/child/TopBar.tsx`; `content.test.ts` (tamanho das frases) |
| 3. Uma coisa por vez      | Uma pergunta por tela, sem animação de fundo durante a pergunta                           | Telas em `src/activities/`                                            |
| 4. Sessões curtas         | 5 atividades (3–10 nas configurações), celebração no fim, aviso "Mais uma e acabou!" + 🏁 | `engine/session.ts`, `SessionPage.tsx`, `ProgressFruits.tsx`          |
| 5. Aprendizagem sem erro  | Escada de erro: acolhe → reduz e brilha → demonstra                                       | `engine/feedback.ts` + testes; `docs/adaptacao.md` §1                 |
| 6. Repetição com variação | Mesma palavra em vários formatos (ver, ouvir, ler, falar, jogo)                           | `content/nomes.ts`, `PASSOS_PALAVRA`                                  |
| 7. Rotina previsível      | Mesmo layout em todas as telas; agenda visual "Minha rotina"                              | `TopBar`, `RotinaPage.tsx`, `rotina.test.ts`                          |
| 8. Motricidade            | Só toque simples; arrastar é opcional com encaixe; alvos ≥ 64 px                          | `useDragPiece`, `usePlacement`; e2e mede todos os alvos               |
| 9. Autonomia              | A ajuda some quando a criança acerta sozinha (sobe de nível)                              | `engine/adaptation.ts` + testes                                       |

### 2.2 Feedback (SPEC §6.2 e §6.3)

| Requisito                                                | Evidência                                                                 |
| -------------------------------------------------------- | ------------------------------------------------------------------------- |
| Acerto: som + animação + frase falada                    | `sfx.musiquinha()`, confete, `voice.speak`; teste do `useChoiceFeedback`  |
| Frase nunca repete duas vezes seguidas                   | `engine/feedback.ts` (teste: 1000 sorteios sem repetir)                   |
| Sequência de acertos → confete grande                    | `SessionPage.tsx`                                                         |
| Erro: nunca "errado", X vermelho, buzina, perda de ponto | `content.test.ts` barra palavras proibidas; sem som de buzina em `sfx.ts` |
| Chega ao acerto no máximo na 3ª tentativa                | Testes da escada de erro; resultado `demonstrated`                        |

### 2.3 Adaptação (SPEC §6.4)

Algoritmo explicado em `docs/adaptacao.md`: 4 níveis de suporte; **sobe** com 4 de 5
acertos sem ajuda; **desce** com 3 acertos com ajuda seguidos; revisão espaçada leve;
habilidade **dominada** = 80 % sem ajuda em 3 sessões. Lógica pura em `src/engine/`,
coberta por testes unitários (`adaptation.test.ts`, `session.test.ts`).

### 2.4 Recompensas (SPEC §6.5)

Estrelas, figurinhas por fase, "Dias que brinquei" (nunca zera), conquistas só positivas,
fazendinha de amigos (1 bicho a cada 8 estrelas, com som e nome). Nada é sorteado por
dinheiro, nada expira, nada se perde. Evidência: `engine/achievements.ts` e testes, e2e
`extras.spec.ts` (baú e amigos).

### 2.5 Conteúdo (SPEC §7)

As 4 trilhas pedidas mais 3 novas, baseadas na pesquisa (`docs/pesquisa-atividades.md`):
vocabulário ("Nomes das coisas"), estimulação cognitiva ("Brincar e pensar") e fala
("Vamos falar", inspirada no SofiaFala). Conteúdo em JSON validado com Zod: atividade nova
= editar JSON (`src/content/schema.ts`, teste `content.test.ts`).

### 2.6 Som e voz (SPEC §8)

- `voice.speak(frase)`: arquivo de voz → voz natural do aparelho (nunca a do Google, por
  pedido) → só texto. Nunca trava a atividade.
- Voz sintética gerada **offline** (sem enviar texto para a nuvem), conferida por
  reconhecimento de fala; gravação humana substitui no mesmo caminho (`docs/voz.md`).
- Efeitos sintetizados (Web Audio), música opcional que abaixa durante a fala,
  `prefers-reduced-motion` e "Modo calmo" (desliga festa, confete, música e movimento).

### 2.6.1 Treino da fono (comparado ao SofiaFala/USP)

A fono monta o treino de cada criança como no SofiaFala: exercícios (boca, sopro,
sons, sílabas, palavras, frases), **palavras próprias** com a voz do adulto gravada
no aparelho, **repetições** ("1 de 3") e **dias da semana**; a criança vê "⭐ Treino
de hoje" e a fono vê os dias feitos na semana. Diferença de projeto: aqui nada da
criança é gravado (a câmera, se ligada, é só espelho). Evidência: `engine/treino.test.ts`,
`Espelho.test.tsx` e o e2e `fala.spec.ts` (monta o treino, grava a voz com o
microfone falso, joga o treino e confere a semana). Comparativo completo em
`docs/pesquisa-atividades.md`.

### 2.7 Arquitetura (SPEC §9)

React + TypeScript estrito + Vite + Tailwind, Zustand, TanStack Query, Zod, Howler,
IndexedDB (offline-first) e Supabase **opcional** com Row Level Security. A RLS é testada
num Postgres em memória (PGlite): `supabase/tests/rls.test.ts` prova que um responsável não
lê os dados de outro e que o professor só vê crianças da sua turma.

### 2.8 Dados para a pesquisa (SPEC §10)

| Requisito                                    | Evidência                                                                                                 |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Tempo, erros, nível de suporte por tentativa | Store `attempts` (`src/data/types.ts`)                                                                    |
| Sessão: duração, concluída/abandonada, onde  | Store `sessions`                                                                                          |
| Evolução por habilidade                      | Painel do adulto + `engine/report.ts` (testado)                                                           |
| CSV anônimo                                  | `engine/research.ts`: só pseudônimo (ex.: C-7F3K) e faixa de idade; teste confere que apelido não aparece |
| Questionário SUS                             | Aba Pesquisa (`ResearchPage.tsx`), cálculo `susScore` testado                                             |
| O que é coletado e por quê                   | `docs/metricas.md`, `docs/privacidade.md`                                                                 |

### 2.9 Requisitos não funcionais (SPEC §11)

| Requisito                     | Evidência                                                                                    |
| ----------------------------- | -------------------------------------------------------------------------------------------- |
| Alvos ≥ 64 px na criança      | Todo e2e mede os botões de cada tela e falha se algum for menor                              |
| Fonte ≥ 24 px, contraste alto | Tokens do tema; letra "Maior" nas configurações                                              |
| Sem rastreadores              | e2e falha com qualquer requisição para fora de `localhost` (`fluxo.spec.ts`)                 |
| Offline                       | PWA com service worker; IndexedDB como fonte principal; sincroniza depois (`sync.ts`)        |
| LGPD art. 14 / ECA Digital    | Termo do responsável, só apelido/avatar/faixa de idade, sem foto, excluir criança apaga tudo |
| Testes                        | Vitest (motor, adaptação, componentes, conteúdo, RLS) + Playwright                           |

### 2.10 Critérios de aceite (SPEC §13)

| Critério                                         | Situação                            | Evidência                                    |
| ------------------------------------------------ | ----------------------------------- | -------------------------------------------- |
| Criança que não lê completa uma sessão sozinha   | ✅ técnico; ⏳ validar com crianças | e2e `fluxo.spec.ts`; teste com usuários (§4) |
| Todo acerto: som + animação + frase, sem repetir | ✅                                  | testes de feedback e do sorteio de frases    |
| Todo erro acolhe; acerto até a 3ª tentativa      | ✅                                  | testes da escada de erro                     |
| Nenhuma palavra proibida na área da criança      | ✅                                  | `content.test.ts`                            |
| Funciona offline e sincroniza                    | ✅                                  | `sync.test.ts`; service worker no build      |
| Adulto vê o que a criança domina em < 3 toques   | ✅                                  | Para os pais → criança → "Já sabe"           |
| CSV sem dado que identifique                     | ✅                                  | `research.test.ts`                           |
| Nenhuma requisição a rastreadores                | ✅                                  | todos os e2e                                 |

## 3. Desvios do SPEC (decisões conscientes)

Registrados em `docs/PLANO.md`, todos por pedido do usuário ou por acessibilidade:

- **Sem portão parental**: a área dos pais abre direto. Proteção recomendada: Acesso
  Guiado (iPhone) / Fixar app (Android).
- **🏠 Voltar com um toque** (o SPEC pedia segurar): nada se perde ao sair.
- **Bolinhas por sílaba** no lugar de "Eu falei!": imitação e segmentação silábica têm
  evidência na síndrome de Down.
- **Câmera só como espelho** (opcional): a imagem não é gravada nem analisada; o SofiaFala filma.
- **Microfone opcional**: só no aparelho; o som vira números (volume, clareza) e é
  descartado na hora. Nada é gravado ou enviado.

## 4. Protocolo de avaliação sugerido

**Desenho:** estudo de casos múltiplos (2 a 6 crianças), 4 a 6 semanas, 3 a 5 sessões
curtas por semana, em casa e/ou na escola parceira. Com amostra pequena, descrever cada
criança (linha de base → intervenção) é mais honesto que médias de grupo.

1. **Ética:** submeter ao Comitê de Ética em Pesquisa (Plataforma Brasil), seguindo as
   Resoluções CNS 466/2012 e 510/2016. TCLE para os responsáveis, termo de assentimento
   (com figuras) para a criança, e liberdade de parar a qualquer momento. O app já registra
   o aceite e permite excluir os dados.
2. **Linha de base (semana 1):** primeiras sessões de cada habilidade no nível inicial.
3. **Uso (semanas 2 a 5):** registro automático de tentativas e sessões.
4. **Medidas** (definições em `docs/metricas.md`): taxa de acerto sem ajuda por semana,
   ajuda necessária (erros antes do acerto, % demonstrado), nível de suporte, tempo de
   resposta (mediana), sessões concluídas e ponto de abandono, habilidades dominadas,
   palavras faladas (relatório dos pais).
5. **Usabilidade:** SUS com responsáveis e professores no fim (aba Pesquisa). Referência:
   68 = média; 72+ = bom; 85+ = excelente (Bangor, Kortum e Miller, 2009).
6. **Qualitativo:** entrevista curta com responsáveis e professores ("o que a criança
   mais gostou", "onde travou"), diário de observação das sessões.
7. **Análise:** exportar o CSV anônimo e usar o exemplo em pandas de `docs/metricas.md`;
   gráfico por criança com a evolução semanal de cada habilidade.

## 5. Limitações (para a seção de discussão)

- Imagens ainda são emoji/SVG provisórios; vozes são sintéticas até a gravação humana
  (`ASSETS-PENDENTES.md` lista o que falta).
- O reconhecimento de fala é só de presença de som/sopro/sílabas, não avalia a
  pronúncia: é apoio à prática, não diagnóstico fonoaudiológico.
- Desempenho (primeira carga < 3 s em 4G) ainda precisa ser medido em aparelho real
  (Lighthouse no celular).
- O app não substitui terapia; é um complemento lúdico para casa e escola.

## 6. Sugestão de figuras para a monografia

1. Tela "Quem vai jogar?" e o mundo com os lugares.
2. Uma atividade nos 3 momentos da escada de erro (acolhe → brilha → mãozinha).
3. Comemoração do acerto e o baú com o amigo novo.
4. "Minha rotina" (agora → depois) e "Falar com figuras".
5. Painel do adulto ("Já sabe") e relatório dos pais.
6. Diagrama da arquitetura offline-first (IndexedDB ↔ Supabase opcional).
7. Fluxograma do algoritmo de adaptação (`docs/adaptacao.md`).

## 7. Como reproduzir

```bash
npm install
npm run check      # lint + tipos + 261 testes
npm run e2e        # fluxo completo no navegador, sem rastreadores
npm run dev        # http://localhost:5173
```
