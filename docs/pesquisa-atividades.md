# Pesquisa: como a criança com síndrome de Down aprende o nome das coisas

Base da trilha **"Nomes das coisas"** e dos tipos de atividade novos (falar o
nome, separar, jogo da memória, esquema corporal). Fontes no fim; os números
entre colchetes apontam para elas.

> Leitura crítica: boa parte dos estudos é pequena, antiga ou de relato de
> caso, e quase nenhum testa um app. O que segue são **princípios** bem
> repetidos na literatura e na prática das escolas, não um protocolo validado.
> A validação com a escola (fonoaudióloga e professora do AEE) continua
> pendente (`docs/PLANO.md`).

## O que a pesquisa diz

1. **Entender vem antes de falar.** O vocabulário receptivo (as palavras que
   a criança entende) costuma ser um ponto forte, e o expressivo (as que ela
   fala) fica mais atrás [1][2]. Na nomeação de figuras, crianças com SD
   ficam abaixo dos colegas da mesma idade, mas perto do esperado para a idade
   mental [3]. **No app:** a criança primeiro **mostra** (toca na figura) e só
   depois é convidada a **falar**.

2. **Olhar → parear → selecionar → nomear.** O programa _See and Learn_ (Down
   Syndrome Education International) ensina as primeiras palavras com quatro
   atividades em ordem: olhar as figuras, parear figuras iguais, selecionar a
   figura quando ouve o nome e nomear. O guia recomenda **começar o pareamento
   com 2 figuras** e ir para 3 e 4 depois, e personalizar com fotos da
   família e dos objetos da criança [4][5][6]. **No app:** é exatamente a
   sequência de cada palavra (`igual` → `cadê` → `fale`) e os níveis de
   suporte (2, 2, 3, 4 opções).

3. **A memória visual é mais forte que a auditiva.** Crianças com SD
   aprenderam palavras "de vista" (leitura global) no mesmo ritmo que colegas
   sem SD; os autores atribuem isso ao processamento e à memória visuais [7].
   A orientação de Buckley é começar com 30–40 palavras por reconhecimento
   global, em letra minúscula, antes de método fônico [8][9]. Recursos com
   apoio visual ajudam quando a memória auditiva é mais difícil [10].
   **No app:** toda instrução tem figura + texto + voz; a palavra escrita
   aparece em minúsculas, dividida em sílabas coloridas; "Ache a palavra" usa a
   palavra inteira.

4. **Aprender sem errar ajuda a motivação, mas precisa de variação.** Com
   aprendizagem sem erro, crianças com SD precisaram de menos tentativas e
   lembraram melhor, mas transferiram pouco para uma tarefa nova; os autores
   sugerem usar junto com tentativa-e-erro [11]. **No app:** a escada de
   acolhimento (repete → reduz e brilha → mãozinha mostra) e, para a
   transferência, a mesma palavra aparece em atividades diferentes (parear,
   apontar, ler, memória, separar).

5. **Pouco tempo, muitas vezes.** Sessões curtas e frequentes são a
   recomendação prática [8]; intervenções mais longas no tempo funcionaram
   melhor que as curtas [12]. **No app:** sessão de 5 atividades (o adulto
   ajusta de 3 a 10) com só 1 a 3 palavras em foco por sessão.

6. **Vocabulário funcional e comunicação alternativa.** Na APAE de Cascavel,
   tablets, PECS adaptado e pranchas apoiam alunos com deficiência
   intelectual, incluindo SD [13]. Um estudo com escolares (três com SD) indica
   começar pelo vocabulário funcional de casa e da escola [14]. Há estudo
   piloto de comunicação alternativa e ganho de vocabulário em SD [15].
   **No app:** os temas são os de uma prancha de comunicação: bichos,
   comidas, casa, roupas, brincar e estudar, rua e ações.

7. **Lúdico e concreto.** Professores de APAE apontam o lúdico como
   necessário para esses alunos [16]; materiais manipuláveis aparecem nas
   práticas de sala [17]. **No app:** jogo da memória e "separar nas cestas"
   fecham cada sessão de vocabulário.

