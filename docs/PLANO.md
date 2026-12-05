# Plano do projeto — Mundo do Conhecimento Inclusivo

Este documento responde à seção 0 do `SPEC.md`: arquitetura, modelo de dados, fases e perguntas em aberto.
Também traz as sugestões pedidas na seção 14 (nome, mascotes e paleta).

## 1. Decisões de arquitetura

| Tema                  | Decisão                                                                                   | Por quê                                                                                                                                                                           |
| --------------------- | ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Base                  | Vite + React 19 + TypeScript estrito                                                      | Rápido, padrão de mercado, igual ao protótipo (fácil de comparar no TCC).                                                                                                         |
| Roteamento            | **React Router** (v8, modo biblioteca)                                                    | API estável e muito documentada, sem geração de código. O ganho de tipagem do TanStack Router é pequeno para ~20 rotas simples, e o React Router é mais fácil de explicar no TCC. |
| Estilo                | Tailwind CSS v4 com tokens em `src/index.css` (`@theme`)                                  | Tokens únicos (cores, fontes, raios) para criança e adulto.                                                                                                                       |
| Componentes do adulto | Padrão shadcn/ui (cva + tailwind-merge) em `src/components/adult/ui`                      | Pedido do SPEC: shadcn só na área do adulto. A criança tem componentes próprios, maiores.                                                                                         |
| Estado da sessão      | Zustand (`src/store/`)                                                                    | Simples, sem boilerplate, fácil de testar.                                                                                                                                        |
| Dados                 | IndexedDB (`idb`) como **fonte principal** + TanStack Query para leitura                  | Offline-first: a criança joga sem internet. Supabase é opcional e sincroniza depois.                                                                                              |
| Back-end              | Supabase (Postgres + Auth) com RLS, **opcional**                                          | Ativado por `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY`. Sem elas, o app funciona 100% local.                                                                                    |
| Conteúdo              | JSON em `src/content/`, validado com Zod                                                  | Novas atividades sem mexer em código. Testes barram texto proibido ("errado").                                                                                                    |
| Áudio                 | Howler.js (gravações) + Web Speech API (TTS pt-BR) + Web Audio API (efeitos sintetizados) | `voice.speak()` tenta o arquivo gravado e cai para o TTS.                                                                                                                         |
| Animação              | Motion (antigo Framer Motion) + canvas-confetti                                           | Animações curtas (≤ 1,5 s), respeitando `prefers-reduced-motion` e a opção do perfil.                                                                                             |
| PWA                   | vite-plugin-pwa (Workbox)                                                                 | Instalável e com tudo em cache para jogar offline.                                                                                                                                |
| Testes                | Vitest + Testing Library (motor, adaptação, componentes), Playwright (fluxo completo)     | Pedido do SPEC.                                                                                                                                                                   |
| Rastreamento          | **Nenhum**                                                                                | Sem Pixel, Analytics ou SDK de anúncios (LGPD art. 14 + ECA Digital). Teste E2E verifica.                                                                                         |

### Desvios do SPEC

| SPEC                                                    | Agora                                                | Por quê                                                                                                                               |
| ------------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Portão parental (segurar 3 s + conta) na área do adulto | Área dos pais livre, botão pequeno "👪 Para os pais" | Pedido do usuário ("deixe o app livre"). No iPhone o segurar ainda falhava às vezes. Proteção do aparelho: Acesso Guiado / Fixar app. |
| "Eu falei!" depois do modelo de fala                    | Bolinhas por sílaba: a criança fala e toca cada uma  | Pedido do usuário; segmentação em sílabas e imitação têm evidência na SD (`docs/pesquisa-atividades.md`).                             |
| 🏠 "Voltar" segurando 1 s na área da criança            | Um toque só                                          | Pedido do usuário. Risco: a criança sair sem querer; o mapa abre de novo com um toque e nada se perde.                                |

## 2. Pastas

