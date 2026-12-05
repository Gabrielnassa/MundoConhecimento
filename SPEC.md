# PROMPT PARA O CLAUDE CODE — "Mundo do Conhecimento Inclusivo" (TCC)

> Como usar: crie uma pasta vazia para o projeto, salve este arquivo nela como `SPEC.md` e abra o Claude Code ali. Mande: **"Leia o SPEC.md inteiro e siga as instruções da seção 0."**

---

## 0. Como você (Claude Code) deve trabalhar

1. Leia este documento inteiro antes de escrever qualquer código.
2. Entre em **modo de planejamento** e me devolva: (a) a arquitetura de pastas, (b) o modelo de dados, (c) a lista de fases com o que cada uma entrega, (d) até 5 perguntas sobre pontos que este documento deixou em aberto. Só comece a codar depois que eu aprovar.
3. Construa **por fases** (seção 12). No fim de cada fase: rode lint, typecheck e testes, faça commit com mensagem clara e me mostre um resumo do que dá para testar no navegador.
4. Crie e mantenha um `CLAUDE.md` na raiz com as decisões do projeto, convenções e comandos, para eu poder retomar em outra sessão.
5. Nunca baixe imagens, sons ou fontes de sites aleatórios. Use o que está definido aqui (seção 8) ou gere placeholders próprios e deixe uma lista `ASSETS-PENDENTES.md` do que eu preciso providenciar.
6. Quando algo deste documento entrar em conflito com boas práticas de acessibilidade para crianças com síndrome de Down, **a acessibilidade vence** — me avise da troca.
7. Escreva toda a interface em **português do Brasil**, com frases curtas e palavras do dia a dia.

---

## 1. Contexto

Sou estudante de Sistemas de Informação (Mackenzie) e este é o software do meu **TCC**. Há algum tempo fiz um protótipo chamado **Mundo do Conhecimento** (mundodoconhecimento.com), gerado no Lovable. Agora quero **refazer do zero, bem melhor, e voltado a crianças com síndrome de Down** (foco inicial: 4 a 10 anos, ou idade de desenvolvimento equivalente). Já tenho uma escola parceira para testar com alunos, professores e famílias.

O app novo precisa:
- prender a atenção da criança com **sons, animações e personagens**;
- **comemorar cada acerto** com uma voz falando frases de apoio ("Parabéns!", "Você conseguiu!", "Muito bem, [nome]!");
- **acolher o erro** com uma voz gentil ("Ahh, quase! Vamos tentar de novo?") e ajuda visual, nunca com punição;
- dar ao **responsável e ao professor** uma visão clara da evolução, para servir também como dado de pesquisa do TCC.

---

## 2. Pente-fino do protótipo atual (o que existe hoje)

Use isto como base do que **manter**, **adaptar** e **descartar**. Não copie código do protótipo; recrie.

### 2.1 Estrutura atual
- **Stack:** Vite + React + TypeScript, TanStack Router, Tailwind + shadcn/ui (Radix), ícones lucide, Supabase (auth + banco). PWA com página "Instalar app". Fonte Nunito + fonte de títulos arredondada.
- **Rotas:** `/inicio`, `/home-1`, `/home-2`, `/home-3` (trilhas), `/exercicio/:id`, `/alfabeto` (traçado), `/formas`, `/desafio` (desafio do dia), `/progresso`, `/conquistas`, `/perfil` (+ editar senha, privacidade, excluir conta), `/quem-estuda` (escolher perfil), `/bem-vindo`, `/foto`, `/login`, `/reset-password`, `/instalar`, `/obrigado`, `/api/checkout` (assinatura paga).
- **Tabelas Supabase:** `profiles` (id, full_name, guardian_email, active_home, avatar_url, is_admin), `kid_profiles`, `attempts`, `consent_preferences`, `purchases`.
- **Navegação:** barra inferior com Início, Meu progresso, Conquistas, Meu perfil.
- **3 trilhas** com mascote ilustrado:
  - **Aprendizes** (leão 🦁) — Palavras (88), Alfabeto/traçado (37), Somar e Subtrair (89), Formas Geométricas (36);
  - **Aventureiros** (🚀) — Multiplicação, Divisão, Regra de Três, Geometria, Números Maiores, Problemas, Frações, Medidas, Dinheiro, Tempo (≈120–135 cada);
  - **Conquistadores** (🌎) — Operações com Frações, Porcentagem, Potenciação, Expressões, Razão, Proporção, Álgebra, Geometria Avançada, Equação 1º e 2º grau, Revisão Geral.
  - Total: 25 temas, ≈3.000 exercícios, cada um com `id`, `prompt` (texto), `kind` (`choice` | `text`), `options` (4), `answer`, `difficulty` (`facil` | `medio` | `dificil`).