8. **Esquema corporal, classificação e vida diária** são eixos clássicos do
   trabalho com SD: há avaliações próprias de esquema corporal para crianças
   com SD [18], estudos sobre classificação e seriação [19] e guias de
   estimulação e atividades [20][21]. **No app:** "Toque no nariz" na figura da
   criança, "Qual é de comer?" (categoria) e "Bicho ou comida?" (separar).

## O que as escolas especiais fazem → o que entrou no app

| Prática comum (APAE / AEE / fono)               | No app                                                                   | Tipo           |
| ----------------------------------------------- | ------------------------------------------------------------------------ | -------------- |
| Parear figura igual                             | "Ache o gato igual."                                                     | `match`        |
| Apontar quando ouve o nome                      | "Cadê o gato?" / "Toque no pé."                                          | `choose-image` |
| Nomear com modelo do adulto                     | "Fale comigo: gato!" — figura grande, 🔊 a palavra, sílabas, "Eu falei!" | `say-word`     |
| Leitura global (palavra inteira)                | "Ache a palavra gato." (a partir do nível 2)                             | `word-read`    |
| Pranchas de comunicação (vocabulário funcional) | 7 temas, 82 palavras (`src/content/vocabulario.json`)                    | —              |
| Para que serve, quem faz o quê                  | "Com o que a gente toma sopa?" → colher; "Quem faz au-au?"               | `choose-image` |
| Categorizar                                     | "Qual é um bicho?" entre comida, roupa e coisa da casa                   | `choose-image` |
| Classificar em grupos (caixas de separar)       | "Bicho ou comida?" — um por vez, para a cesta certa                      | `sort`         |
| Jogo da memória                                 | Cartas abertas para olhar, depois viram; cada carta fala o nome          | `memory`       |
| Esquema corporal                                | "Toque no nariz." na figura do rosto e do corpo                          | `body-tap`     |

**Fale comigo não usa microfone.** O app não grava nem ouve a criança (ver
`docs/privacidade.md`). O adulto ou a criança toca em "Eu falei!" — toda
tentativa vale, por isso esse tipo **não entra nos percentuais** do painel
(nem o jogo da memória, que sempre termina em festa). Os dois ficam gravados
como atividade feita.

## Como a sessão de vocabulário é montada

`src/engine/session.ts` (`PASSOS_PALAVRA`): 1 a 3 palavras do tema em foco,
cada uma pelos passos do nível, intercaladas (gato, pato, gato, pato…):

| Nível | Passos de cada palavra                  | Opções |
| ----- | --------------------------------------- | ------ |
| 1     | igual → cadê → fale (+ dica se esperar) | 2      |
| 2     | cadê → fale                             | 2      |
| 3     | cadê → fale → palavra                   | 3      |
| 4     | cadê → palavra → fale                   | 4      |

O que sobra da sessão vai para uma brincadeira do tema, e **a última é sempre
um jogo** (memória; separar a partir do nível 2). A revisão espaçada continua
igual às outras trilhas.

## Brincar e pensar: estimulação cognitiva e vida prática

Uma segunda lista de atividades (estimulação cognitiva para pessoas com SD)
virou o lugar **"Brincar e pensar"** (mascote Bia, a abelha, cor amarela) e
três fases novas em "Meu dia a dia". A lista citava NeuronUP [22], Método
Supera [23] e vídeos/post de redes sociais [30]. As duas páginas foram lidas,
mas são **material de divulgação**, não estudos. Por isso cada item também foi
conferido na literatura.

