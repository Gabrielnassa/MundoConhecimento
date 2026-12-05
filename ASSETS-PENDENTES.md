# Assets pendentes

> Gerado por `npm run assets:lista` — não edite à mão. Atualize depois de gravar
> (`npm run audio:manifest`) ou de mudar o conteúdo.

**Regra do projeto:** nada de baixar imagens, sons ou fontes de sites aleatórios.
Tudo o que está aqui deve ser **produzido** (gravado/desenhado) pela equipe ou
com licença clara e registrada.

## Resumo

| Item | Situação |
|---|---|
| Áudios gravados | **0 de 412** (o resto usa a voz do navegador, pt-BR) |
| Ilustrações | 101 emojis provisórios para trocar por desenhos próprios (SVG) |
| Mascotes (Leo, Tuca, Lila, Pingo, Nina) e avatares | SVG próprios feitos no código — podem ser refinados por um ilustrador |
| Efeitos sonoros | Sintetizados no aparelho (Web Audio, `src/audio/sfx.ts`) — nenhum arquivo necessário |
| Música de fundo | Sintetizada (`src/audio/music.ts`), desligada por padrão |
| Fontes | Fredoka e Nunito, empacotadas via npm (@fontsource) — nada a baixar |

## Como gravar as vozes

- **Voz:** adulta, calorosa, animada sem exagero, fala um pouco mais devagar que
  o normal. Uma única pessoa para o app todo (consistência ajuda a criança).
- **Formato:** MP3 mono, 44,1 kHz, 96–128 kbps, volume normalizado (−16 LUFS),
  sem silêncio longo no começo/fim (máx. 150 ms), sem música de fundo.
- **Onde salvar:** em `public/audio/` no caminho da coluna *Arquivo*
  (ex.: `public/audio/feedback/acerto_01.mp3`). Depois rode
  `npm run audio:manifest` e `npm run assets:lista`.
- Frases com `{nome}`: grave **sem** o nome ("Muito bem!"). O nome só é dito
  pela voz do navegador.
- Variantes "esperto"/"esperta": grave as duas.

## Frases de acerto (0/12)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| ⏳ | Parabéns! | `feedback/acerto_01.mp3` |  |
| ⏳ | Muito bem! | `feedback/acerto_02.mp3` |  |
| ⏳ | Você conseguiu! | `feedback/acerto_03.mp3` |  |
| ⏳ | Isso mesmo! | `feedback/acerto_04.mp3` |  |
| ⏳ | Que demais! | `feedback/acerto_05.mp3` |  |
| ⏳ | Arrasou! | `feedback/acerto_06.mp3` | gravar SEM o nome |
| ⏳ | Você é muito esperto! | `feedback/acerto_07.mp3` |  |
| ⏳ | Uhuu, acertou! | `feedback/acerto_08.mp3` |  |
| ⏳ | Mandou bem! | `feedback/acerto_09.mp3` |  |
| ⏳ | Estou orgulhoso de você! | `feedback/acerto_10.mp3` |  |
| ⏳ | Muito bem! | `feedback/acerto_11.mp3` | gravar SEM o nome |
| ⏳ | Você é muito esperta! | `feedback/acerto_07a.mp3` |  |

## Frases de acolhimento (1º erro) (0/5)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| ⏳ | Ahh, quase! Tente de novo! | `feedback/quase_01.mp3` |  |
| ⏳ | Ops! Vamos tentar outra vez? | `feedback/quase_02.mp3` |  |
| ⏳ | Tudo bem, você consegue! | `feedback/quase_03.mp3` |  |
| ⏳ | Hmm, olha de novo com calma. | `feedback/quase_04.mp3` |  |
| ⏳ | Errar faz parte! Tenta de novo. | `feedback/quase_05.mp3` |  |

## Frases do app (0/24)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| ⏳ | Olha essa aqui brilhando! | `feedback/dica_brilho.mp3` |  |
| ⏳ | Olha! É esta aqui. Toque nela! | `feedback/demonstracao.mp3` |  |
| ⏳ | Isso! Agora você aprendeu! | `feedback/aprendeu.mp3` |  |
| ⏳ | Três seguidos! Que festa! | `feedback/tres_seguidos.mp3` |  |
| ⏳ | Oi! Vamos brincar? | `geral/oi_crianca.mp3` | gravar SEM o nome |
| ⏳ | Quem vai jogar? Toque em você! | `geral/quem_vai_jogar.mp3` |  |
| ⏳ | Oi! Chame um adulto para começar. | `geral/chame_adulto.mp3` |  |
| ⏳ | Escolha um lugar para brincar! | `geral/escolha_lugar.mp3` |  |
| ⏳ | Toque na parada que brilha! | `geral/escolha_fase.mp3` |  |
| ⏳ | Primeiro, vamos nesta aqui! | `geral/primeiro_esta.mp3` |  |
| ⏳ | Segure a casinha para sair. | `geral/segure_sair.mp3` |  |
| ⏳ | Você terminou! Que orgulho! | `sessao/fim_sessao.mp3` |  |
| ⏳ | Você ganhou uma figurinha! | `sessao/ganhou_figurinha.mp3` |  |
| ⏳ | Jogar mais | `sessao/jogar_mais.mp3` |  |
| ⏳ | Descansar | `sessao/descansar.mp3` |  |
| ⏳ | Hora de descansar! Até amanhã! | `sessao/hora_descansar.mp3` |  |
| ⏳ | Minha coleção de figurinhas! | `colecao/minha_colecao.mp3` |  |
| ⏳ | Os dias em que eu brinquei! | `colecao/dias_brinquei.mp3` |  |
| ⏳ | Comece na bolinha verde. | `atividades/tracar_comece.mp3` |  |
| ⏳ | Siga o caminho com o dedo. | `atividades/tracar_siga.mp3` |  |
| ⏳ | O que vem primeiro? | `atividades/sequencia_primeiro.mp3` |  |
| ⏳ | E depois? | `atividades/sequencia_depois.mp3` |  |
| ⏳ | Agora toque no número. | `atividades/contar_agora.mp3` |  |
| ⏳ | Que divertido! | `atividades/toque_livre_fim.mp3` |  |