- **Exercício:** uma pergunta **só em texto**, 4 botões de resposta, botão "Sair". Feedback: `🎉 Certo! +X pontos` ou `❌ Errado! Tente de novo.` Botão "Próxima".
- **Lista do tema:** "Exercício 1", "Exercício 2"… até 88, agrupados por Fácil/Médio/Difícil, com barra de % concluído.
- **Traçado:** contorno tracejado da letra (A–Z) ou número (0–10), paleta de 8 cores, mensagem final "Todas as 26 letras foram traçadas. Muito bem!".
- **Formas:** "Toque na forma igual à mostrada": uma forma cinza de referência e 4 formas coloridas.
- **Gamificação:** pontos, ofensiva de dias seguidos (🔥), 60 conquistas em 3 níveis (Começando, Explorando, Mestre do Conhecimento), ex.: "Primeira resposta", "3 dias seguidos", "Boa pontaria: 80% de acertos", "30 dias seguidos", "Precisão de mestre: 90%".
- **Perfil:** vários perfis de criança na mesma conta, foto do rosto, assinatura paga, e-mail, senha, central de consentimento, excluir conta.
- **Rastreamento:** o site carrega **Meta Pixel (Facebook)** e guarda parâmetros de rastreamento.

### 2.2 O que manter (pontos fortes)
- Ideia de **trilhas com mascotes** e um mundo ilustrado, cores suaves e fonte arredondada (Nunito).
- **Traçado de letras e números** com escolha de cor — ótimo para coordenação motora fina.
- **Associar formas iguais** — excelente formato (visual, sem leitura).
- **Vários perfis de criança** numa conta de responsável.
- Barra de progresso por tema e **conquistas** (precisam ser adaptadas, ver 6.4).
- PWA instalável.

### 2.3 O que mudar e por quê
| Problema no protótipo | Por que atrapalha uma criança com SD | O que fazer |
|---|---|---|
| Perguntas só em texto, sem imagem nem áudio | A aprendizagem é muito mais forte pela visão; ouvir e reter instruções verbais é difícil; muitas crianças ainda não leem | Todo enunciado tem **imagem + áudio narrado + texto curto**, com botão 🔊 para repetir |
| 4 opções com texto pequeno | Sobrecarga visual e de memória de trabalho; motricidade fina mais lenta | Começar com **2 opções**, subir para 3 e só depois 4; alvos de toque grandes |
| `❌ Errado!` em vermelho | Sensibilidade a fracasso; pode gerar desistência | Nunca usar "Errado", X vermelho ou som de buzina. Usar acolhimento + dica (ver 6.2) |
| Lista abstrata "Exercício 1…88" e níveis Fácil/Médio/Difícil | Não tem significado para a criança | **Mapa de fases** visual (caminho com paradas ilustradas) e sessões curtas |
| Conteúdo até Equação do 2º grau, Porcentagem, Regra de Três | Fora do público-alvo | Recortar para **habilidades fundamentais e de vida diária** (seção 7) |
| Ofensiva de dias seguidos 🔥 e conquistas "30 dias seguidos" | Pressão e frustração quando a sequência quebra | Trocar por "dias que eu estudei" que **só somam**, nunca zeram |
| Pontos numéricos (1580) | Número grande é abstrato | Coleção de **estrelas/figurinhas** visuais |
| Foto do rosto da criança | Dado sensível desnecessário | **Escolher um avatar** ilustrado |
| Meta Pixel e parâmetros de rastreamento | Dados de criança; o ECA Digital (Lei 15.211/2025, em vigor desde 17/03/2026) proíbe perfilamento de menores para publicidade, e a LGPD (art. 14) exige tratar dados de crianças no melhor interesse delas | **Zero** rastreadores de terceiros e zero anúncios |
| Interface só para a criança | O adulto media o uso e precisa acompanhar | **Área do responsável/professor** protegida (seção 5) |

