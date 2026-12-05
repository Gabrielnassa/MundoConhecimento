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

## Limitações

- As imagens ainda são **emojis**. O _See and Learn_ recomenda fotos reais e
  personalizadas (a casa, a família, os brinquedos da criança) [4]; isso fica
  para as ilustrações próprias (`ASSETS-PENDENTES.md`) e, no futuro, para o
  responsável poder trocar a figura de uma palavra.
- O app **não avalia a fala** — de propósito (privacidade e acolhimento). A
  evolução da fala deve ser observada pelo adulto e pela fonoaudióloga.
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