```
src/
  audio/            voz (voice.ts), efeitos (sfx.ts), música, catálogo de frases
  components/
    child/          botão gigante, barra superior, progresso, mascote, avatar
    adult/ui/       componentes estilo shadcn (área do adulto)
    pictures/       imagens próprias em SVG (formas, rostos, dinheiro, mascotes)
  content/          esquema Zod + JSON das trilhas e atividades
  engine/           lógica pura: feedback, sessão, adaptação, nível de suporte
  activities/       um componente por tipo de atividade + renderizador genérico
  data/             IndexedDB (repositório local), sincronização Supabase, exportação CSV
  store/            Zustand (criança atual, sessão)
  features/
    child/          telas da criança
    adult/          área dos pais (relatório, painéis, fala, pesquisa)
supabase/migrations SQL do banco com RLS
docs/               plano, adaptação, métricas, privacidade
tests/e2e/          Playwright
```

## 3. Modelo de dados

Igual no IndexedDB (local) e no Supabase (nuvem). Todas as tabelas da nuvem têm RLS.

| Tabela               | Campos principais                                                                                                                                                                                                     | Observação                                                                       |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `guardians`          | id (= auth.uid), display_name, role (`responsavel`/`professor`/`pesquisador`), created_at                                                                                                                             | Adulto.                                                                          |
| `consents`           | id, guardian_id, version, accepted_at                                                                                                                                                                                 | Aceite explícito do termo (versão guardada).                                     |
| `children`           | id, guardian_id, nickname, avatar, age_band, tratamento, pseudonym, created_at                                                                                                                                        | Só apelido, sem nome completo, sem foto. `pseudonym` (ex.: `C-7F3K`) vai no CSV. |
| `child_settings`     | child_id, activities_per_session (3–10), max_options (2/3/4), trails_enabled, daily_limit_min, font_scale, high_contrast, voice_on, voice_rate, volume, music_on, reduced_motion, require_next_tap, unlock_all_phases | Preferências sensoriais e pedagógicas.                                           |
| `classrooms`         | id, teacher_id, name, invite_code                                                                                                                                                                                     | Turma do professor.                                                              |
| `classroom_children` | classroom_id, child_id, assigned_trails                                                                                                                                                                               | Vínculo feito por código de convite do responsável.                              |
| `sessions`           | id, child_id, trail, phase_id, started_at, ended_at, planned_count, completed_count, status (`em_andamento`/`concluida`/`abandonada`), abandoned_at_index, abandoned_activity_id                                      | Métricas por sessão (seção 10).                                                  |
| `attempts`           | id, session_id, child_id, activity_id, activity_type, skill, support_level, result (`correct`/`correct_with_hint`/`demonstrated`), errors_before_correct, response_time_ms, created_at                                | Uma linha por atividade concluída.                                               |
| `skill_progress`     | child_id, skill, support_level, window (últimos resultados), mastered_sessions, mastered_at                                                                                                                           | Estado do algoritmo de adaptação.                                                |
| `rewards`            | id, child_id, kind (`estrela`/`figurinha`), ref, created_at                                                                                                                                                           | Estrelas e figurinhas (só somam).                                                |
| `sus_responses`      | id, respondent_role, answers[10], score, created_at                                                                                                                                                                   | Questionário SUS (sem identificação).                                            |

Os "dias em que eu brinquei" são derivados das sessões (datas distintas), então nunca "zeram".

## 4. Fases

| Fase               | Entrega                                                                                                                                 | Testável no navegador                       |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| 1. Fundação        | Projeto, tokens, componentes gigantes, voz/sons/música, rotas, PWA, ícones                                                              | `/design` (vitrine com sons, voz, mascotes) |
| 2. Motor           | Renderizador genérico, `choose-image`, `match`, `count-tap`, feedback de acerto/erro completo, sessão de 5 com celebração, dados locais | Jogar uma sessão sem login                  |
| 3. Mais atividades | `word-read`, `trace`, `drag-drop`, `sequence`, `emotion`, `free-tap` + JSON das 4 trilhas                                               | Todas as atividades                         |
| 4. Mundo e mapas   | Mundo, mapa de fases, coleção de figurinhas, "dias em que eu brinquei"                                                                  | Navegação completa da criança               |
| 5. Contas e dados  | Portão parental, consentimento, perfis, configurações sensoriais, IndexedDB, Supabase (schema + RLS + login + sincronização)            | Área do adulto                              |
| 6. Adaptação       | Algoritmo da seção 6.4 + testes + `docs/adaptacao.md`                                                                                   | Níveis mudando no relatório                 |
| 7. Painéis         | Relatórios do responsável e do professor, gráficos simples                                                                              | Painel por criança                          |
| 8. Pesquisa        | CSV anonimizado, questionário SUS, `docs/metricas.md`                                                                                   | Exportar CSV                                |
| 9. Polimento       | Acessibilidade, desempenho, E2E, revisão de textos                                                                                      | `npm run e2e`                               |

