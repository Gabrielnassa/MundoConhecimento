# CLAUDE.md — Mundo do Conhecimento Inclusivo

App educativo (PWA) para crianças com síndrome de Down (4–10 anos), TCC de Sistemas de Informação.
A especificação completa está em `SPEC.md`. Plano, modelo de dados e decisões em `docs/PLANO.md`.

## Comandos

```bash
npm run dev          # servidor de desenvolvimento (http://localhost:5173)
npm run build        # typecheck + build de produção (gera o service worker)
npm run build:demo   # build para página hospedada (dist-demo/: rotas em memória, sem service worker)
npm run check        # lint + typecheck + testes (rodar no fim de cada fase)
npm run test         # Vitest (motor, adaptação, componentes, conteúdo)
npm run e2e          # Playwright (fluxo completo + checagem de rastreadores)
npm run audio:manifest  # atualiza public/audio/manifest.json depois de gravar áudios
npm run assets:lista    # regenera ASSETS-PENDENTES.md (frases e áudios a gravar)
npm run voz:gerar       # gera a voz sintética offline das falas sem arquivo (docs/voz.md; precisa de .venv-voz)
```

## Regras do projeto (não negociáveis)

- **Acessibilidade vence** qualquer outra decisão. Avise o usuário quando trocar algo do SPEC por isso.
- Interface em **português do Brasil**, frases curtas (até ~6 palavras na área da criança).
- Na área da criança: nunca "errado", X vermelho, buzina, contagem regressiva, perda de estrela/ponto.
  O teste `src/content/content.test.ts` barra palavras proibidas no conteúdo.
- Alvos de toque ≥ 80 px na criança (mínimo absoluto 64 px), fonte ≥ 24 px.
- Toda instrução: imagem + texto visível + voz, com botão 🔊 "Ouvir de novo" sempre no canto superior esquerdo
  e 🏠 "Voltar" (um toque só, pedido do usuário) no direito.
- Zero rastreadores de terceiros, zero anúncios, zero scripts externos. Fontes vêm do npm (@fontsource).
- Não baixar imagens/sons/fontes da internet. Imagens são SVG próprios ou emoji (placeholder).
  O que falta produzir fica em `ASSETS-PENDENTES.md`.
- Dados da criança: só apelido, avatar e faixa de idade. Sem foto, sem nome completo.

## Arquitetura (resumo)

- `src/content/*.json` + `schema.ts` (Zod): atividades e trilhas. Novas atividades = editar JSON.
  A trilha "Nomes das coisas" é montada em `content/nomes.ts` a partir do banco `vocabulario.json`
  (palavra/tema novo = editar o banco). Tipos: choose-image, match, word-read, count-tap, trace,
  drag-drop, sequence, emotion, free-tap, say-word, sort, memory, body-tap,
  puzzle, hide, clip, scene, dance, dress e, no lugar "Vamos falar" (`falar.json`), mouth, blow, sound,
  syllables, phrase. Roupas e ordem de vestir em `content/roupas.ts` (sem imports).
  Sons da fala (ids para `phonemes` e para a fono) em `content/sons.ts`; a palavra do "Agora fale!"
  sai da comemoração em `content/falaAlvo.ts` (ambos sem imports).
- `src/engine/`: lógica pura e testada (frases sem repetir, escada de erro, sessão, adaptação).
  Sessão de vocabulário: 1–3 palavras em foco, passos por nível (`PASSOS_PALAVRA`), fecha com um jogo.
  `say-word`, `memory`, `dance` e os tipos de fala não são avaliados (`isScored`): não mudam nível nem percentuais.
  Fala: `engine/speech.ts` (detectores puros: som comprido, sopro, sílabas, fim de fala; `speechLevels` = nível
  pela prática) e `engine/speechReport.ts` (página da fono).
  `usePlacement` (uma peça por vez no alvo certo, com a escada de erro) serve quebra-cabeça, esconde e pregadores;
  `useDragPiece` faz o arrastar opcional (solta sobre `[data-drop]`).
- `src/activities/`: um componente por tipo; `ActivityRenderer` escolhe pelo `type`.
  Atividades de escolha usam o hook `useChoiceFeedback` (1º erro acolhe, 2º reduz e brilha, 3º demonstra).
- `src/audio/voice.ts`: `voice.speak(frase | texto)` → arquivo de voz (se listado em
  `public/audio/manifest.json`) ou TTS pt-BR só com voz natural do aparelho (a do Google **nunca**: pedido do usuário). Nunca rejeita.
  No demo (`build:demo`) os MP3 vão em pacotes (`scripts/audio-pacotes.mjs` → `audio/pacotes.json`), por causa do
  limite de 512 arquivos da página hospedada.
  Arquivos 🤖 sintéticos (OmniVoice, offline) estão em `public/audio/sinteticos.json`; gravação humana
  no mesmo caminho os substitui.
- `src/audio/mic.ts`: microfone **opcional e só no aparelho** (o adulto liga em Configurações → Fala).
  Quadros de 40 ms viram dB + clareza + tom e são descartados; nada é gravado nem enviado; mudo enquanto o
  app fala. Atividades escutam por `useListen`/`useSustainListen`/`useUtteranceListen`; o turno de fala
  (modelo → vez → feito, "Eu fiz!" sempre disponível, notas no modo fono) é `useSpeechTurn` + `SpeakControls`.
  "Agora fale!" depois do acerto: `features/child/FaleAgora.tsx`, aberto pela `SessionPage`.