---

## 3. Perfil de aprendizagem que guia TODAS as decisões

Crianças com síndrome de Down têm um perfil próprio, não só "atraso". Projete para ele:

- **Pontos fortes:** aprendizagem visual e memória visual; gestos e respostas motoras; leitura global de palavras (reconhecer a palavra inteira pela forma) costuma ser um ponto forte; sociabilidade e humor; gostam de rotina e estrutura.
- **Desafios:** memória de curto prazo verbal/auditiva (ouvir e guardar instruções); atenção mais curta; motricidade fina e grossa mais lenta; perda auditiva e problemas de visão são comuns; consolidar e generalizar o que aprendeu exige mais repetição; sensibilidade ao fracasso, com risco de "desamparo aprendido" se houver ajuda demais.

**Regras de design que decorrem disso (obrigatórias):**
1. **Visual primeiro.** Toda instrução é mostrada (imagem/animação demonstrando o que fazer), não só falada ou escrita.
2. **Áudio complementa, não substitui.** Narração curta (máx. ~6 palavras por frase), sempre com o texto visível junto (por causa de perda auditiva) e botão para repetir.
3. **Uma coisa por vez.** Uma pergunta por tela, sem distrações, sem animações de fundo durante a pergunta.
4. **Sessões curtas:** padrão de **5 atividades por sessão** (configurável 3–10), com celebração no final.
5. **Aprendizagem sem erro (errorless learning):** o app deve conduzir ao acerto. Dicas progressivas, nunca bloqueio.
6. **Repetição com variação:** o mesmo conceito volta em contextos diferentes (imagem diferente, formato diferente) para generalizar.
7. **Rotina previsível:** o mesmo layout em todas as telas; a criança sempre sabe onde estão "ouvir de novo" e "voltar".
8. **Motricidade:** só toque simples como interação principal. Arrastar é opcional e tolerante (área de soltura grande, encaixe automático perto do alvo). Sem duplo toque, toque longo, pinça ou gestos rápidos.
9. **Autonomia:** ajudas desaparecem conforme a criança acerta sozinha, para não criar dependência.

---

## 4. Público e papéis

- **Criança (jogador):** não precisa ler nem digitar. Entra tocando no próprio avatar.
- **Responsável (pai/mãe/cuidador):** cria a conta, cadastra crianças, ajusta configurações, vê relatórios. Dá o consentimento.
- **Professor/terapeuta (escola parceira):** acompanha uma turma de crianças vinculadas pelo responsável (convite por código), vê relatórios, pode atribuir trilhas/temas.
- **Pesquisador (eu, admin):** exporta dados **anonimizados** para o TCC.

A área de adulto fica atrás de um **portão parental** simples (ex.: "segure este botão por 3 segundos" + uma conta fácil para adulto), para a criança não entrar sem querer.

---

## 5. Telas e fluxos