## Conquistas (0/10)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| ⏳ | Primeira estrela! | `conquistas/primeira_estrela.mp3` |  |
| ⏳ | Primeira figurinha! | `conquistas/primeira_figurinha.mp3` |  |
| ⏳ | Brincou até o fim 5 vezes! | `conquistas/cinco_sessoes.mp3` |  |
| ⏳ | Primeiro traçado! | `conquistas/primeiro_tracado.mp3` |  |
| ⏳ | Contou até 10! | `conquistas/contou_ate_10.mp3` |  |
| ⏳ | Leu 10 palavras! | `conquistas/dez_palavras.mp3` |  |
| ⏳ | Completou uma trilha inteira! | `conquistas/trilha_completa.mp3` |  |
| ⏳ | Brincou em 10 dias! | `conquistas/dez_dias.mp3` |  |
| ⏳ | 100 estrelas! | `conquistas/cem_estrelas.mp3` |  |
| ⏳ | Conquista nova! | `conquistas/nova_conquista.mp3` |  |

## Coleção e calendário (0/5)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| ⏳ | Brinque para ganhar mais! | `colecao/brinque_para_ganhar.mp3` |  |
| ⏳ | Você brincou em | `colecao/voce_brincou_em.mp3` |  |
| ⏳ | dias! | `colecao/dias.mp3` |  |
| ⏳ | Você brincou 1 dia! | `colecao/um_dia.mp3` |  |
| ⏳ | Minhas estrelas! | `colecao/minhas_estrelas.mp3` |  |

## Números falados (contagem) (0/21)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| ⏳ | zero | `numeros/00.mp3` |  |
| ⏳ | um | `numeros/01.mp3` |  |
| ⏳ | dois | `numeros/02.mp3` |  |
| ⏳ | três | `numeros/03.mp3` |  |
| ⏳ | quatro | `numeros/04.mp3` |  |
| ⏳ | cinco | `numeros/05.mp3` |  |
| ⏳ | seis | `numeros/06.mp3` |  |
| ⏳ | sete | `numeros/07.mp3` |  |
| ⏳ | oito | `numeros/08.mp3` |  |
| ⏳ | nove | `numeros/09.mp3` |  |
| ⏳ | dez | `numeros/10.mp3` |  |
| ⏳ | onze | `numeros/11.mp3` |  |
| ⏳ | doze | `numeros/12.mp3` |  |
| ⏳ | treze | `numeros/13.mp3` |  |
| ⏳ | catorze | `numeros/14.mp3` |  |
| ⏳ | quinze | `numeros/15.mp3` |  |
| ⏳ | dezesseis | `numeros/16.mp3` |  |
| ⏳ | dezessete | `numeros/17.mp3` |  |
| ⏳ | dezoito | `numeros/18.mp3` |  |
| ⏳ | dezenove | `numeros/19.mp3` |  |
| ⏳ | vinte | `numeros/20.mp3` |  |

## Nomes dos lugares (0/4)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| ⏳ | Primeiros passos, com a Tuca! | `trilhas/primeiros-passos.mp3` |  |
| ⏳ | Letras e palavras, com a Lila! | `trilhas/letras.mp3` |  |
| ⏳ | Números, com o Pingo! | `trilhas/numeros.mp3` |  |
| ⏳ | Meu dia a dia, com a Nina! | `trilhas/dia-a-dia.mp3` |  |

## Nomes das fases (0/25)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| ⏳ | Toque mágico | `fases/primeiros-passos_toque-magico.mp3` |  |
| ⏳ | Cores | `fases/primeiros-passos_cores.mp3` |  |
| ⏳ | Formas | `fases/primeiros-passos_formas.mp3` |  |
| ⏳ | Igual e diferente | `fases/primeiros-passos_igual.mp3` |  |
| ⏳ | Grande e pequeno | `fases/primeiros-passos_tamanho.mp3` |  |
| ⏳ | Emoções | `fases/primeiros-passos_emocoes.mp3` |  |
| ⏳ | Vogais | `fases/letras_vogais.mp3` |  |
| ⏳ | Traçar vogais | `fases/letras_tracar-vogais.mp3` |  |
| ⏳ | Palavras de casa | `fases/letras_palavras-casa.mp3` |  |
| ⏳ | Bichos e coisas | `fases/letras_palavras-coisas.mp3` |  |
| ⏳ | Primeira letra | `fases/letras_primeira-letra.mp3` |  |
| ⏳ | Traçar letras | `fases/letras_tracar-letras.mp3` |  |
| ⏳ | Contar até 5 | `fases/numeros_contar-5.mp3` |  |
| ⏳ | Quantidade e número | `fases/numeros_quantidade.mp3` |  |
| ⏳ | Traçar números | `fases/numeros_tracar-numeros.mp3` |  |
| ⏳ | Contar até 10 | `fases/numeros_contar-10.mp3` |  |
| ⏳ | Mais e menos | `fases/numeros_mais-menos.mp3` |  |
| ⏳ | Juntar | `fases/numeros_somar.mp3` |  |
| ⏳ | Tirar | `fases/numeros_tirar.mp3` |  |
| ⏳ | Minha rotina | `fases/dia-a-dia_rotina.mp3` |  |
| ⏳ | Meu corpo | `fases/dia-a-dia_corpo.mp3` |  |
| ⏳ | Cuidar de mim | `fases/dia-a-dia_higiene.mp3` |  |
| ⏳ | Comidas | `fases/dia-a-dia_alimentos.mp3` |  |
| ⏳ | Dia e noite | `fases/dia-a-dia_tempo.mp3` |  |
| ⏳ | Dinheiro | `fases/dia-a-dia_dinheiro.mp3` |  |

## Nomes das figurinhas (0/25)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| ⏳ | Bolhas | `figurinhas/fig-bolhas.mp3` |  |
| ⏳ | Arco-íris | `figurinhas/fig-arco-iris.mp3` |  |
| ⏳ | Pipa | `figurinhas/fig-pipa.mp3` |  |
| ⏳ | Meias | `figurinhas/fig-meias.mp3` |  |
| ⏳ | Elefante | `figurinhas/fig-elefante.mp3` |  |
| ⏳ | Coração | `figurinhas/fig-coracao.mp3` |  |
| ⏳ | Abelha | `figurinhas/fig-abelha.mp3` |  |
| ⏳ | Lápis | `figurinhas/fig-lapis.mp3` |  |
| ⏳ | Casinha | `figurinhas/fig-casa.mp3` |  |
| ⏳ | Gatinho | `figurinhas/fig-gato.mp3` |  |
| ⏳ | Bola | `figurinhas/fig-bola.mp3` |  |
| ⏳ | Foguete | `figurinhas/fig-foguete.mp3` |  |
| ⏳ | Polvo | `figurinhas/fig-polvo.mp3` |  |
| ⏳ | Dado | `figurinhas/fig-dado.mp3` |  |
| ⏳ | Giz de cera | `figurinhas/fig-giz.mp3` |  |
| ⏳ | Peixinho | `figurinhas/fig-peixe.mp3` |  |
| ⏳ | Biscoito | `figurinhas/fig-biscoito.mp3` |  |
| ⏳ | Balão | `figurinhas/fig-balao.mp3` |  |
| ⏳ | Passarinho | `figurinhas/fig-passaro.mp3` |  |
| ⏳ | Sol | `figurinhas/fig-sol.mp3` |  |
| ⏳ | Mãozinha | `figurinhas/fig-mao.mp3` |  |
| ⏳ | Banho | `figurinhas/fig-banho.mp3` |  |
| ⏳ | Melancia | `figurinhas/fig-melancia.mp3` |  |
| ⏳ | Lua | `figurinhas/fig-lua.mp3` |  |
| ⏳ | Cofrinho | `figurinhas/fig-cofrinho.mp3` |  |