| Atividade da lista                     | No app                                                                                                                                                     | Tipo                | Base                                                                                                                                                                                                            |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Jogo da memória                        | Fase "Memória": cores, formas, emoções, bichos, frutas, transportes                                                                                        | `memory`            | Exercícios de memória e quebra-cabeças em Baraldi et al. (2022), citado pelo Supera [23][24]                                                                                                                    |
| Quebra-cabeças                         | A figura vem em 2, 3 ou 4 peças, conforme o nível. Uma peça por vez: tocar no lugar ou arrastar. Nos níveis baixos, a figura aparece clarinha como modelo. | `puzzle`            | Habilidades visuoespaciais costumam ser um ponto relativamente forte na SD, mas não em todas as tarefas [25][26]                                                                                                |
| Esconde-esconde / ocultar objetos      | O bicho aparece, um copo desce sobre ele e a criança mostra onde ele está. 2 copos; 3 copos; no nível 4 dois copos trocam de lugar devagar.                | `hide`              | Permanência do objeto em crianças pequenas com SD [27][28]. Wishart descreve conquistas instáveis e o hábito de evitar a tarefa difícil, por isso o copo vazio só sobe e diz "Aqui não está. Tente outro!" [28] |
| Pareamento com pregadores              | Prender o pregador colorido no cartão certo: cor ↔ cor, número ↔ quantidade (bolinhas), letra ↔ figura ("A de abelha")                                     | `clip`              | Pareamento e correspondência termo a termo, como em `match`. Na tela não há o movimento de pinça: o pregador de verdade continua sendo indicado em casa.                                                        |
| Nomeação de figuras e leitura de livro | "Livrinho": uma página com cenário, frase curta lida em voz alta e a pergunta "Cadê a vaca?"                                                               | `scene`             | Leitura compartilhada e palavras com figura [4][8]                                                                                                                                                              |
| Vida prática: "Vista-se"               | Vestir a criança na ordem: a meia antes do sapato, a camiseta antes do casaco. Peça fora de ordem: "Hmm, antes vem outra roupa."                           | `dress`             | Atividade "Vista-se" do NeuronUP: memória procedimental, esquema corporal, planejamento [22]                                                                                                                    |
| Vida prática: compras e organizar      | "No mercado": pôr no carrinho o que pede a lista. "Arrumar a casa": cada coisa no seu cômodo.                                                              | `drag-drop`, `sort` | "Oficinas práticas que simulam situações do cotidiano" [23]                                                                                                                                                     |
| Música e dança                         | "Dance com a Bia!": batida suave, a Bia mostra o movimento ("Bata palmas!", "Mãos para cima!") e a criança toca em "Eu fiz!"                               | `dance`             | Revisão sistemática: efeitos positivos da música nas áreas motora, comunicativa, cognitiva e socioemocional, mas com métodos pouco detalhados [29]. Ligações entre motricidade e linguagem na SD [31].          |

Decisões de acessibilidade:

- **Arrastar é opcional.** Quebra-cabeça, pregadores e Vista-se aceitam
  tocar na peça ou no lugar. Arrastar exige um controle motor fino que
  muitas crianças com SD ainda não têm.
- **A dança não usa câmera** e não avalia o movimento (privacidade). Por isso
  ela não entra nos percentuais do painel, como "Fale comigo" e a memória.
- **A voz não canta.** A voz sintética offline não canta bem, então a dança tem
  uma batida (bumbo e palma sintetizados no aparelho) que se cala quando a voz
  fala. Canções próprias, cantadas por pessoa, estão na lista de `ASSETS-PENDENTES.md`.
- **A afirmação "música ativa os dois lados do cérebro"** não foi encontrada
  nas revisões lidas e não aparece no app nem no TCC.

## Fala: o lugar "Vamos falar" (inspirado no SofiaFala)