### 5.1 Adulto
1. **Cadastro/login** (e-mail + senha, ou link mágico). Termo de consentimento claro em linguagem simples, com aceite explícito do responsável.
2. **Cadastrar criança:** apelido (não exigir nome completo), avatar ilustrado, faixa de idade, e preferências sensoriais iniciais (volume, velocidade da voz, animações reduzidas, voz ligada/desligada, música ligada/desligada).
3. **Painel do responsável:** por criança — tempo de uso por semana, temas praticados, % de acertos sem ajuda, habilidades dominadas, últimas sessões. Gráficos simples.
4. **Configurações da criança:** número de atividades por sessão, número máximo de opções (2/3/4), trilhas liberadas, limite de tempo diário opcional, tamanho de fonte, alto contraste.
5. **Painel do professor:** lista da turma, mesmo relatório por aluno, atribuir temas.
6. **Exportar dados (admin/pesquisa):** CSV anonimizado de tentativas (seção 10).

### 5.2 Criança
1. **Quem vai jogar?** Avatares grandes; tocar no seu. A voz fala "Oi, [apelido]! Vamos brincar?"
2. **Mundo (início):** mapa ilustrado com as trilhas como "ilhas" ou "lugares" com mascote. A voz diz o nome de cada lugar quando a criança toca.
3. **Mapa da trilha:** caminho com paradas (fases). Fase concluída ganha estrela. A próxima fase pulsa suavemente. Sem cadeados assustadores: fases futuras aparecem esmaecidas.
4. **Sessão:** sequência de N atividades. Barra de progresso visual no topo (ex.: 5 frutinhas que vão se enchendo).
5. **Fim de sessão:** celebração grande (confete, mascote dançando, voz "Você terminou! Que orgulho!"), mostra as estrelas/figurinhas ganhas e oferece "Jogar mais" ou "Descansar".
6. **Minha coleção (substitui "Conquistas"):** álbum de figurinhas que a criança vai completando.

Botões sempre presentes na tela da criança: **🔊 Ouvir de novo** (canto superior), **🏠 Voltar ao mapa** (canto oposto, com confirmação por toque longo de 1s ou pelo portão parental, para não sair sem querer).

---

## 6. Motor de atividades e feedback (o coração do app)

### 6.1 Tipos de atividade (componentes reutilizáveis, dirigidos por dados)
1. **Escolher a imagem certa** — ouve/vê o enunciado, toca na imagem (2 a 4 opções).
2. **Associar igual com igual** — forma, cor, letra, número, figura (evolução do "Formas" atual).
3. **Leitura global de palavras** — mostra a imagem, toca na palavra certa (estilo "ver e aprender"). Começar com palavras do cotidiano da criança.
4. **Contar e tocar** — "Quantas maçãs?": cada toque numa maçã conta em voz alta ("um… dois… três"), depois escolhe o número.
5. **Traçar** letras e números (evolução do atual) — trilho largo, setas animadas mostrando a direção e ponto de partida, tolerância alta ao desvio, voz dizendo o nome da letra e uma palavra ("A de abelha").
6. **Arrastar e encaixar** (opcional, com encaixe automático) — ex.: colocar a fruta na cesta.
7. **Sequência da rotina** — ordenar 2 a 3 cenas (acordar → escovar dentes → café).
8. **Emoções** — "Qual está feliz?" com rostos ilustrados.
9. **Toque livre / causa e efeito** (nível de entrada) — tocar em qualquer lugar faz algo divertido; serve para aprender a usar a tela.

Cada atividade é definida em JSON (seção 9) e renderizada por um componente genérico. Novos exercícios entram **sem mexer em código**.

### 6.2 Feedback de ACERTO
Executar em sequência, em ~1,5 s no total:
1. Som curto e alegre (chime/plim).
2. Animação na opção correta (pulo + brilho) e mascote comemorando.
3. **Voz falando uma frase de apoio**, sorteada sem repetir a anterior:
   - "Parabéns!" · "Muito bem!" · "Você conseguiu!" · "Isso mesmo!" · "Que demais!" · "Arrasou, [apelido]!" · "Você é muito esperto!" · "Uhuu, acertou!" · "Mandou bem!" · "Estou orgulhoso de você!"
4. Ganha 1 estrela que "voa" até a barra de progresso.
5. A cada 3 acertos seguidos: celebração maior (confete curto).
6. Avança sozinho para a próxima atividade após a fala (com opção nas configurações de exigir toque em "Próxima").