## Enunciados — primeiros-passos (0/28)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| ⏳ | Toque na tela! | `atividades/pp-toque-001.mp3` | pp-toque-001 |
| ⏳ | Toque e ache os bichos! | `atividades/pp-toque-002.mp3` | pp-toque-002 |
| ⏳ | Toque e faça bolhas! | `atividades/pp-toque-003.mp3` | pp-toque-003 |
| ⏳ | Toque no vermelho. | `atividades/pp-cores-001.mp3` | pp-cores-001 |
| ⏳ | Toque no azul. | `atividades/pp-cores-002.mp3` | pp-cores-002 |
| ⏳ | Toque no amarelo. | `atividades/pp-cores-003.mp3` | pp-cores-003 |
| ⏳ | Toque no verde. | `atividades/pp-cores-004.mp3` | pp-cores-004 |
| ⏳ | Toque no laranja. | `atividades/pp-cores-005.mp3` | pp-cores-005 |
| ⏳ | Qual fruta é vermelha? | `atividades/pp-cores-006.mp3` | pp-cores-006 |
| ⏳ | Qual fruta é amarela? | `atividades/pp-cores-007.mp3` | pp-cores-007 |
| ⏳ | Toque na forma igual. | `atividades/pp-formas-001.mp3` | pp-formas-001 |
| ⏳ | Toque na forma igual. | `atividades/pp-formas-002.mp3` | pp-formas-002 |
| ⏳ | Toque na forma igual. | `atividades/pp-formas-003.mp3` | pp-formas-003 |
| ⏳ | Toque na forma igual. | `atividades/pp-formas-004.mp3` | pp-formas-004 |
| ⏳ | Toque na forma igual. | `atividades/pp-formas-005.mp3` | pp-formas-005 |
| ⏳ | Qual é igual? | `atividades/pp-igual-001.mp3` | pp-igual-001 |
| ⏳ | Qual é igual? | `atividades/pp-igual-002.mp3` | pp-igual-002 |
| ⏳ | Qual é igual? | `atividades/pp-igual-003.mp3` | pp-igual-003 |
| ⏳ | Qual é igual? | `atividades/pp-igual-004.mp3` | pp-igual-004 |
| ⏳ | Toque no elefante grande. | `atividades/pp-tamanho-001.mp3` | pp-tamanho-001 |
| ⏳ | Toque na bola pequena. | `atividades/pp-tamanho-002.mp3` | pp-tamanho-002 |
| ⏳ | Toque no cachorro grande. | `atividades/pp-tamanho-003.mp3` | pp-tamanho-003 |
| ⏳ | Toque na casa pequena. | `atividades/pp-tamanho-004.mp3` | pp-tamanho-004 |
| ⏳ | Qual está feliz? | `atividades/pp-emocoes-001.mp3` | pp-emocoes-001 |
| ⏳ | Qual está triste? | `atividades/pp-emocoes-002.mp3` | pp-emocoes-002 |
| ⏳ | Qual está bravo? | `atividades/pp-emocoes-003.mp3` | pp-emocoes-003 |
| ⏳ | Qual está surpreso? | `atividades/pp-emocoes-004.mp3` | pp-emocoes-004 |
| ⏳ | Qual está com medo? | `atividades/pp-emocoes-005.mp3` | pp-emocoes-005 |

## Comemorações — primeiros-passos (0/12)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| ⏳ | É vermelho! | `atividades/pp-cores-001_comemora.mp3` | pp-cores-001 |
| ⏳ | É azul! | `atividades/pp-cores-002_comemora.mp3` | pp-cores-002 |
| ⏳ | É amarelo! | `atividades/pp-cores-003_comemora.mp3` | pp-cores-003 |
| ⏳ | É verde! | `atividades/pp-cores-004_comemora.mp3` | pp-cores-004 |
| ⏳ | É laranja! | `atividades/pp-cores-005_comemora.mp3` | pp-cores-005 |
| ⏳ | O morango é vermelho! | `atividades/pp-cores-006_comemora.mp3` | pp-cores-006 |
| ⏳ | A banana é amarela! | `atividades/pp-cores-007_comemora.mp3` | pp-cores-007 |
| ⏳ | É uma bola! | `atividades/pp-formas-001_comemora.mp3` | pp-formas-001 |
| ⏳ | É um triângulo! | `atividades/pp-formas-002_comemora.mp3` | pp-formas-002 |
| ⏳ | É um quadrado! | `atividades/pp-formas-003_comemora.mp3` | pp-formas-003 |
| ⏳ | É uma estrela! | `atividades/pp-formas-004_comemora.mp3` | pp-formas-004 |
| ⏳ | É um coração! | `atividades/pp-formas-005_comemora.mp3` | pp-formas-005 |