- `src/audio/recordings.ts`: caminho da gravação de falas que vêm do conteúdo (lugares, fases,
  figurinhas, comemorações, palavras). Sem imports: `scripts/lista-assets.mjs` importa direto no Node.
  Fala nova no app = frase no catálogo (`phrases.ts`) ou função aqui, nunca string solta.
- `src/data/`: IndexedDB é a fonte principal (offline-first; versão 2 tem o store `speech` de tentativas de fala). Supabase é opcional (env `VITE_SUPABASE_*`),
  carregado só se configurado. `sync.ts` envia o que tem `synced = 0` e baixa o resto
  (detalhes em `docs/supabase.md`). RLS em `supabase/migrations/0001_schema.sql` e `0002_fala.sql`, testada com PGlite
  em `supabase/tests/rls.test.ts`.
- `src/engine/report.ts` (painel) e `src/engine/research.ts` (CSV anônimo + SUS): puros e testados.
- Área dos pais em `src/features/adult/` (rotas lazy), **livre** (sem portão: pedido do usuário; desvio do SPEC
  registrado em `docs/PLANO.md`). Aba "Relatório" (`ParentsReportPage`, `/adulto/relatorio/:childId?`):
  `engine/parentReport.ts` (semana, palavras faladas) + dicas para casa em `content/dicasCasa.ts`.
- Fala de palavras e frases: bolinhas por sílaba (`activities/SyllableBubbles.tsx`, sílabas de
  `content/silabas.ts`); a criança fala e toca cada bolinha (ou o microfone acende). Sem botão "Eu falei!".
  Página da fono: `/adulto/crianca/:id/fala` (sons em foco = `settings.speechTargets`, só filtra o lugar "Falar").
  Treino da fono (estilo SofiaFala): `settings.speechPlan` (`engine/treino.ts`: exercícios, palavras próprias,
  repetições "1 de 3", dias), editor `features/adult/TreinoEditor.tsx`, a criança joga em `/jogar/falar/treino`
  (cartão "⭐ Treino de hoje" no mapa, sem figurinha). Voz do adulto para palavras próprias: `audio/gravador.ts` +
  `data/vozAdulto.ts` (só no aparelho, `meta` `vozAdulto:<id>:<childId>`, tocada por `usarGravacaoLocal`).
  Espelho opcional na boca esperta (`activities/Espelho.tsx`, `settings.mirrorOn`): câmera só na tela, nunca gravada.

- Lugares livres (sem pontos, ficam no mundo, rotas lazy): `/desenhar` (`DesenharPage`, contornos e cores em
  `content/desenhos.ts`, balde em `features/child/desenho/floodFill.ts`; desenhos só no aparelho, store `drawings`
  da IndexedDB v3, máx. `MAX_DESENHOS`), `/cantar` (`CantarPage`, cantigas de **domínio público** com letra própria em
  `content/cantigas.ts`, tocadas por `audio/cantiga.ts`), `/falar-figuras` (prancha de comunicação, `content/prancha.ts`)
  e `/amigos` (fazendinha: 1 amigo a cada `ESTRELAS_POR_AMIGO` estrelas, `content/amigos.ts`; o baú do fim da sessão
  mostra os novos, `takeNewFriends`) e `/rotina` (agenda visual agora → depois, passos em `content/rotina.ts`,
  escolhidos em Configurações → Minha rotina = `settings.routine`; o dia fica na `meta` `rotinaDia:<id>`). Nunca usar músicas, nomes ou personagens de marcas (ex.: Galinha Pintadinha).
- Acerto: confete pequeno + `sfx.musiquinha()` (jingles sintetizados); sequência de acertos = confete grande.
  Ajustes sensoriais por criança: `jinglesOn`, `confettiOn` e o botão "Modo calmo" (Configurações).
  Penúltima atividade da sessão: "Mais uma e acabou!" e 🏁 na última fruta (`ProgressFruits ultima`).

## Documentos

`docs/PLANO.md` (plano, perguntas em aberto), `docs/adaptacao.md`, `docs/metricas.md`,
`docs/privacidade.md`, `docs/supabase.md`, `docs/pesquisa-atividades.md` (base pedagógica e fontes),
`docs/voz.md` (voz sintética e gravação), `docs/MELHORIAS.md` (próximos passos), `docs/TCC.md` (material da banca: requisito → evidência),
`ASSETS-PENDENTES.md` (gerado).

- Imagens do conteúdo são strings: `emoji:🍎`, `shape:circulo:azul`, `face:feliz`, `money:nota-2`,
  `dots:3`, `text:A`, `color:azul`, `mascot:pingo`, `img:/arquivo.svg`, com `@0.5` para escala.

## Convenções

- TypeScript estrito, `noUncheckedIndexedAccess`. Import com alias `@/`.
- Componentes pequenos, um por arquivo; constantes compartilhadas fora de arquivos de componente
  (regra react-refresh).
- Commits por fase, mensagem em português descrevendo a entrega.
- Área da criança: centralizar com `justify-center-safe` (com letra "Maior" o conteúdo não pode
  sumir para cima da área de rolagem). Ícones de tamanho fixo usam `rem`, não `em`.
- E2E: `npm run e2e` faz o build e sobe `vite preview` na porta 4173; falha se houver qualquer
  requisição para fora de localhost ou alvo de toque < 64 px na área da criança.
  `tests/e2e/fala.spec.ts` usa o microfone falso do Chromium; `afterSolve` (helpers) responde o "Agora fale!".
- Termos do domínio: "acerto sem ajuda" = `correct` (0 erros); "acerto com ajuda" = `correct_with_hint`
  (1–2 erros); "demonstrado" = `demonstrated` (3º erro, mãozinha mostrou).