### 6.3 Feedback de ERRO (acolhedor, conduz ao acerto)
Nunca usar: a palavra "errado", X vermelho, tremor forte, som de buzina, perda de estrela/vida/ponto.

- **1º erro:** som suave e neutro ("bloop"), a opção tocada volta ao lugar com leve balanço, o mascote faz cara de "hmm" carinhosa. Voz (sorteada):
  "Ahh, quase! Tente de novo!" · "Ops! Vamos tentar outra vez?" · "Tudo bem, você consegue!" · "Hmm, olha de novo com calma." · "Errar faz parte! Tenta de novo."
  O enunciado é repetido em áudio.
- **2º erro:** a opção tocada some ou fica esmaecida (reduz as escolhas) e a **certa brilha levemente**. Voz: "Olha essa aqui brilhando!"
- **3º erro:** demonstração: uma mãozinha animada aponta a resposta certa; a criança toca nela e recebe uma **comemoração completa** ("Isso! Agora você aprendeu!"), mas a tentativa é registrada como "acerto com ajuda".
- Nunca há "game over". A sessão sempre termina com celebração.

### 6.4 Adaptação da dificuldade (simples, explicável no TCC)
- Cada habilidade tem níveis de suporte: (1) 2 opções + dica visual, (2) 2 opções, (3) 3 opções, (4) 4 opções.
- **Sobe de nível** após 4 de 5 acertos sem ajuda na mesma habilidade. **Desce** após 3 acertos com ajuda seguidos.
- **Repetição espaçada leve:** habilidades com acertos com ajuda voltam com mais frequência nas próximas sessões.
- Habilidade **dominada** = 80%+ de acertos sem ajuda em pelo menos 3 sessões diferentes.
- Documente o algoritmo num arquivo `docs/adaptacao.md` (vou usar no TCC).

### 6.5 Recompensas (no lugar de pontos e ofensiva)
- Estrelas por atividade, figurinhas por fase concluída, álbum por trilha.
- "Dias em que eu brinquei": calendário que só acumula adesivos, **nunca zera** e nunca cobra.
- Conquistas antigas: aproveitar a ideia, mas só com marcos positivos e alcançáveis (ex.: "Primeira estrela", "Terminei minha primeira trilha", "10 palavras aprendidas"). Remover qualquer conquista de sequência de dias ou precisão alta.
- Sem caixas de recompensa aleatórias, sem moedas compráveis, sem notificações insistentes.

---

## 7. Conteúdo (recorte para o público-alvo)

Reorganizar em **4 trilhas** (os nomes e mascotes podem mudar; quero sugestões):

1. **Primeiros passos** — causa e efeito, cores, formas, igual e diferente, grande e pequeno, emoções.
2. **Letras e palavras** — vogais, letras do nome da criança, traçado A–Z, leitura global de ~40 palavras do cotidiano (mamãe, papai, água, casa, bola, gato, comer, dormir…), primeira letra da palavra.
3. **Números** — contar 1 a 10 (depois até 20), associar quantidade ↔ número, traçado 0–10, mais/menos, somar com objetos até 10, subtrair com objetos até 5.
4. **Meu dia a dia** — rotina (sequências), dinheiro (reconhecer moedas e notas do Real, "dá para comprar?"), tempo (dia e noite, manhã/tarde/noite, antes/depois), partes do corpo, higiene, alimentos.

Aproveite do protótipo, adaptando para imagem + áudio: as perguntas de nível "fácil" de **Palavras**, **Somar e Subtrair**, **Formas**, **Traçado**, e as mais simples de **Dinheiro** e **Tempo**. Descarte o resto (Regra de Três, Frações, Porcentagem, Álgebra, Equações etc.).

Para começar, gere um **conjunto inicial de 15 a 20 atividades por trilha** em JSON, com textos e frases de narração, para eu revisar com a escola. Use emojis/ilustrações SVG simples como placeholder de imagem.

---

## 8. Som, voz e animação