## Enunciados — letras (0/52)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| ⏳ | Toque na letra A. | `atividades/le-vogais-001.mp3` | le-vogais-001 |
| ⏳ | Toque na letra E. | `atividades/le-vogais-002.mp3` | le-vogais-002 |
| ⏳ | Toque na letra I. | `atividades/le-vogais-003.mp3` | le-vogais-003 |
| ⏳ | Toque na letra O. | `atividades/le-vogais-004.mp3` | le-vogais-004 |
| ⏳ | Toque na letra U. | `atividades/le-vogais-005.mp3` | le-vogais-005 |
| ⏳ | Qual letra é igual? | `atividades/le-vogais-006.mp3` | le-vogais-006 |
| ⏳ | Qual letra é igual? | `atividades/le-vogais-007.mp3` | le-vogais-007 |
| ⏳ | Vamos traçar a letra A! | `atividades/le-tracar-a.mp3` | le-tracar-a |
| ⏳ | Vamos traçar a letra E! | `atividades/le-tracar-e.mp3` | le-tracar-e |
| ⏳ | Vamos traçar a letra I! | `atividades/le-tracar-i.mp3` | le-tracar-i |
| ⏳ | Vamos traçar a letra O! | `atividades/le-tracar-o.mp3` | le-tracar-o |
| ⏳ | Vamos traçar a letra U! | `atividades/le-tracar-u.mp3` | le-tracar-u |
| ⏳ | Toque na palavra casa. | `atividades/le-palavras-001.mp3` | le-palavras-001 |
| ⏳ | Toque na palavra água. | `atividades/le-palavras-002.mp3` | le-palavras-002 |
| ⏳ | Toque na palavra mamãe. | `atividades/le-palavras-003.mp3` | le-palavras-003 |
| ⏳ | Toque na palavra papai. | `atividades/le-palavras-004.mp3` | le-palavras-004 |
| ⏳ | Toque na palavra comer. | `atividades/le-palavras-005.mp3` | le-palavras-005 |
| ⏳ | Toque na palavra dormir. | `atividades/le-palavras-006.mp3` | le-palavras-006 |
| ⏳ | Toque na palavra banho. | `atividades/le-palavras-007.mp3` | le-palavras-007 |
| ⏳ | Toque na palavra gato. | `atividades/le-palavras-008.mp3` | le-palavras-008 |
| ⏳ | Toque na palavra bola. | `atividades/le-palavras-009.mp3` | le-palavras-009 |
| ⏳ | Toque na palavra sol. | `atividades/le-palavras-010.mp3` | le-palavras-010 |
| ⏳ | Toque na palavra pão. | `atividades/le-palavras-011.mp3` | le-palavras-011 |
| ⏳ | Toque na palavra carro. | `atividades/le-palavras-012.mp3` | le-palavras-012 |
| ⏳ | Toque na palavra cachorro. | `atividades/le-palavras-013.mp3` | le-palavras-013 |
| ⏳ | Toque na palavra leite. | `atividades/le-palavras-014.mp3` | le-palavras-014 |
| ⏳ | Bola começa com qual letra? | `atividades/le-primeira-001.mp3` | le-primeira-001 |
| ⏳ | Gato começa com qual letra? | `atividades/le-primeira-002.mp3` | le-primeira-002 |
| ⏳ | Pato começa com qual letra? | `atividades/le-primeira-003.mp3` | le-primeira-003 |
| ⏳ | Sol começa com qual letra? | `atividades/le-primeira-004.mp3` | le-primeira-004 |
| ⏳ | Macaco começa com qual letra? | `atividades/le-primeira-005.mp3` | le-primeira-005 |
| ⏳ | Vamos traçar a letra B! | `atividades/le-tracar-b.mp3` | le-tracar-b |
| ⏳ | Vamos traçar a letra C! | `atividades/le-tracar-c.mp3` | le-tracar-c |
| ⏳ | Vamos traçar a letra D! | `atividades/le-tracar-d.mp3` | le-tracar-d |
| ⏳ | Vamos traçar a letra F! | `atividades/le-tracar-f.mp3` | le-tracar-f |
| ⏳ | Vamos traçar a letra G! | `atividades/le-tracar-g.mp3` | le-tracar-g |
| ⏳ | Vamos traçar a letra H! | `atividades/le-tracar-h.mp3` | le-tracar-h |
| ⏳ | Vamos traçar a letra J! | `atividades/le-tracar-j.mp3` | le-tracar-j |
| ⏳ | Vamos traçar a letra K! | `atividades/le-tracar-k.mp3` | le-tracar-k |
| ⏳ | Vamos traçar a letra L! | `atividades/le-tracar-l.mp3` | le-tracar-l |
| ⏳ | Vamos traçar a letra M! | `atividades/le-tracar-m.mp3` | le-tracar-m |
| ⏳ | Vamos traçar a letra N! | `atividades/le-tracar-n.mp3` | le-tracar-n |
| ⏳ | Vamos traçar a letra P! | `atividades/le-tracar-p.mp3` | le-tracar-p |
| ⏳ | Vamos traçar a letra Q! | `atividades/le-tracar-q.mp3` | le-tracar-q |
| ⏳ | Vamos traçar a letra R! | `atividades/le-tracar-r.mp3` | le-tracar-r |
| ⏳ | Vamos traçar a letra S! | `atividades/le-tracar-s.mp3` | le-tracar-s |
| ⏳ | Vamos traçar a letra T! | `atividades/le-tracar-t.mp3` | le-tracar-t |
| ⏳ | Vamos traçar a letra V! | `atividades/le-tracar-v.mp3` | le-tracar-v |
| ⏳ | Vamos traçar a letra W! | `atividades/le-tracar-w.mp3` | le-tracar-w |
| ⏳ | Vamos traçar a letra X! | `atividades/le-tracar-x.mp3` | le-tracar-x |
| ⏳ | Vamos traçar a letra Y! | `atividades/le-tracar-y.mp3` | le-tracar-y |
| ⏳ | Vamos traçar a letra Z! | `atividades/le-tracar-z.mp3` | le-tracar-z |