## 5. Perguntas em aberto (até 5)

1. **Gênero nas frases.** "Você é muito esperto!" precisa concordar com a criança. Fiz um campo opcional "Como a voz fala com a criança" (menino / menina / neutro). No modo neutro essa frase não é sorteada. Pode ser assim?
2. **Tablets da escola.** As crianças vão usar tablets compartilhados (vários perfis no mesmo aparelho) ou cada família no seu? Isso muda se o professor precisa do Supabase (online) já no primeiro teste.
3. **Supabase.** Você quer que eu crie o projeto no Supabase (pela integração) ou prefere criar e me passar a URL? O app já funciona sem ele.
4. **Letras do nome.** Posso gerar atividades com as letras do apelido da criança ("Ache a letra G de Gabi")? O apelido já fica guardado; não seria dado novo.
5. **Quem grava a voz.** ~~Voz feminina ou masculina?~~ Decidido: **feminina** ("Estou orgulhosa de você!"). A voz sintética provisória já é feminina (`docs/voz.md`); a gravação humana deve seguir.

## 6. Sugestões de nome (seção 14)

1. **Mundo do Conhecimento** — manter (já tem domínio e história no TCC).
2. **Passinhos** — "cada passinho conta"; reforça aprender no próprio tempo.
3. **Trilha Amiga** — destaca o mapa com mascotes e o acolhimento.

Mascotes: **Leo** (leão, guia — vem do protótipo; também da trilha Nomes das coisas), **Tuca** (tartaruga, Primeiros passos — "no seu tempo"), **Lila** (coruja, Letras e palavras), **Pingo** (polvo, Números — 8 braços para contar), **Nina** (gatinha, Meu dia a dia), **Bia** (abelha, Brincar e pensar — "vai de flor em flor", animada para dançar).

## 7. Paleta (seção 14)

| Uso              | Cor                    | Justificativa                                                                          |
| ---------------- | ---------------------- | -------------------------------------------------------------------------------------- |
| Fundo            | `#FFF8EC` creme quente | Menos brilho que o branco puro; menos cansaço visual.                                  |
| Texto e bordas   | `#1F2A44` azul-marinho | Contraste ≈ 13,9:1 com o fundo (WCAG AAA). Bordas grossas ajudam quem tem baixa visão. |
| Nomes das coisas | `#FDE3EE` / `#A3326B`  | Rosa.                                                                                  |
| Primeiros passos | `#DDF3E4` / `#1E7A4C`  | Verde: calma, começo.                                                                  |
| Letras           | `#E9E4FB` / `#5A44C2`  | Lilás.                                                                                 |
| Números          | `#FFE6CC` / `#A35200`  | Pêssego.                                                                               |
| Dia a dia        | `#DCEEFB` / `#1F6FB2`  | Azul.                                                                                  |
| Brincar e pensar | `#FFF3C4` / `#8A5A00`  | Amarelo (contraste 5,3:1 do texto escuro sobre o claro).                               |
| Recompensa       | `#F2B705` estrela      | Dourado só para conquistas.                                                            |
| Dica             | `#FFE27A` brilho       | Brilho suave (bem abaixo de 3 flashes/s).                                              |

Sem vermelho na interface da criança: cor nunca sinaliza erro. Cor também nunca é a única pista: sempre há forma, ícone, texto ou voz junto (problemas de visão são comuns na SD). Há modo de **alto contraste** (branco + preto, bordas de 6 px).

## 8. Onde a acessibilidade venceu o SPEC