- **Voz:**
  - Prioridade 1: arquivos de áudio gravados por voz humana (vou gravar). Crie `ASSETS-PENDENTES.md` com a lista exata de frases e nomes de arquivo (`audio/feedback/acerto_01.mp3` etc.).
  - Enquanto não houver gravação: **Web Speech API** (`speechSynthesis`, voz `pt-BR`), velocidade 0,9, tom levemente mais agudo. Abstraia num serviço `voice.speak(id | texto)` que tenta o arquivo gravado e cai para TTS.
  - Inserir o apelido da criança nas frases quando fizer sentido.
- **Efeitos sonoros:** gere placeholders com **Web Audio API** (sons sintetizados curtos: plim de acerto, bloop neutro, fanfarra de fim de sessão, pop de toque). Volumes baixos e sem frequências estridentes.
- **Música de fundo:** opcional, desligada por padrão, volume baixo, nunca toca durante a narração (abaixa automaticamente).
- **Animação:** Framer Motion para transições e microinterações; confete com `canvas-confetti`; mascote em SVG animado (ou Lottie/Rive se ficar mais simples). Animações curtas (≤ 1,5 s), sem piscar rápido (nada acima de 3 flashes por segundo).
- **Respeitar `prefers-reduced-motion`** e a opção "animações reduzidas" do perfil.
- **Desbloqueio de áudio:** navegadores bloqueiam som antes do primeiro toque; a tela "Quem vai jogar?" deve fazer esse desbloqueio.
- Pré-carregar os sons da sessão para não haver atraso no feedback.

---

## 9. Arquitetura e stack

- **Front-end:** React 18+ com TypeScript, Vite, Tailwind CSS, shadcn/ui apenas na área do adulto, React Router ou TanStack Router (escolha e justifique), Zustand para estado da sessão, TanStack Query para dados do servidor.
- **Áudio:** Howler.js (arquivos) + Web Speech API (TTS) + Web Audio API (efeitos sintetizados).
- **Back-end:** Supabase (Postgres + Auth + Storage) com **Row Level Security** em todas as tabelas: responsável só vê suas crianças; professor só vê crianças vinculadas à sua turma.
- **PWA offline-first:** a criança precisa conseguir jogar sem internet (escola pode ter Wi-Fi ruim). Guardar tentativas localmente (IndexedDB) e sincronizar quando voltar a conexão.
- **Tablet primeiro**, depois celular e computador. Orientação paisagem e retrato.
- **Conteúdo em JSON** versionado em `src/content/`, validado com **Zod**. Esquema sugerido:

```ts
type Activity = {
  id: string;                 // "numeros-contar-003"
  trail: "primeiros-passos" | "letras" | "numeros" | "dia-a-dia";
  skill: string;              // "contar-ate-5"
  type: "choose-image" | "match" | "word-read" | "count-tap" | "trace" | "drag-drop" | "sequence" | "emotion" | "free-tap";
  prompt: { text: string; audio?: string; image?: string };
  options?: { id: string; image?: string; text?: string; audio?: string }[];
  answer: string | string[];
  hint?: { audio?: string; highlight?: boolean };
  minSupportLevel?: 1 | 2 | 3 | 4;
};
```

- **Tabelas sugeridas:** `guardians`, `children`, `classrooms`, `classroom_children`, `child_settings`, `sessions`, `attempts` (child_id, activity_id, skill, support_level, result: `correct` | `correct_with_hint` | `demonstrated`, errors_before_correct, response_time_ms, created_at), `skill_progress`, `rewards`, `consents`.
- Sem Meta Pixel, Google Analytics, SDK de anúncios ou qualquer rastreador de terceiros. Métricas só internas.

---

## 10. Dados para o TCC (instrumentação)