## Comemorações — letras (0/50)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| ⏳ | A de abelha! | `atividades/le-vogais-001_comemora.mp3` | le-vogais-001 |
| ⏳ | E de elefante! | `atividades/le-vogais-002_comemora.mp3` | le-vogais-002 |
| ⏳ | I de ilha! | `atividades/le-vogais-003_comemora.mp3` | le-vogais-003 |
| ⏳ | O de ovo! | `atividades/le-vogais-004_comemora.mp3` | le-vogais-004 |
| ⏳ | U de uva! | `atividades/le-vogais-005_comemora.mp3` | le-vogais-005 |
| ⏳ | A de abelha! | `atividades/le-tracar-a_comemora.mp3` | le-tracar-a |
| ⏳ | E de elefante! | `atividades/le-tracar-e_comemora.mp3` | le-tracar-e |
| ⏳ | I de ilha! | `atividades/le-tracar-i_comemora.mp3` | le-tracar-i |
| ⏳ | O de ovo! | `atividades/le-tracar-o_comemora.mp3` | le-tracar-o |
| ⏳ | U de uva! | `atividades/le-tracar-u_comemora.mp3` | le-tracar-u |
| ⏳ | Casa! | `atividades/le-palavras-001_comemora.mp3` | le-palavras-001 |
| ⏳ | Água! | `atividades/le-palavras-002_comemora.mp3` | le-palavras-002 |
| ⏳ | Mamãe! | `atividades/le-palavras-003_comemora.mp3` | le-palavras-003 |
| ⏳ | Papai! | `atividades/le-palavras-004_comemora.mp3` | le-palavras-004 |
| ⏳ | Comer! | `atividades/le-palavras-005_comemora.mp3` | le-palavras-005 |
| ⏳ | Dormir! | `atividades/le-palavras-006_comemora.mp3` | le-palavras-006 |
| ⏳ | Banho! | `atividades/le-palavras-007_comemora.mp3` | le-palavras-007 |
| ⏳ | Gato! | `atividades/le-palavras-008_comemora.mp3` | le-palavras-008 |
| ⏳ | Bola! | `atividades/le-palavras-009_comemora.mp3` | le-palavras-009 |
| ⏳ | Sol! | `atividades/le-palavras-010_comemora.mp3` | le-palavras-010 |
| ⏳ | Pão! | `atividades/le-palavras-011_comemora.mp3` | le-palavras-011 |
| ⏳ | Carro! | `atividades/le-palavras-012_comemora.mp3` | le-palavras-012 |
| ⏳ | Cachorro! | `atividades/le-palavras-013_comemora.mp3` | le-palavras-013 |
| ⏳ | Leite! | `atividades/le-palavras-014_comemora.mp3` | le-palavras-014 |
| ⏳ | B de bola! | `atividades/le-primeira-001_comemora.mp3` | le-primeira-001 |
| ⏳ | G de gato! | `atividades/le-primeira-002_comemora.mp3` | le-primeira-002 |
| ⏳ | P de pato! | `atividades/le-primeira-003_comemora.mp3` | le-primeira-003 |
| ⏳ | S de sol! | `atividades/le-primeira-004_comemora.mp3` | le-primeira-004 |
| ⏳ | M de macaco! | `atividades/le-primeira-005_comemora.mp3` | le-primeira-005 |
| ⏳ | B de bola! | `atividades/le-tracar-b_comemora.mp3` | le-tracar-b |
| ⏳ | C de casa! | `atividades/le-tracar-c_comemora.mp3` | le-tracar-c |
| ⏳ | D de dado! | `atividades/le-tracar-d_comemora.mp3` | le-tracar-d |
| ⏳ | F de foca! | `atividades/le-tracar-f_comemora.mp3` | le-tracar-f |
| ⏳ | G de gato! | `atividades/le-tracar-g_comemora.mp3` | le-tracar-g |
| ⏳ | H de hipopótamo! | `atividades/le-tracar-h_comemora.mp3` | le-tracar-h |
| ⏳ | J de jacaré! | `atividades/le-tracar-j_comemora.mp3` | le-tracar-j |
| ⏳ | K de kiwi! | `atividades/le-tracar-k_comemora.mp3` | le-tracar-k |
| ⏳ | L de leão! | `atividades/le-tracar-l_comemora.mp3` | le-tracar-l |
| ⏳ | M de macaco! | `atividades/le-tracar-m_comemora.mp3` | le-tracar-m |
| ⏳ | N de navio! | `atividades/le-tracar-n_comemora.mp3` | le-tracar-n |
| ⏳ | P de pato! | `atividades/le-tracar-p_comemora.mp3` | le-tracar-p |
| ⏳ | Q de queijo! | `atividades/le-tracar-q_comemora.mp3` | le-tracar-q |
| ⏳ | R de rato! | `atividades/le-tracar-r_comemora.mp3` | le-tracar-r |
| ⏳ | S de sapo! | `atividades/le-tracar-s_comemora.mp3` | le-tracar-s |
| ⏳ | T de tomate! | `atividades/le-tracar-t_comemora.mp3` | le-tracar-t |
| ⏳ | V de vaca! | `atividades/le-tracar-v_comemora.mp3` | le-tracar-v |
| ⏳ | W de waffle! | `atividades/le-tracar-w_comemora.mp3` | le-tracar-w |
| ⏳ | X de xícara! | `atividades/le-tracar-x_comemora.mp3` | le-tracar-x |
| ⏳ | Y de yakisoba! | `atividades/le-tracar-y_comemora.mp3` | le-tracar-y |
| ⏳ | Z de zebra! | `atividades/le-tracar-z_comemora.mp3` | le-tracar-z |

