# CLAUDE.md — Mundo do Conhecimento Inclusivo

App educativo (PWA) para crianças com síndrome de Down (4–10 anos), TCC de Sistemas de Informação.
A especificação completa está em `SPEC.md`. Plano, modelo de dados e decisões em `docs/PLANO.md`.

## Comandos

```bash
npm run dev          # servidor de desenvolvimento (http://localhost:5173)
npm run build        # typecheck + build de produção (gera o service worker)
npm run check        # lint + typecheck + testes (rodar no fim de cada fase)
npm run test         # Vitest (motor, adaptação, componentes, conteúdo)
npm run e2e          # Playwright (fluxo completo + checagem de rastreadores)
npm run audio:manifest  # atualiza public/audio/manifest.json depois de gravar áudios
npm run assets:lista    # regenera ASSETS-PENDENTES.md (frases e áudios a gravar)
```

## Regras do projeto (não negociáveis)

- **Acessibilidade vence** qualquer outra decisão. Avise o usuário quando trocar algo do SPEC por isso.
- Interface em **português do Brasil**, frases curtas (até ~6 palavras na área da criança).
- Na área da criança: nunca "errado", X vermelho, buzina, contagem regressiva, perda de estrela/ponto.
  O teste `src/content/content.test.ts` barra palavras proibidas no conteúdo.
- Alvos de toque ≥ 80 px na criança (mínimo absoluto 64 px), fonte ≥ 24 px.
- Toda instrução: imagem + texto visível + voz, com botão 🔊 "Ouvir de novo" sempre no canto superior esquerdo
  e 🏠 "Voltar" (segurar 1 s) no direito.
- Zero rastreadores de terceiros, zero anúncios, zero scripts externos. Fontes vêm do npm (@fontsource).
- Não baixar imagens/sons/fontes da internet. Imagens são SVG próprios ou emoji (placeholder).
  O que falta produzir fica em `ASSETS-PENDENTES.md`.
- Dados da criança: só apelido, avatar e faixa de idade. Sem foto, sem nome completo.

## Arquitetura (resumo)

- `src/content/*.json` + `schema.ts` (Zod): atividades e trilhas. Novas atividades = editar JSON.
- `src/engine/`: lógica pura e testada (frases sem repetir, escada de erro, sessão, adaptação).
- `src/activities/`: um componente por tipo; `ActivityRenderer` escolhe pelo `type`.
  Atividades de escolha usam o hook `useChoiceFeedback` (1º erro acolhe, 2º reduz e brilha, 3º demonstra).
- `src/audio/voice.ts`: `voice.speak(frase | texto)` → arquivo gravado (se listado em
  `public/audio/manifest.json`) ou TTS pt-BR. Nunca rejeita.
- `src/data/`: IndexedDB é a fonte principal (offline-first). Supabase é opcional (env `VITE_SUPABASE_*`),
  com fila de sincronização (`synced = 0`).
- Imagens do conteúdo são strings: `emoji:🍎`, `shape:circulo:azul`, `face:feliz`, `money:nota-2`,
  `dots:3`, `text:A`, `color:azul`, `mascot:pingo`, `img:/arquivo.svg`, com `@0.5` para escala.

## Convenções

- TypeScript estrito, `noUncheckedIndexedAccess`. Import com alias `@/`.
- Componentes pequenos, um por arquivo; constantes compartilhadas fora de arquivos de componente
  (regra react-refresh).
- Commits por fase, mensagem em português descrevendo a entrega.
- Termos do domínio: "acerto sem ajuda" = `correct` (0 erros); "acerto com ajuda" = `correct_with_hint`
  (1–2 erros); "demonstrado" = `demonstrated` (3º erro, mãozinha mostrou).