- **Toque longo para sair**: o SPEC proíbe toque longo como interação, mas pede "Voltar" com toque longo de 1 s. Mantive o toque longo **só** no "Voltar", porque ali ele protege a criança de sair sem querer. Nenhuma atividade exige toque longo.
- **Arrastar** é sempre opcional: tocar no objeto certo também o leva até o alvo.
- **Sequência da rotina** é feita com toques (toca na cena que vem primeiro, depois na próxima), sem arrastar.
- **Mascote no celular**: em telas pequenas o mascote some durante a atividade, para não cobrir as opções. No tablet ele continua.
- **Letra "Maior"**: com a maior escala de letra, a tela rola e nada fica cortado em cima (centralização segura em vez de centralização comum).
- **"Fale comigo" sem microfone**: o app não ouve nem grava a criança (privacidade e nada de "não entendi"). Toda tentativa vale: o adulto ou a criança toca em "Eu falei!". Por isso esse tipo, e o jogo da memória, não entram nos percentuais do painel.
- **Brincar e pensar**: quebra-cabeça, pregadores e Vista-se aceitam tocar em vez de arrastar. O quebra-cabeça é de encaixe por lugar (sem girar peça). O esconde-esconde não tem tempo limite e o copo vazio só sobe e mostra que está vazio.
- **Fala sem câmera e sem reconhecimento** (lugar "Vamos falar" e "Agora fale!"): o SofiaFala, que inspirou o lugar, capta voz e imagem; aqui o microfone é opcional, ligado pelo adulto, e só mede no aparelho se houve som, quanto durou e quantos pedacinhos teve. Nada é gravado nem enviado. Toda tentativa termina em festa; sem microfone, "Eu fiz!" funciona igual. O "Agora fale!" nunca prende a criança: tem "Depois" e segue sozinho (sem contagem na tela).
- **Dança sem câmera**: a criança dança e toca em "Eu fiz!"; o app não filma nem avalia o movimento, e a dança não entra nos percentuais. A voz sintética não canta: há só uma batida suave, que pausa quando a voz fala.
- **Esquema corporal**: as áreas de toque da figura têm no mínimo 64 px; em tela muito baixa a página rola em vez de encolher a figura.

## 9. Situação

Todas as 9 fases estão prontas e testadas (`npm run check` e `npm run e2e`).

Depois da primeira versão (pedido do usuário: voz mais humana e exercícios
baseados em pesquisa):

- **Trilha "Nomes das coisas"** (7 temas, 82 palavras), montada do banco
  `src/content/vocabulario.json` com a sequência do _See and Learn_. Tipos
  novos: falar o nome, separar em grupos, jogo da memória e esquema corporal.
  Pesquisa e fontes em `docs/pesquisa-atividades.md`.
- **Voz sintética neural** (OmniVoice BR-PT, offline, uma voz feminina) no
  lugar da voz do aparelho; a do Google virou a última opção (`docs/voz.md`).
- **Lugar "Brincar e pensar"** (estimulação cognitiva): quebra-cabeça,
  esconde-esconde, pregadores, livrinho, música e dança, memória. Em "Meu dia
  a dia": Vista-se, No mercado e Arrumar a casa. Mapa da lista para os tipos
  e fontes em `docs/pesquisa-atividades.md`.

- **Lugar "Vamos falar"** (inspirado no SofiaFala/USP): boca esperta,
  soprar, sons compridos, sílabas, palavras e frases, com microfone opcional
  que só mede no aparelho. "Agora fale!" depois dos acertos nos outros
  lugares, modo fono e página "Fala" na área do adulto (sons do treino e
  evolução por som). Detalhes em `docs/pesquisa-atividades.md` e
  `docs/privacidade.md`.

O que falta não é código:

- **Gravar os áudios com voz humana** (hoje a voz sintética provisória ou a do aparelho fala no lugar): lista e guia de gravação em `ASSETS-PENDENTES.md`. Depois de gravar, `npm run audio:manifest`.
- **Revisar o treino de fala com uma fonoaudióloga** (ordem, sons, palavras e frases de `src/content/atividades/falar.json`) e testar o microfone em aparelhos reais (tablets baratos têm microfones diferentes).
- **Revisar o banco de palavras com a escola** (palavras regionais, sílabas, ordem) e ouvir os áudios marcados para revisão em `public/audio/sinteticos.json`.
- **Ilustrações próprias** no lugar dos emojis provisórios (mesma lista).
- **Projeto no Supabase**, se quiserem a nuvem: passo a passo em `docs/supabase.md`. Sem ele o app funciona só no aparelho.
- **Aprovação do comitê de ética** antes de coletar dados com crianças (o termo do app não substitui o TCLE).
- Respostas às perguntas da seção 5.