## Enunciados — numeros (0/39)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| ⏳ | Quantas maçãs? | `atividades/nu-contar-001.mp3` | nu-contar-001 |
| ⏳ | Quantos peixes? | `atividades/nu-contar-002.mp3` | nu-contar-002 |
| ⏳ | Quantas estrelas? | `atividades/nu-contar-003.mp3` | nu-contar-003 |
| ⏳ | Quantos patinhos? | `atividades/nu-contar-004.mp3` | nu-contar-004 |
| ⏳ | Quantas bolas? | `atividades/nu-contar-005.mp3` | nu-contar-005 |
| ⏳ | Quantos carros? | `atividades/nu-contar-006.mp3` | nu-contar-006 |
| ⏳ | Quantos pontinhos? | `atividades/nu-quant-001.mp3` | nu-quant-001 |
| ⏳ | Toque nos 2 pontinhos. | `atividades/nu-quant-002.mp3` | nu-quant-002 |
| ⏳ | Quantos pontinhos? | `atividades/nu-quant-003.mp3` | nu-quant-003 |
| ⏳ | Toque nos 4 pontinhos. | `atividades/nu-quant-004.mp3` | nu-quant-004 |
| ⏳ | Qual número é igual? | `atividades/nu-quant-005.mp3` | nu-quant-005 |
| ⏳ | Qual número é igual? | `atividades/nu-quant-006.mp3` | nu-quant-006 |
| ⏳ | Vamos traçar o número 0! | `atividades/nu-tracar-00.mp3` | nu-tracar-00 |
| ⏳ | Vamos traçar o número 1! | `atividades/nu-tracar-01.mp3` | nu-tracar-01 |
| ⏳ | Vamos traçar o número 2! | `atividades/nu-tracar-02.mp3` | nu-tracar-02 |
| ⏳ | Vamos traçar o número 3! | `atividades/nu-tracar-03.mp3` | nu-tracar-03 |
| ⏳ | Vamos traçar o número 4! | `atividades/nu-tracar-04.mp3` | nu-tracar-04 |
| ⏳ | Vamos traçar o número 5! | `atividades/nu-tracar-05.mp3` | nu-tracar-05 |
| ⏳ | Vamos traçar o número 6! | `atividades/nu-tracar-06.mp3` | nu-tracar-06 |
| ⏳ | Vamos traçar o número 7! | `atividades/nu-tracar-07.mp3` | nu-tracar-07 |
| ⏳ | Vamos traçar o número 8! | `atividades/nu-tracar-08.mp3` | nu-tracar-08 |
| ⏳ | Vamos traçar o número 9! | `atividades/nu-tracar-09.mp3` | nu-tracar-09 |
| ⏳ | Vamos traçar o número 10! | `atividades/nu-tracar-10.mp3` | nu-tracar-10 |
| ⏳ | Quantos peixinhos? | `atividades/nu-contar-007.mp3` | nu-contar-007 |
| ⏳ | Quantos balões? | `atividades/nu-contar-008.mp3` | nu-contar-008 |
| ⏳ | Quantas flores? | `atividades/nu-contar-009.mp3` | nu-contar-009 |
| ⏳ | Quantas joaninhas? | `atividades/nu-contar-010.mp3` | nu-contar-010 |
| ⏳ | Onde tem mais biscoitos? | `atividades/nu-mais-001.mp3` | nu-mais-001 |
| ⏳ | Onde tem menos morangos? | `atividades/nu-mais-002.mp3` | nu-mais-002 |
| ⏳ | Onde tem mais bolas? | `atividades/nu-mais-003.mp3` | nu-mais-003 |
| ⏳ | Onde tem menos peixes? | `atividades/nu-mais-004.mp3` | nu-mais-004 |
| ⏳ | Duas maçãs e mais uma. Quantas? | `atividades/nu-somar-001.mp3` | nu-somar-001 |
| ⏳ | Três carros e mais dois. Quantos? | `atividades/nu-somar-002.mp3` | nu-somar-002 |
| ⏳ | Quatro estrelas e mais três. Quantas? | `atividades/nu-somar-003.mp3` | nu-somar-003 |
| ⏳ | Um pato e mais um. Quantos? | `atividades/nu-somar-004.mp3` | nu-somar-004 |
| ⏳ | Um passarinho voou. Quantos ficaram? | `atividades/nu-tirar-001.mp3` | nu-tirar-001 |
| ⏳ | Dois balões voaram. Quantos ficaram? | `atividades/nu-tirar-002.mp3` | nu-tirar-002 |
| ⏳ | Comi um biscoito. Quantos ficaram? | `atividades/nu-tirar-003.mp3` | nu-tirar-003 |
| ⏳ | Uma bola sumiu. Quantas ficaram? | `atividades/nu-tirar-004.mp3` | nu-tirar-004 |

## Comemorações — numeros (0/35)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| ⏳ | Três maçãs! | `atividades/nu-contar-001_comemora.mp3` | nu-contar-001 |
| ⏳ | Dois peixes! | `atividades/nu-contar-002_comemora.mp3` | nu-contar-002 |
| ⏳ | Quatro estrelas! | `atividades/nu-contar-003_comemora.mp3` | nu-contar-003 |
| ⏳ | Cinco patinhos! | `atividades/nu-contar-004_comemora.mp3` | nu-contar-004 |
| ⏳ | Uma bola! | `atividades/nu-contar-005_comemora.mp3` | nu-contar-005 |
| ⏳ | Três carros! | `atividades/nu-contar-006_comemora.mp3` | nu-contar-006 |
| ⏳ | Três! | `atividades/nu-quant-001_comemora.mp3` | nu-quant-001 |
| ⏳ | Dois! | `atividades/nu-quant-002_comemora.mp3` | nu-quant-002 |
| ⏳ | Cinco! | `atividades/nu-quant-003_comemora.mp3` | nu-quant-003 |
| ⏳ | Quatro! | `atividades/nu-quant-004_comemora.mp3` | nu-quant-004 |
| ⏳ | Sete! | `atividades/nu-quant-005_comemora.mp3` | nu-quant-005 |
| ⏳ | Cinco! | `atividades/nu-quant-006_comemora.mp3` | nu-quant-006 |
| ⏳ | Zero! | `atividades/nu-tracar-00_comemora.mp3` | nu-tracar-00 |
| ⏳ | Um! | `atividades/nu-tracar-01_comemora.mp3` | nu-tracar-01 |
| ⏳ | Dois! | `atividades/nu-tracar-02_comemora.mp3` | nu-tracar-02 |
| ⏳ | Três! | `atividades/nu-tracar-03_comemora.mp3` | nu-tracar-03 |
| ⏳ | Quatro! | `atividades/nu-tracar-04_comemora.mp3` | nu-tracar-04 |
| ⏳ | Cinco! | `atividades/nu-tracar-05_comemora.mp3` | nu-tracar-05 |
| ⏳ | Seis! | `atividades/nu-tracar-06_comemora.mp3` | nu-tracar-06 |
| ⏳ | Sete! | `atividades/nu-tracar-07_comemora.mp3` | nu-tracar-07 |
| ⏳ | Oito! | `atividades/nu-tracar-08_comemora.mp3` | nu-tracar-08 |
| ⏳ | Nove! | `atividades/nu-tracar-09_comemora.mp3` | nu-tracar-09 |
| ⏳ | Dez! | `atividades/nu-tracar-10_comemora.mp3` | nu-tracar-10 |
| ⏳ | Seis peixinhos! | `atividades/nu-contar-007_comemora.mp3` | nu-contar-007 |
| ⏳ | Oito balões! | `atividades/nu-contar-008_comemora.mp3` | nu-contar-008 |
| ⏳ | Dez flores! | `atividades/nu-contar-009_comemora.mp3` | nu-contar-009 |
| ⏳ | Sete joaninhas! | `atividades/nu-contar-010_comemora.mp3` | nu-contar-010 |
| ⏳ | Três maçãs! | `atividades/nu-somar-001_comemora.mp3` | nu-somar-001 |
| ⏳ | Cinco carros! | `atividades/nu-somar-002_comemora.mp3` | nu-somar-002 |
| ⏳ | Sete estrelas! | `atividades/nu-somar-003_comemora.mp3` | nu-somar-003 |
| ⏳ | Dois patos! | `atividades/nu-somar-004_comemora.mp3` | nu-somar-004 |
| ⏳ | Ficaram dois! | `atividades/nu-tirar-001_comemora.mp3` | nu-tirar-001 |
| ⏳ | Ficaram dois! | `atividades/nu-tirar-002_comemora.mp3` | nu-tirar-002 |
| ⏳ | Ficaram quatro! | `atividades/nu-tirar-003_comemora.mp3` | nu-tirar-003 |
| ⏳ | Ficou uma! | `atividades/nu-tirar-004_comemora.mp3` | nu-tirar-004 |