Preciso medir para escrever a parte de resultados:
- Por tentativa: tempo de resposta, nº de erros antes do acerto, nível de suporte usado, tipo de atividade.
- Por sessão: duração, nº de atividades concluídas, se a sessão foi abandonada e em qual atividade.
- Evolução por habilidade ao longo das semanas.
- **Exportação CSV anonimizada** (id pseudônimo, faixa de idade, sem nome/e-mail) para análise.
- Tela simples para aplicar o questionário **SUS** (System Usability Scale) com responsáveis e professores, salvando as respostas.
- Documentar em `docs/metricas.md` o que é coletado e por quê.

---

## 11. Requisitos não funcionais

- **Acessibilidade:** WCAG 2.1 AA na área do adulto; na área da criança, alvos de toque de **no mínimo 64×64 px** (ideal 80+) com espaçamento de 16 px; contraste alto; fonte arredondada grande (mín. 24 px na área da criança); ícones sempre acompanhados de rótulo em áudio.
- **Desempenho:** primeira carga < 3 s em 4G; feedback de toque < 100 ms.
- **Privacidade (LGPD art. 14 + ECA Digital):** consentimento do responsável, coleta mínima, apelido no lugar de nome completo, sem foto da criança, opção de excluir a criança e todos os dados, política de privacidade em linguagem simples, nenhum perfilamento para publicidade.
- **Segurança:** RLS testada, portão parental, sessões do adulto expiram, criança não acessa configurações.
- **Testes:** Vitest + Testing Library para o motor de atividades e o algoritmo de adaptação; Playwright para o fluxo completo (adulto cadastra criança → criança joga uma sessão → relatório aparece).
- **Qualidade:** ESLint + Prettier, TypeScript estrito, componentes pequenos e documentados.

---

## 12. Fases de entrega

1. **Fundação:** projeto, design system (cores, tipografia, tokens, componentes de botão gigante, cartão, barra de progresso), serviço de áudio/voz, roteamento, PWA básico.
2. **Motor de atividades:** componente genérico + tipos `choose-image`, `match`, `count-tap`; feedback de acerto e erro completo (6.2 e 6.3); sessão de 5 atividades com celebração final. **Rodando com dados locais, sem login.** (Quero testar isso cedo com as crianças.)
3. **Mais atividades:** `word-read`, `trace`, `drag-drop`, `sequence`, `emotion`, `free-tap` + conteúdo inicial das 4 trilhas.
4. **Mundo e mapas:** tela de mundo, mapa das trilhas, coleção de figurinhas, "dias em que eu brinquei".
5. **Contas e dados:** Supabase, autenticação do responsável, perfis de criança, configurações sensoriais, portão parental, sincronização offline.
6. **Adaptação:** algoritmo da seção 6.4 + testes.
7. **Painéis:** responsável e professor, relatórios e gráficos.
8. **Pesquisa:** exportação CSV, questionário SUS, `docs/metricas.md`.
9. **Polimento:** acessibilidade, desempenho, testes E2E, revisão de textos, deploy.

---

## 13. Critérios de aceite (o que "pronto" significa)

- Uma criança que não lê consegue escolher seu avatar, entrar numa trilha e completar uma sessão **sem ajuda de adulto**, guiada só por imagem e voz.
- Todo acerto dispara som + animação + frase falada; nenhuma frase se repete duas vezes seguidas.
- Todo erro dispara acolhimento falado e, no máximo na 3ª tentativa, a criança chega ao acerto com demonstração.
- Nenhuma tela da criança contém a palavra "errado", X vermelho, contagem regressiva ou perda de pontos.
- O app funciona offline durante uma sessão inteira e sincroniza depois.
- O responsável vê, em menos de 3 toques, quais habilidades a criança já domina.
- Exportação CSV gerada sem nenhum dado que identifique a criança.
- Nenhuma requisição para domínios de rastreamento ou anúncios (verificar no teste E2E).

---

## 14. Coisas que eu ainda vou decidir (pergunte se precisar)

- Nome final do app e dos mascotes (sugira 3 opções).
- Se vou manter assinatura paga ou deixar gratuito para a pesquisa (por enquanto: **sem pagamento**, deixe o módulo de cobrança fora).
- Paleta final de cores (sugira uma calma e de alto contraste, com justificativa).