Pedido do usuário: um treino de fala como o **SofiaFala**, app criado na USP
de Ribeirão Preto para crianças com síndrome de Down
([Afya](https://portal.afya.com.br/saude/aplicativo-brasileiro-ajuda-a-treinar-fala-de-criancas-com-down),
[AUSPIN/USP](https://auspin.usp.br/aplicativo-desenvolvido-na-usp-ajuda-a-treinar-fala-de-criancas-com-down/),
[site do projeto](http://dcm.ffclrp.usp.br/sofiafala/)). Lá, a fonoaudióloga
monta o treino de cada criança e acompanha os números, e o app capta a voz e a
imagem da criança para comparar com um modelo de fala.

Em dezembro de 2026 olhamos o site atual do projeto
([sites.usp.br/sofiafala](https://sites.usp.br/sofiafala/)) e os dois vídeos de
demonstração (app da fono e app do paciente). O que eles mostram:

- **App da fono:** lista de pacientes; para cada um, "Novo treino" com o tipo
  (**não articulatório**: beijo, estalo, bico-sorriso, sopro; **articulatório**:
  palavras), número de sessões, **quantidade de movimentos** (repetições) e
  **dias da semana**. No treino de palavras a fono digita a palavra e, se ela
  não existe no banco, escolhe uma imagem e **grava um áudio**. Um treino pode
  ser **reaproveitado** em outro paciente.
- **App do paciente:** treinos por dia da semana; em cada exercício, um
  **vídeo de lábios reais** mostra o movimento e a criança grava (microfone ou,
  no bico-sorriso, câmera), com contador "1 de 3". Nas palavras: foto, áudio e
  texto, e a criança grava a fala. O sistema analisa som e imagem e devolve um
  retorno lúdico à criança e números à fono.

| No SofiaFala                                        | Aqui                                                                                                                                                                              |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A fono monta o treino: exercícios, repetições, dias | **Treino da fono** (página "Fala" do adulto): exercícios do "Vamos falar", palavras próprias, vezes seguidas (1–5, "1 de 3") e dias da semana. A criança vê **⭐ Treino de hoje** |
| Palavra nova com imagem e áudio gravado pela fono   | Palavra própria com figura (emoji; vem do banco se a palavra existir) e **a voz do adulto gravada no aparelho** (mamãe, papai ou fono): voz conhecida, nada vai para a nuvem      |
| Reaproveitar o treino em outro paciente             | "Usar o treino de outra criança" (copia sem as gravações)                                                                                                                         |
| Beijo, estalo, bico-sorriso, sopro                  | Boca esperta (beijo, sorriso, **bico-sorriso**, língua, bochechas, estalo, boca aberta) e Soprar                                                                                  |
| Vídeo de lábios reais + câmera filmando a criança   | Rosto desenhado mostrando o movimento + **Espelho opcional**: a câmera da frente aparece na tela (como o espelho da terapia), sem gravar, fotografar nem analisar                 |
| Capta voz e compara com um modelo                   | **Microfone opcional, só no aparelho**: mede se houve som ou sopro, quanto durou e quantos pedacinhos teve. Sem gravação da criança e sem reconhecer palavras                     |
| A fono acompanha a evolução                         | Página "Fala" (por etapa, por som, últimas tentativas, **dias do treino feitos na semana**), "modo fono" com Conseguiu / Com ajuda / Ainda não, e `fala.csv` na pesquisa          |

Por que sem filmar e sem reconhecimento: as regras do projeto (só apelido,
avatar e faixa de idade; zero terceiros) e o acolhimento. Reconhecer a fala de
criança pequena com SD sem internet exige um modelo grande que erra muito; com
internet, a voz da criança iria para outra empresa. Por isso o app nunca diz
"não entendi": quem avalia a palavra é o adulto.

**Caminho do mais fácil para o mais difícil** (rotina sempre igual: o app
mostra e fala → "Sua vez!" → o brinquedo comemora):

1. **Boca esperta**: beijo, sorriso, língua para fora/cima/lados, bochechas
   cheias, estalo e boca aberta, com um rosto que mostra o movimento.
2. **Soprar**: vela, barquinho, bolhas, cata-vento e pena (só o sopro conta;
   falar "aaa" não apaga a vela).
3. **Sons compridos**: vogais e sons que dá para esticar (mmm, sss, fff, vvv,
   zzz, xxx, rrr); o balão enche, o carro anda ou o foguete sobe enquanto o
   som dura.
4. **Sílabas**: o sapo pula a cada "pa", "ba", "ma"…
5. **Palavras** do dia a dia que dão poder à criança (oi, tchau, mais, quero,
   acabou, água, mamãe…).
6. **Frases** de 2 a 3 palavras ("Quero água", "Mais bola"); as palavras
   acendem enquanto a criança fala.

O nível sobe com a **prática**, não com acerto: som mais comprido, mais
sílabas, mais movimentos (`docs/adaptacao.md`).

**"Agora fale!" nos outros lugares**: depois de acertar (escolher, contar,
traçar…), a criança é convidada a dizer a palavra da comemoração ("Gato!",
"A de abelha", "nariz"). É o último passo da sequência parear → apontar →
falar do _See and Learn_ [4]. Nunca bloqueia: tem "Depois", segue sozinho e
pode ser desligado nas configurações.

### Falar a palavra tocando nas sílabas (troca do "Eu falei!")

Pedido do usuário: no lugar do botão "Eu falei!", fazer a criança **tentar
falar a palavra**. O que a pesquisa mostra para crianças com SD:

- Treino que **divide a palavra em sílabas e trabalha os sons** melhorou a
  articulação, e o ganho durou cerca de 5 meses [31].
- A **imitação** de um modelo (ouvir e repetir) melhora com a prática, e é a
  base do See and Learn e dos programas de comunicação precoce [4] [32] [33].
- **Apoio visual** ajuda mais que só o som: a memória visual é o ponto forte
  na SD [8] [32] [34].
- Gestos e sinais junto da palavra ajudam a fala a vir, não atrapalham [34].

Por isso, palavras ("Fale comigo", "Agora fale!") e frases agora mostram a
palavra em **bolinhas, uma por sílaba** (`content/silabas.ts`): o app fala
devagar acendendo cada bolinha (modelo); na vez da criança, ela **fala e toca**
uma bolinha por sílaba, da esquerda para a direita (como bater palmas nas
sílabas). Com o microfone ligado, cada pedacinho de voz também acende uma
bolinha. Nas frases, cada figura é uma palavra. Não existe toque "errado":
qualquer bolinha acende a próxima, e quando todas acendem a festa vem.

### Relatório dos pais

A aba "📊 Relatório" da área dos pais resume a semana em frases simples (dias
que brincou, minutos, atividades, tentativas de fala), mostra as palavras que
a criança tentou falar já separadas em sílabas e dá **três dicas para fazer
junto em casa** (`content/dicasCasa.ts`): palmas nas sílabas com uma palavra
que a criança treinou, esperar a vez, repetir e acrescentar, gesto junto da
palavra, livro de figuras, música com pausa, escolher no lanche, falar de
frente e comemorar a tentativa [32] [33] [34]. A família é quem mais conversa
com a criança: o app é um ponto de partida para brincar junto.

### Lugares livres: desenhar, cantar, falar com figuras e amigos

Pedido do usuário: mais festa no acerto, recompensa melhor, música infantil e
área de desenho. O que entrou e por quê:

- **Festa a cada acerto:** confete pequeno + uma musiquinha curta (5 jingles
  sintetizados, volume baixo); sequência de acertos solta o confete grande.
  Com "menos movimento" ligado, só o som. Nada se perde no erro: crianças com
  SD tendem a evitar tarefas quando erram muito [28], então a festa é para a
  tentativa e o acerto, nunca castigo.
- **Recompensa que cresce:** cada 8 estrelas trazem um **amigo da fazendinha**
  (24 bichos, cada um com o seu som). O baú abre no fim da sessão, a criança
  toca e o bicho fala ("A vaca faz muuu!") — vocabulário e onomatopeia junto
  da recompensa. A coleção não se perde nem expira.
- **Cantar:** seis cantigas com **melodias de domínio público** e letra
  própria, com a letra acendendo sílaba por sílaba, botão 🐢 Devagar e um
  tambor para acompanhar. Música ajuda ritmo, atenção, memória e fala na SD
  [29]. **Não** usamos músicas, personagens nem nomes de marcas (ex.: Galinha
  Pintadinha): são obras protegidas.
- **Desenhar:** pintar contornos com o balde (um toque pinta a área toda: bom
  para quem ainda não controla o traço), pincel grosso, carimbos e folha
  branca. Coordenação motora fina e escolha de cores, sem certo nem errado.
- **Falar com figuras:** prancha de comunicação alternativa (6 grupos: quero,
  comer, sinto, brincar, pessoas, ir para). A criança toca e o app fala; as
  figuras formam uma frase curta. CAA não atrapalha a fala, ajuda [13] [15];
  é útil também para crianças autistas.
- **Limites saudáveis continuam:** o pedido falava em "deixar a criança presa
  no app"; preferimos motivação boa: o limite diário e o "Descansar" ficam, e
  as dicas para casa levam a brincadeira para fora da tela.

### Previsibilidade: rotina, aviso de troca e modo calmo

Para crianças autistas (e muitas com SD), saber **o que vem agora e depois**
diminui a ansiedade nas trocas; agendas visuais são uma prática baseada em
evidência no autismo (suportes visuais, NPDC).

- **Minha rotina:** cartão grande "Agora" e menor "Depois", com figura, texto e
  voz; a criança toca em ✅ "Feito!" e a rotina anda. Embaixo, o dia inteiro,
  com os passos feitos marcados. O adulto escolhe os passos (19 opções:
  acordar, escola, terapia, remédio, banho, dormir...). Recomeça a cada dia.
- **Aviso de troca:** na penúltima atividade a voz diz "Mais uma e acabou!" e
  a última fruta da barra ganha uma bandeirinha 🏁: o fim não pega de surpresa.
- **Modo calmo:** desliga a musiquinha, o confete, a música de fundo e o
  movimento, e baixa o volume, para quem se incomoda com estímulo (hiper-
  sensibilidade sensorial é comum no autismo). Cada item também tem chave própria.

## Limitações

- As imagens ainda são **emojis**. O _See and Learn_ recomenda fotos reais e
  personalizadas (a casa, a família, os brinquedos da criança) [4]; isso fica
  para as ilustrações próprias (`ASSETS-PENDENTES.md`) e, no futuro, para o
  responsável poder trocar a figura de uma palavra.
- O app **não avalia a fala** — de propósito (privacidade e acolhimento). O
  microfone (opcional) só percebe que houve som, por quanto tempo e quantos
  pedacinhos; se a palavra saiu certa, quem diz é o adulto (modo fono).
- Exercícios de boca e sopro são comuns na clínica, mas, sozinhos, não
  garantem uma fala melhor; por isso são curtos e o caminho segue rápido para
  sons, sílabas e palavras. A sequência e os sons precisam ser revistos com
  uma fonoaudióloga.
- Faltam estudos que testem um app como este com crianças com SD; a pesquisa
  do TCC (SUS + métricas do painel) é a forma de medir isso.
- O banco de palavras precisa ser revisto com a escola (palavras regionais,
  sílabas, ordem de ensino).

## Fontes

1. Frontiers in Psychology (2023) — vocabulário receptivo e expressivo em SD:
   [PDF](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2023.1176218/pdf)
2. Smith, Hokstad & Næss — revisão de intervenções de linguagem em SD:
   [Cardiff ORCA](https://orca.cardiff.ac.uk/131894/1/Smith.%20Children%20with%20Down%20Syndrome.pdf)
3. Idade mental na avaliação do vocabulário expressivo (ABFW) em SD — Revista CEFAC:
   [SciELO](https://www.scielo.br/j/rcefac/a/nW8FZCDdgWJnWkvj8qvMBXh/?lang=en)
4. _Using See and Learn Vocabulary 1_ (DSE):
   [inform.down-syndrome.org](https://inform.down-syndrome.org/en-ie/sources/seeandlearn-guides/first-vocabulary-1/using)
5. _Using See and Learn Vocabulary 3_ (começar o pareamento com 2 figuras):
   [inform.down-syndrome.org](https://inform.down-syndrome.org/en-ca/sources/seeandlearn-guides/first-vocabulary-3/using)
6. See and Learn Language and Reading (handout DSE):
   [PDF](https://cdn.down-syndrome.org/files/presentations/dse-see-and-learn-language-and-reading-handout.pdf)
7. Leitura inicial de pré-escolares com SD e colegas típicos:
   [down-syndrome.org](https://www.down-syndrome.org/en-hk/library/news-update/02/1/early-reading-skills-preschoolers-down-syndrome-typically-developing-peers-findings-from-research)
8. A importância da leitura precoce para crianças com SD (Buckley):
   [down-syndrome.org](https://www.down-syndrome.org/practice/152/)
9. TES (2008), orientação de Buckley sobre palavras por reconhecimento global:
   [tes.com](https://www.tes.com/news/try-43)
10. TCC IF Baiano — apoio visual para crianças com SD:
    [PDF](https://www.ifbaiano.edu.br/unidades/bonfim/files/2023/04/TCC-Monica.pdf)
11. Duffy & Wishart — estabilidade e transferência da aprendizagem sem erro em SD:
    [down-syndrome.org](https://www.down-syndrome.org/en-au/library/research-practice/02/2/stability-transferability-errorless-learning-down-syndrome)
12. Donolato et al. (2023), Campbell Systematic Reviews — intervenções de linguagem oral:
    [UCL Discovery](https://discovery.ucl.ac.uk/id/eprint/10184356/1/Campbell%20Systematic%20Reviews%20-%202023%20-%20Donolato%20-%20Oral%20language%20interventions%20can%20improve%20language%20outcomes%20in%20children%20with.pdf)
13. APAE Ciência — comunicação alternativa (tablets, PECS adaptado, pranchas) na APAE de Cascavel:
    [apaeciencia.org.br](https://apaeciencia.org.br/index.php/revista/article/view/61/32)
14. UFMG — perfil comunicativo de escolares com necessidades especiais:
    [PDF](https://repositorio.ufmg.br/bitstream/1843/68501/2/Perfil%20comunicativo%20de%20escolares%20com%20necessidades%20especiais_%20base%20para%20assessoria%20educacional.pdf)
15. USP — comunicação suplementar/alternativa e ganho lexical em SD (piloto):
    [teses.usp.br](https://teses.usp.br/teses/disponiveis/5/5162/tde-04112008-153335/en.php)
16. UFPA — o lúdico na APAE de Abaetetuba:
    [PDF](https://bdm.ufpa.br/bitstreams/7680ce70-2d9f-4427-8462-46feef9830bd/download)
17. UFCG — material manipulável com alunos com SD numa APAE:
    [PDF](https://bdtd.ufcg.edu.br/jspui/bitstream/riufcg/8377/3/JUDCELY%20NYTYESKA%20DE%20MACEDO%20OLIVEIRA%20SILVA%20-%20TCC%20LICENCIATURA%20EM%20MATEM%c3%81TICA%20CES%202019.pdf)
18. UFES — modelos de avaliação do esquema corporal em crianças com SD:
    [PDF](https://sappg.ufes.br/tese_drupal//tese_9648_DISSERTA%C7%C3O%20OFICIAL.pdf)
19. Revista da Sociedade Brasileira de Fonoaudiologia — classificação e seriação em SD:
    [DOAJ](https://doaj.org/article/83d3ddcc34e444eaa96299b5abab3063)
20. Guia de Estimulação (Fundação Banco do Brasil, 2016):
    [PDF](https://transforma.fbb.org.br/storage/socialtecnologies/415/files/Guia%20de%20Estimulacao%202016.pdf)
21. UFU — guia de atividades:
    [PDF](https://repositorio.ufu.br/bitstream/123456789/38356/1/Elabora%c3%a7%c3%a3oGuiaAtividades.pdf)
22. NeuronUP (2022) — 5 atividades de estimulação cognitiva na SD (inclui "Vista-se"; material de divulgação):
    [neuronup.com](https://neuronup.com/br/atividades-de-neurorreabilitacao/para-sindrome-down/5-atividades-de-estimulacao-cognitiva-para-pessoas-com-sindrome-de-down/)
23. Método Supera (2024) — como a estimulação cognitiva pode auxiliar pessoas com SD (material de divulgação):
    [metodosupera.com.br](https://metodosupera.com.br/como-a-estimulacao-cognitiva-pode-auxiliar-pessoas-com-sindrome-de-down/)
24. Baraldi, N. R. et al. (2022) — Abordagem cognitiva em população com Síndrome de Down. Revista Internacional
    de Extensão da UNICAMP, 3, e022005: [doi:10.20396/ijoce.v3i00.16090](https://doi.org/10.20396/ijoce.v3i00.16090)
25. Doerr et al. (2021), Brain Sciences — habilidades visuoespaciais na SD:
    [PDF](https://research.unipd.it/retrieve/e14fb26e-c9b5-3de1-e053-1705fe0ac030/Doerr_et_al_2021.pdf)
26. Trajetórias de visualização espacial e rotação mental na SD:
    [PMC8150385](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8150385/)
27. Rast & Meltzoff — memória e representação em crianças pequenas com SD (imitação diferida e permanência do objeto):
    [Development and Psychopathology](https://www.cambridge.org/core/journals/development-and-psychopathology/article/memory-and-representation-in-young-children-with-down-syndrome-exploring-deferred-imitation-and-object-permanence/48B0088E657C0E39F327A2FF0DC4DD71)
28. Wishart (1993) — _Learning the hard way: avoidance strategies in young children with Down syndrome_:
    [down-syndrome.org](https://www.down-syndrome.org/reviews/10)
29. Gemma, Pablo & Cabedo-Mas (2020) — _The role of music in the development of children with Down syndrome:
    a systematic review_, Interdisciplinary Science Reviews: [doi:10.1080/03080188.2020.1755556](https://doi.org/10.1080/03080188.2020.1755556)
30. Vídeos e post indicados junto com a lista (não analisados aqui):
    [vídeo 1](https://www.youtube.com/watch?v=0vUiZ3BQ6T0), [vídeo 2](https://www.youtube.com/watch?v=O1AlD20vWxQ),
    [vídeo 3](https://www.youtube.com/watch?v=Kf2fqxFBaks), [post](https://www.instagram.com/p/CMrd2pypI07/)
31. Karimi & Nelson (2023), Frontiers in Psychology — ligações entre motricidade e linguagem na SD:
    [PMC10577202](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10577202/)
32. Intervenção fonológica com segmentação em sílabas em crianças com SD (JSLHR, 2021):
    [doi:10.1044/2021_JSLHR-21-00228](https://pubs.asha.org/doi/10.1044/2021_JSLHR-21-00228) e
    [resumo no ASHA Evidence Maps](https://apps.asha.org/EvidenceMaps/Articles/ArticleSummary/57a5d0f1-3440-ed11-8139-005056834e2b)
33. Boston Children's Hospital, programa de SD — comunicação precoce (guia em português):
    [PDF](https://international.childrenshospital.org/sites/default/files/2025-09/down-syndrome-program-early-communication-portuguese.pdf)
34. Revista CEFAC — fala e linguagem em SD:
    [SciELO](https://scielo.br/j/rcefac/a/M97QjcrWGXDqMxWMNg4XbkB/?lang=en)
35. Down Syndrome Education International — desenvolvimento da fala e da linguagem:
    [down-syndrome.org](https://www.down-syndrome.org/practice/171/)
36. TecMundo — app que facilita a comunicação de crianças com SD:
    [tecmundo.com.br](https://www.tecmundo.com.br/software/139547-aplicativo-facilita-comunicacao-criancas-sindrome-down.htm)