## Enunciados — dia-a-dia (0/28)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| ⏳ | O que vem primeiro? | `atividades/dd-rotina-001.mp3` | dd-rotina-001 |
| ⏳ | O que vem primeiro? | `atividades/dd-rotina-002.mp3` | dd-rotina-002 |
| ⏳ | O que vem primeiro? | `atividades/dd-rotina-003.mp3` | dd-rotina-003 |
| ⏳ | O que vem primeiro? | `atividades/dd-rotina-004.mp3` | dd-rotina-004 |
| ⏳ | O que vem primeiro? | `atividades/dd-rotina-005.mp3` | dd-rotina-005 |
| ⏳ | Onde está o nariz? | `atividades/dd-corpo-001.mp3` | dd-corpo-001 |
| ⏳ | Onde está a orelha? | `atividades/dd-corpo-002.mp3` | dd-corpo-002 |
| ⏳ | Onde está a mão? | `atividades/dd-corpo-003.mp3` | dd-corpo-003 |
| ⏳ | Onde está o pé? | `atividades/dd-corpo-004.mp3` | dd-corpo-004 |
| ⏳ | Onde está o olho? | `atividades/dd-corpo-005.mp3` | dd-corpo-005 |
| ⏳ | Com o que lavamos as mãos? | `atividades/dd-higiene-001.mp3` | dd-higiene-001 |
| ⏳ | Com o que escovamos os dentes? | `atividades/dd-higiene-002.mp3` | dd-higiene-002 |
| ⏳ | Jogue o papel no lixo. | `atividades/dd-higiene-003.mp3` | dd-higiene-003 |
| ⏳ | Guarde os brinquedos na caixa. | `atividades/dd-higiene-004.mp3` | dd-higiene-004 |
| ⏳ | Coloque as frutas na cesta. | `atividades/dd-alimentos-001.mp3` | dd-alimentos-001 |
| ⏳ | Coloque a fruta na cesta. | `atividades/dd-alimentos-002.mp3` | dd-alimentos-002 |
| ⏳ | Qual é de comer? | `atividades/dd-alimentos-003.mp3` | dd-alimentos-003 |
| ⏳ | Qual é de beber? | `atividades/dd-alimentos-004.mp3` | dd-alimentos-004 |
| ⏳ | Toque na noite. | `atividades/dd-tempo-001.mp3` | dd-tempo-001 |
| ⏳ | Toque no dia. | `atividades/dd-tempo-002.mp3` | dd-tempo-002 |
| ⏳ | De noite a gente… | `atividades/dd-tempo-003.mp3` | dd-tempo-003 |
| ⏳ | Primeiro o ovo. E depois? | `atividades/dd-tempo-004.mp3` | dd-tempo-004 |
| ⏳ | Depois da semente vem… | `atividades/dd-tempo-005.mp3` | dd-tempo-005 |
| ⏳ | Toque na moeda de 1 real. | `atividades/dd-dinheiro-001.mp3` | dd-dinheiro-001 |
| ⏳ | Toque na nota de 2 reais. | `atividades/dd-dinheiro-002.mp3` | dd-dinheiro-002 |
| ⏳ | Qual é dinheiro? | `atividades/dd-dinheiro-003.mp3` | dd-dinheiro-003 |
| ⏳ | Você tem 1 real. O que compra? | `atividades/dd-dinheiro-004.mp3` | dd-dinheiro-004 |
| ⏳ | Você tem 5 reais. O que compra? | `atividades/dd-dinheiro-005.mp3` | dd-dinheiro-005 |

## Palavras (sequências) (0/14)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| ⏳ | acordar | `palavras/acordar.mp3` |  |
| ⏳ | escovar | `palavras/escovar.mp3` |  |
| ⏳ | café | `palavras/cafe.mp3` |  |
| ⏳ | banho | `palavras/banho.mp3` |  |
| ⏳ | vestir | `palavras/vestir.mp3` |  |
| ⏳ | dormir | `palavras/dormir.mp3` |  |
| ⏳ | lavar as mãos | `palavras/lavar_as_maos.mp3` |  |
| ⏳ | comer | `palavras/comer.mp3` |  |
| ⏳ | semente | `palavras/semente.mp3` |  |
| ⏳ | broto | `palavras/broto.mp3` |  |
| ⏳ | flor | `palavras/flor.mp3` |  |
| ⏳ | ovo | `palavras/ovo.mp3` |  |
| ⏳ | pintinho | `palavras/pintinho.mp3` |  |
| ⏳ | galinha | `palavras/galinha.mp3` |  |

## Comemorações — dia-a-dia (0/23)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| ⏳ | Isso, o nariz! | `atividades/dd-corpo-001_comemora.mp3` | dd-corpo-001 |
| ⏳ | Isso, a orelha! | `atividades/dd-corpo-002_comemora.mp3` | dd-corpo-002 |
| ⏳ | Isso, a mão! | `atividades/dd-corpo-003_comemora.mp3` | dd-corpo-003 |
| ⏳ | Isso, o pé! | `atividades/dd-corpo-004_comemora.mp3` | dd-corpo-004 |
| ⏳ | Isso, o olho! | `atividades/dd-corpo-005_comemora.mp3` | dd-corpo-005 |
| ⏳ | Sabonete! | `atividades/dd-higiene-001_comemora.mp3` | dd-higiene-001 |
| ⏳ | Escova de dente! | `atividades/dd-higiene-002_comemora.mp3` | dd-higiene-002 |
| ⏳ | Lixo no lixo! | `atividades/dd-higiene-003_comemora.mp3` | dd-higiene-003 |
| ⏳ | Tudo guardado! | `atividades/dd-higiene-004_comemora.mp3` | dd-higiene-004 |
| ⏳ | Cesta cheia de frutas! | `atividades/dd-alimentos-001_comemora.mp3` | dd-alimentos-001 |
| ⏳ | Muito bem! | `atividades/dd-alimentos-002_comemora.mp3` | dd-alimentos-002 |
| ⏳ | A maçã é de comer! | `atividades/dd-alimentos-003_comemora.mp3` | dd-alimentos-003 |
| ⏳ | Leite é de beber! | `atividades/dd-alimentos-004_comemora.mp3` | dd-alimentos-004 |
| ⏳ | De noite tem lua! | `atividades/dd-tempo-001_comemora.mp3` | dd-tempo-001 |
| ⏳ | De dia tem sol! | `atividades/dd-tempo-002_comemora.mp3` | dd-tempo-002 |
| ⏳ | De noite a gente dorme! | `atividades/dd-tempo-003_comemora.mp3` | dd-tempo-003 |
| ⏳ | Depois vem o pintinho! | `atividades/dd-tempo-004_comemora.mp3` | dd-tempo-004 |
| ⏳ | Vem a flor! | `atividades/dd-tempo-005_comemora.mp3` | dd-tempo-005 |
| ⏳ | Um real! | `atividades/dd-dinheiro-001_comemora.mp3` | dd-dinheiro-001 |
| ⏳ | Dois reais! | `atividades/dd-dinheiro-002_comemora.mp3` | dd-dinheiro-002 |
| ⏳ | Isso é dinheiro! | `atividades/dd-dinheiro-003_comemora.mp3` | dd-dinheiro-003 |
| ⏳ | Dá para comprar a bala! | `atividades/dd-dinheiro-004_comemora.mp3` | dd-dinheiro-004 |
| ⏳ | Dá para comprar o sorvete! | `atividades/dd-dinheiro-005_comemora.mp3` | dd-dinheiro-005 |

## Ilustrações (trocar emoji por SVG próprio)

Estilo: traço grosso escuro (#1F2A44), cores chapadas da paleta, fundo
transparente, um objeto por imagem, sem texto dentro, reconhecível em 120 px.
Salvar em `public/img/` e trocar no JSON `emoji:🍎` por `img:/img/maca.svg`.

| Emoji | Usado em |
|---|---|
| ⚽ | dia-a-dia, letras, letras (figurinha), numeros, primeiros-passos |
| ☀️ | dia-a-dia, dia-a-dia (figurinha), letras, primeiros-passos |
| 🍇 | dia-a-dia, letras, primeiros-passos |
| 🚗 | dia-a-dia, letras, primeiros-passos |
| 🌙 | dia-a-dia, dia-a-dia (figurinha), primeiros-passos |
| 🐘 | letras, primeiros-passos, primeiros-passos (figurinha) |
| 🥚 | dia-a-dia, letras, numeros |
| 🛁 | dia-a-dia, dia-a-dia (figurinha), letras |
| 🍪 | dia-a-dia, numeros, numeros (figurinha) |
| 🧦 | dia-a-dia, primeiros-passos, primeiros-passos (figurinha) |
| ✏️ | dia-a-dia, letras, letras (figurinha) |
| 🫧 | primeiros-passos, primeiros-passos (figurinha) |
| 🎈 | numeros (figurinha), primeiros-passos |
| 🐶 | letras, primeiros-passos |
| 🐱 | letras, primeiros-passos |
| 🐸 | letras, primeiros-passos |
| 💧 | letras, primeiros-passos |
| 🐟 | numeros, primeiros-passos |
| 🍓 | numeros, primeiros-passos |
| 🍌 | dia-a-dia, primeiros-passos |
| 🍉 | dia-a-dia (figurinha), primeiros-passos |
| 🍎 | dia-a-dia, primeiros-passos |
| 🏠 | letras, primeiros-passos |
| 👟 | dia-a-dia, primeiros-passos |
| 🐝 | letras, letras (figurinha) |
| 🍽️ | dia-a-dia, letras |
| 😴 | dia-a-dia, letras |
| 🍞 | dia-a-dia, letras |
| 🥛 | dia-a-dia, letras |
| 🎲 | letras, numeros (figurinha) |
| ☕ | dia-a-dia, letras |
| 🖍️ | letras, numeros (figurinha) |
| 🖐️ | dia-a-dia, dia-a-dia (figurinha) |
| ⭐ | primeiros-passos |
| 🌸 | primeiros-passos |
| 🦋 | primeiros-passos |
| 🐰 | primeiros-passos |
| 🐥 | primeiros-passos |
| 🍐 | primeiros-passos |
| 🌳 | primeiros-passos |
| 🚌 | primeiros-passos |
| 🏝️ | letras |
| 👩 | letras |
| 👨 | letras |
| 🦆 | letras |
| 🐵 | letras |
| 🦭 | letras |
| 🦛 | letras |
| 🐊 | letras |
| 🥝 | letras |
| 🦁 | letras |
| 🚢 | letras |
| 🧀 | letras |
| 🐭 | letras |
| 🍅 | letras |
| 🐄 | letras |
| 🧇 | letras |
| 🍜 | letras |
| 🦓 | letras |
| 🛏️ | dia-a-dia |
| 🪥 | dia-a-dia |
| 👕 | dia-a-dia |
| 🧼 | dia-a-dia |
| 🌰 | dia-a-dia |
| 🌱 | dia-a-dia |
| 🌻 | dia-a-dia |
| 🐣 | dia-a-dia |
| 🐔 | dia-a-dia |
| 👃 | dia-a-dia |
| 👂 | dia-a-dia |
| 👁️ | dia-a-dia |
| 🦶 | dia-a-dia |
| ✋ | dia-a-dia |
| 🍭 | dia-a-dia |
| 🧸 | dia-a-dia |
| 🍔 | dia-a-dia |
| 🧻 | dia-a-dia |
| 📕 | dia-a-dia |
| 🗑️ | dia-a-dia |
| 📦 | dia-a-dia |
| 🧺 | dia-a-dia |
| 👞 | dia-a-dia |
| 🏖️ | dia-a-dia |
| 🍃 | dia-a-dia |
| 📄 | dia-a-dia |
| 🍬 | dia-a-dia |
| 🚲 | dia-a-dia |
| 🍦 | dia-a-dia |
| 🛴 | dia-a-dia |
| ✨ | primeiros-passos |
| 🎨 | primeiros-passos |
| 🌈 | primeiros-passos (figurinha) |
| 🪁 | primeiros-passos (figurinha) |
| 💛 | primeiros-passos (figurinha) |
| 🏡 | letras (figurinha) |
| 🐈 | letras (figurinha) |
| 🚀 | letras (figurinha) |
| 🐙 | numeros (figurinha) |
| 🐠 | numeros (figurinha) |
| 🐦 | numeros (figurinha) |
| 🐷 | dia-a-dia (figurinha) |
