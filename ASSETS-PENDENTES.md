# Assets pendentes

> Gerado por `npm run assets:lista` — não edite à mão. Atualize depois de gravar
> (`npm run audio:manifest`) ou de mudar o conteúdo.

**Regra do projeto:** nada de baixar imagens, sons ou fontes de sites aleatórios.
Tudo o que está aqui deve ser **produzido** (gravado/desenhado) pela equipe ou
com licença clara e registrada.

## Resumo

| Item | Situação |
|---|---|
| Áudios | **1489 de 1489** com arquivo: 0 gravados por pessoa, 1489 com voz sintética provisória (`docs/voz.md`). O resto usa a voz do aparelho. |
| Ilustrações | 179 emojis provisórios para trocar por desenhos próprios (SVG) |
| Mascotes (Leo, Tuca, Lila, Pingo, Nina, Bia) e avatares | SVG próprios feitos no código — podem ser refinados por um ilustrador |
| Efeitos sonoros | Sintetizados no aparelho (Web Audio, `src/audio/sfx.ts`) — nenhum arquivo necessário |
| Música de fundo | Sintetizada (`src/audio/music.ts`), desligada por padrão |
| Canções da dança | Hoje só uma batida sintetizada (`src/audio/beat.ts`). Canções infantis **próprias**, cantadas por pessoa, ficam para a gravação (a voz sintética não canta) |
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
- 🤖 = voz sintética provisória (gerada por `npm run voz:gerar`). Para trocar
  por voz humana, grave no mesmo caminho e tire o arquivo de
  `public/audio/sinteticos.json`.

## Frases de acerto (12/12)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| 🤖 | Parabéns! | `feedback/acerto_01.mp3` |  |
| 🤖 | Muito bem! | `feedback/acerto_02.mp3` |  |
| 🤖 | Você conseguiu! | `feedback/acerto_03.mp3` |  |
| 🤖 | Isso mesmo! | `feedback/acerto_04.mp3` |  |
| 🤖 | Que demais! | `feedback/acerto_05.mp3` |  |
| 🤖 | Arrasou! | `feedback/acerto_06.mp3` | gravar SEM o nome |
| 🤖 | Você é muito esperto! | `feedback/acerto_07.mp3` |  |
| 🤖 | Uhuu, acertou! | `feedback/acerto_08.mp3` |  |
| 🤖 | Mandou bem! | `feedback/acerto_09.mp3` |  |
| 🤖 | Estou orgulhosa de você! | `feedback/acerto_10.mp3` |  |
| 🤖 | Muito bem! | `feedback/acerto_11.mp3` | gravar SEM o nome |
| 🤖 | Você é muito esperta! | `feedback/acerto_07a.mp3` |  |

## Frases de acolhimento (1º erro) (5/5)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| 🤖 | Ahh, quase! Tente de novo! | `feedback/quase_01.mp3` |  |
| 🤖 | Ops! Vamos tentar outra vez? | `feedback/quase_02.mp3` |  |
| 🤖 | Tudo bem, você consegue! | `feedback/quase_03.mp3` |  |
| 🤖 | Hmm, olha de novo com calma. | `feedback/quase_04.mp3` |  |
| 🤖 | Errar faz parte! Tenta de novo. | `feedback/quase_05.mp3` |  |

## Frases do app (36/36)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| 🤖 | Olha essa aqui brilhando! | `feedback/dica_brilho.mp3` |  |
| 🤖 | Olha! É esta aqui. Toque nela! | `feedback/demonstracao.mp3` |  |
| 🤖 | Isso! Agora você aprendeu! | `feedback/aprendeu.mp3` |  |
| 🤖 | Três seguidos! Que festa! | `feedback/tres_seguidos.mp3` |  |
| 🤖 | Oi! Vamos brincar? | `geral/oi_crianca.mp3` | gravar SEM o nome |
| 🤖 | Quem vai jogar? Toque em você! | `geral/quem_vai_jogar.mp3` |  |
| 🤖 | Oi! Chame um adulto para começar. | `geral/chame_adulto.mp3` |  |
| 🤖 | Escolha um lugar para brincar! | `geral/escolha_lugar.mp3` |  |
| 🤖 | Toque na parada que brilha! | `geral/escolha_fase.mp3` |  |
| 🤖 | Primeiro, vamos nesta aqui! | `geral/primeiro_esta.mp3` |  |
| 🤖 | Você terminou! Que orgulho! | `sessao/fim_sessao.mp3` |  |
| 🤖 | Você ganhou uma figurinha! | `sessao/ganhou_figurinha.mp3` |  |
| 🤖 | Jogar mais | `sessao/jogar_mais.mp3` |  |
| 🤖 | Descansar | `sessao/descansar.mp3` |  |
| 🤖 | Hora de descansar! Até amanhã! | `sessao/hora_descansar.mp3` |  |
| 🤖 | Que bom brincar com você! Até logo! | `sessao/ate_logo.mp3` |  |
| 🤖 | Voltar ao mundo | `sessao/voltar_mundo.mp3` |  |
| 🤖 | Minha coleção de figurinhas! | `colecao/minha_colecao.mp3` |  |
| 🤖 | Os dias em que eu brinquei! | `colecao/dias_brinquei.mp3` |  |
| 🤖 | Comece na bolinha verde. | `atividades/tracar_comece.mp3` |  |
| 🤖 | Siga o caminho com o dedo. | `atividades/tracar_siga.mp3` |  |
| 🤖 | O que vem primeiro? | `atividades/sequencia_primeiro.mp3` |  |
| 🤖 | E depois? | `atividades/sequencia_depois.mp3` |  |
| 🤖 | Agora toque no número. | `atividades/contar_agora.mp3` |  |
| 🤖 | Que divertido! | `atividades/toque_livre_fim.mp3` |  |
| 🤖 | Olhe bem as figuras! | `atividades/memoria_olhe.mp3` |  |
| 🤖 | Achou o par! | `atividades/memoria_par.mp3` |  |
| 🤖 | São diferentes! Tente outra. | `atividades/memoria_diferentes.mp3` |  |
| 🤖 | Em qual cesta? | `atividades/separar_qual_cesta.mp3` |  |
| 🤖 | Onde fica esta peça? | `atividades/quebra_cabeca_onde.mp3` |  |
| 🤖 | Olha quem está aqui! | `atividades/esconde_olha.mp3` |  |
| 🤖 | Vai se esconder! | `atividades/esconde_vai.mp3` |  |
| 🤖 | Olha! Trocaram de lugar! | `atividades/esconde_trocou.mp3` |  |
| 🤖 | Aqui não está. Tente outro! | `atividades/esconde_aqui_nao.mp3` |  |
| 🤖 | Onde prende este pregador? | `atividades/pregador_onde.mp3` |  |
| 🤖 | Hmm, antes vem outra roupa. | `atividades/vestir_antes.mp3` |  |

## Fala (exercícios de fala) (12/12)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| 🤖 | Sua vez! | `fala/sua_vez.mp3` |  |
| 🤖 | Estou ouvindo! | `fala/estou_ouvindo.mp3` |  |
| 🤖 | Isso! Mais um pouquinho! | `fala/mais_um_pouco.mp3` |  |
| 🤖 | Agora fale comigo! | `fala/agora_fale.mp3` |  |
| 🤖 | Eu fiz! | `fala/eu_fiz.mp3` |  |
| 🤖 | Eu falei! | `fala/eu_falei.mp3` |  |
| 🤖 | Fale e toque as bolinhas! | `fala/fale_toque.mp3` |  |
| 🤖 | Fale e toque cada figura! | `fala/fale_toque_figuras.mp3` |  |
| 🤖 | Depois | `fala/depois.mp3` |  |
| 🤖 | Conseguiu | `fala/conseguiu.mp3` |  |
| 🤖 | Com ajuda | `fala/com_ajuda.mp3` |  |
| 🤖 | Ainda não | `fala/ainda_nao.mp3` |  |

## Fala (boca esperta) (9/9)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| 🤖 | Beijo! | `fala/boca_beijo.mp3` |  |
| 🤖 | Sorriso! | `fala/boca_sorriso.mp3` |  |
| 🤖 | Língua para fora! | `fala/boca_lingua_fora.mp3` |  |
| 🤖 | Língua para cima! | `fala/boca_lingua_cima.mp3` |  |
| 🤖 | Língua para os lados! | `fala/boca_lingua_lados.mp3` |  |
| 🤖 | Bochecha cheia de ar! | `fala/boca_bochecha.mp3` |  |
| 🤖 | Cloc, cloc! | `fala/boca_estalo.mp3` |  |
| 🤖 | Boca bem aberta! | `fala/boca_aberta.mp3` |  |
| 🤖 | Bico, sorriso! | `fala/boca_bico_sorriso.mp3` |  |

## Música e dança (movimentos) (7/7)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| 🤖 | Bata palmas! | `atividades/danca_palmas.mp3` |  |
| 🤖 | Mãos para cima! | `atividades/danca_bracos.mp3` |  |
| 🤖 | Pule bem alto! | `atividades/danca_pular.mp3` |  |
| 🤖 | Dê uma voltinha! | `atividades/danca_girar.mp3` |  |
| 🤖 | Bata o pé! | `atividades/danca_pe.mp3` |  |
| 🤖 | Balance a cabeça! | `atividades/danca_cabeca.mp3` |  |
| 🤖 | Mexa a barriguinha! | `atividades/danca_barriga.mp3` |  |

## Conquistas (10/10)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| 🤖 | Primeira estrela! | `conquistas/primeira_estrela.mp3` |  |
| 🤖 | Primeira figurinha! | `conquistas/primeira_figurinha.mp3` |  |
| 🤖 | Brincou até o fim 5 vezes! | `conquistas/cinco_sessoes.mp3` |  |
| 🤖 | Primeiro traçado! | `conquistas/primeiro_tracado.mp3` |  |
| 🤖 | Contou até 10! | `conquistas/contou_ate_10.mp3` |  |
| 🤖 | Leu 10 palavras! | `conquistas/dez_palavras.mp3` |  |
| 🤖 | Completou uma trilha inteira! | `conquistas/trilha_completa.mp3` |  |
| 🤖 | Brincou em 10 dias! | `conquistas/dez_dias.mp3` |  |
| 🤖 | 100 estrelas! | `conquistas/cem_estrelas.mp3` |  |
| 🤖 | Conquista nova! | `conquistas/nova_conquista.mp3` |  |

## Lugares extras (baú, desenho, músicas, prancha) (48/48)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| 🤖 | Treino de hoje! | `extras/treino_hoje.mp3` |  |
| 🤖 | Tem um baú para você! | `extras/tem_bau.mp3` |  |
| 🤖 | Toque no baú! | `extras/toque_bau.mp3` |  |
| 🤖 | Um amigo novo! | `extras/amigo_novo.mp3` |  |
| 🤖 | Meus amigos! | `extras/meus_amigos.mp3` |  |
| 🤖 | Toque num amigo! | `extras/toque_amigo.mp3` |  |
| 🤖 | Mais estrelas, mais amigos! | `extras/mais_estrelas.mp3` |  |
| 🤖 | Vamos desenhar! | `extras/desenhar.mp3` |  |
| 🤖 | Escolha uma cor! | `extras/escolha_cor.mp3` |  |
| 🤖 | Toque para pintar! | `extras/pintar.mp3` |  |
| 🤖 | Guardei seu desenho! | `extras/guardei.mp3` |  |
| 🤖 | Pincel! | `extras/pincel.mp3` |  |
| 🤖 | Balde de tinta! | `extras/balde.mp3` |  |
| 🤖 | Borracha! | `extras/borracha.mp3` |  |
| 🤖 | Carimbo! | `extras/carimbo.mp3` |  |
| 🤖 | Desfazer! | `extras/desfazer.mp3` |  |
| 🤖 | Outro desenho! | `extras/outro_desenho.mp3` |  |
| 🤖 | Folha em branco! | `extras/folha_branca.mp3` |  |
| 🤖 | Vamos cantar! | `extras/cantar.mp3` |  |
| 🤖 | Escolha uma música! | `extras/escolha_musica.mp3` |  |
| 🤖 | Cante junto comigo! | `extras/cante_junto.mp3` |  |
| 🤖 | Fale com figuras! | `extras/prancha.mp3` |  |
| 🤖 | Toque nas figuras! | `extras/toque_figura.mp3` |  |
| 🤖 | Mais uma e acabou! | `extras/mais_uma.mp3` |  |
| 🤖 | Minha rotina! | `extras/rotina.mp3` |  |
| 🤖 | Agora: | `extras/agora.mp3` |  |
| 🤖 | Depois: | `extras/depois.mp3` |  |
| 🤖 | Feito! Muito bem! | `extras/feito.mp3` |  |
| 🤖 | Tudo feito hoje! | `extras/rotina_pronta.mp3` |  |
| 🤖 | Vermelho! | `palavras/vermelho.mp3` |  |
| 🤖 | Laranja! | `palavras/laranja.mp3` |  |
| 🤖 | Amarelo! | `palavras/amarelo.mp3` |  |
| 🤖 | Verde! | `palavras/verde.mp3` |  |
| 🤖 | Azul! | `palavras/azul.mp3` |  |
| 🤖 | Roxo! | `palavras/roxo.mp3` |  |
| 🤖 | Rosa! | `palavras/rosa.mp3` |  |
| 🤖 | Marrom! | `palavras/marrom.mp3` |  |
| 🤖 | Preto! | `palavras/preto.mp3` |  |
| 🤖 | Sol! | `palavras/sol.mp3` |  |
| 🤖 | Casa! | `palavras/casa.mp3` |  |
| 🤖 | Peixe! | `palavras/peixe.mp3` |  |
| 🤖 | Flor! | `palavras/flor.mp3` |  |
| 🤖 | Coração! | `palavras/coracao.mp3` |  |
| 🤖 | Estrela! | `palavras/estrela.mp3` |  |
| 🤖 | Carro! | `palavras/carro.mp3` |  |
| 🤖 | Balão! | `palavras/balao.mp3` |  |
| 🤖 | Gato! | `palavras/gato.mp3` |  |
| 🤖 | Borboleta! | `palavras/borboleta.mp3` |  |

## Meus amigos (bichos da fazendinha) (24/24)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| 🤖 | A vaca faz muuu! | `amigos/vaca.mp3` |  |
| 🤖 | O gato faz miau! | `amigos/gato.mp3` |  |
| 🤖 | O cachorro faz au au! | `amigos/cachorro.mp3` |  |
| 🤖 | O pato faz quá quá! | `amigos/pato.mp3` |  |
| 🤖 | O porquinho faz óinc óinc! | `amigos/porquinho.mp3` |  |
| 🤖 | A ovelha faz méé! | `amigos/ovelha.mp3` |  |
| 🤖 | O pintinho faz piu piu! | `amigos/pintinho.mp3` |  |
| 🤖 | A galinha faz có có có! | `amigos/galinha.mp3` |  |
| 🤖 | A abelha faz zzzz! | `amigos/abelha.mp3` |  |
| 🤖 | A cobra faz ssss! | `amigos/cobra.mp3` |  |
| 🤖 | O sapo faz croac! | `amigos/sapo.mp3` |  |
| 🤖 | O cavalo faz iiirrí! | `amigos/cavalo.mp3` |  |
| 🤖 | O leão faz rooar! | `amigos/leao.mp3` |  |
| 🤖 | O macaco faz uh uh ah ah! | `amigos/macaco.mp3` |  |
| 🤖 | A coruja faz uuu uuu! | `amigos/coruja.mp3` |  |
| 🤖 | O elefante faz fuuum! | `amigos/elefante.mp3` |  |
| 🤖 | O galo faz cocoricó! | `amigos/galo.mp3` |  |
| 🤖 | O lobo faz auuuu! | `amigos/lobo.mp3` |  |
| 🤖 | O urso faz grrr! | `amigos/urso.mp3` |  |
| 🤖 | O ratinho faz quii quii! | `amigos/rato.mp3` |  |
| 🤖 | O peixe faz blub blub! | `amigos/peixe.mp3` |  |
| 🤖 | O passarinho faz fiu fiu! | `amigos/passarinho.mp3` |  |
| 🤖 | O tigre faz rrrr! | `amigos/tigre.mp3` |  |
| 🤖 | O pinguim faz quec quec! | `amigos/pinguim.mp3` |  |

## Cantigas (nome da música) (6/6)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| 🤖 | Brilha, estrelinha! | `cantigas/estrelinha.mp3` |  |
| 🤖 | Lá no sítio do vovô! | `cantigas/sitio.mp3` |  |
| 🤖 | Bom dia, sol!! | `cantigas/bom-dia.mp3` |  |
| 🤖 | Rema, rema! | `cantigas/rema.mp3` |  |
| 🤖 | A ovelhinha! | `cantigas/ovelhinha.mp3` |  |
| 🤖 | Lá vem o trem! | `cantigas/trem.mp3` |  |

## Prancha de comunicação (61/61)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| 🤖 | Eu quero | `prancha/eu_quero.mp3` |  |
| 🤖 | Não quero | `prancha/nao_quero.mp3` |  |
| 🤖 | Mais | `prancha/mais.mp3` |  |
| 🤖 | Acabou | `prancha/acabou.mp3` |  |
| 🤖 | Ajuda | `prancha/ajuda.mp3` |  |
| 🤖 | Sim | `prancha/sim.mp3` |  |
| 🤖 | Não | `prancha/nao.mp3` |  |
| 🤖 | Por favor | `prancha/por_favor.mp3` |  |
| 🤖 | Obrigado | `prancha/obrigado.mp3` |  |
| 🤖 | Obrigada | `prancha/obrigada.mp3` |  |
| 🤖 | Comer | `prancha/comer.mp3` |  |
| 🤖 | Água | `prancha/agua.mp3` |  |
| 🤖 | Leite | `prancha/leite.mp3` |  |
| 🤖 | Suco | `prancha/suco.mp3` |  |
| 🤖 | Pão | `prancha/pao.mp3` |  |
| 🤖 | Banana | `prancha/banana.mp3` |  |
| 🤖 | Maçã | `prancha/maca.mp3` |  |
| 🤖 | Biscoito | `prancha/biscoito.mp3` |  |
| 🤖 | Arroz e feijão | `prancha/arroz_e_feijao.mp3` |  |
| 🤖 | Estou com fome | `prancha/estou_com_fome.mp3` |  |
| 🤖 | Eu sinto | `prancha/eu_sinto.mp3` |  |
| 🤖 | Feliz | `prancha/feliz.mp3` |  |
| 🤖 | Triste | `prancha/triste.mp3` |  |
| 🤖 | Bravo | `prancha/bravo.mp3` |  |
| 🤖 | Brava | `prancha/brava.mp3` |  |
| 🤖 | Com medo | `prancha/com_medo.mp3` |  |
| 🤖 | Cansado | `prancha/cansado.mp3` |  |
| 🤖 | Cansada | `prancha/cansada.mp3` |  |
| 🤖 | Dói aqui | `prancha/doi_aqui.mp3` |  |
| 🤖 | Com sono | `prancha/com_sono.mp3` |  |
| 🤖 | Com frio | `prancha/com_frio.mp3` |  |
| 🤖 | Com calor | `prancha/com_calor.mp3` |  |
| 🤖 | Brincar | `prancha/brincar.mp3` |  |
| 🤖 | Bola | `prancha/bola.mp3` |  |
| 🤖 | Boneca | `prancha/boneca.mp3` |  |
| 🤖 | Carrinho | `prancha/carrinho.mp3` |  |
| 🤖 | Desenhar | `prancha/desenhar.mp3` |  |
| 🤖 | Música | `prancha/musica.mp3` |  |
| 🤖 | Livro | `prancha/livro.mp3` |  |
| 🤖 | Parque | `prancha/parque.mp3` |  |
| 🤖 | Quebra-cabeça | `prancha/quebra_cabeca.mp3` |  |
| 🤖 | Pessoas | `prancha/pessoas.mp3` |  |
| 🤖 | Eu | `prancha/eu.mp3` |  |
| 🤖 | Mamãe | `prancha/mamae.mp3` |  |
| 🤖 | Papai | `prancha/papai.mp3` |  |
| 🤖 | Vovó | `prancha/vovo.mp3` |  |
| 🤖 | Irmão | `prancha/irmao.mp3` |  |
| 🤖 | Irmã | `prancha/irma.mp3` |  |
| 🤖 | Professora | `prancha/professora.mp3` |  |
| 🤖 | Amigo | `prancha/amigo.mp3` |  |
| 🤖 | Amiga | `prancha/amiga.mp3` |  |
| 🤖 | Ir para | `prancha/ir_para.mp3` |  |
| 🤖 | Banheiro | `prancha/banheiro.mp3` |  |
| 🤖 | Casa | `prancha/casa.mp3` |  |
| 🤖 | Escola | `prancha/escola.mp3` |  |
| 🤖 | Dormir | `prancha/dormir.mp3` |  |
| 🤖 | Lá fora | `prancha/la_fora.mp3` |  |
| 🤖 | Carro | `prancha/carro.mp3` |  |
| 🤖 | Tomar banho | `prancha/tomar_banho.mp3` |  |
| 🤖 | Lavar a mão | `prancha/lavar_a_mao.mp3` |  |
| 🤖 | Abraço | `prancha/abraco.mp3` |  |

## Minha rotina (passos do dia) (19/19)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| 🤖 | Acordar! | `rotina/acordar.mp3` |  |
| 🤖 | Ir ao banheiro! | `rotina/banheiro.mp3` |  |
| 🤖 | Escovar os dentes! | `rotina/escovar.mp3` |  |
| 🤖 | Tomar café! | `rotina/cafe.mp3` |  |
| 🤖 | Vestir a roupa! | `rotina/vestir.mp3` |  |
| 🤖 | Tomar o remédio! | `rotina/remedio.mp3` |  |
| 🤖 | Ir para a escola! | `rotina/escola.mp3` |  |
| 🤖 | Ir para a terapia! | `rotina/terapia.mp3` |  |
| 🤖 | Almoçar! | `rotina/almoco.mp3` |  |
| 🤖 | Descansar! | `rotina/descansar.mp3` |  |
| 🤖 | Fazer a lição! | `rotina/licao.mp3` |  |
| 🤖 | Brincar! | `rotina/brincar.mp3` |  |
| 🤖 | Lanchar! | `rotina/lanche.mp3` |  |
| 🤖 | Jogar no tablet! | `rotina/tablet.mp3` |  |
| 🤖 | Tomar banho! | `rotina/banho.mp3` |  |
| 🤖 | Jantar! | `rotina/jantar.mp3` |  |
| 🤖 | Pôr o pijama! | `rotina/pijama.mp3` |  |
| 🤖 | Ouvir uma história! | `rotina/historia.mp3` |  |
| 🤖 | Dormir! | `rotina/dormir.mp3` |  |

## Coleção e calendário (5/5)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| 🤖 | Brinque para ganhar mais! | `colecao/brinque_para_ganhar.mp3` |  |
| 🤖 | Você brincou em | `colecao/voce_brincou_em.mp3` |  |
| 🤖 | dias! | `colecao/dias.mp3` |  |
| 🤖 | Você brincou 1 dia! | `colecao/um_dia.mp3` |  |
| 🤖 | Minhas estrelas! | `colecao/minhas_estrelas.mp3` |  |

## Números falados (contagem) (21/21)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| 🤖 | zero | `numeros/00.mp3` |  |
| 🤖 | um | `numeros/01.mp3` |  |
| 🤖 | dois | `numeros/02.mp3` |  |
| 🤖 | três | `numeros/03.mp3` |  |
| 🤖 | quatro | `numeros/04.mp3` |  |
| 🤖 | cinco | `numeros/05.mp3` |  |
| 🤖 | seis | `numeros/06.mp3` |  |
| 🤖 | sete | `numeros/07.mp3` |  |
| 🤖 | oito | `numeros/08.mp3` |  |
| 🤖 | nove | `numeros/09.mp3` |  |
| 🤖 | dez | `numeros/10.mp3` |  |
| 🤖 | onze | `numeros/11.mp3` |  |
| 🤖 | doze | `numeros/12.mp3` |  |
| 🤖 | treze | `numeros/13.mp3` |  |
| 🤖 | catorze | `numeros/14.mp3` |  |
| 🤖 | quinze | `numeros/15.mp3` |  |
| 🤖 | dezesseis | `numeros/16.mp3` |  |
| 🤖 | dezessete | `numeros/17.mp3` |  |
| 🤖 | dezoito | `numeros/18.mp3` |  |
| 🤖 | dezenove | `numeros/19.mp3` |  |
| 🤖 | vinte | `numeros/20.mp3` |  |

## Nomes dos lugares (7/7)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| 🤖 | Vamos falar, com o Biju! | `trilhas/falar.mp3` |  |
| 🤖 | Nomes das coisas, com o Leo! | `trilhas/nomes.mp3` |  |
| 🤖 | Primeiros passos, com a Tuca! | `trilhas/primeiros-passos.mp3` |  |
| 🤖 | Letras e palavras, com a Lila! | `trilhas/letras.mp3` |  |
| 🤖 | Números, com o Pingo! | `trilhas/numeros.mp3` |  |
| 🤖 | Meu dia a dia, com a Nina! | `trilhas/dia-a-dia.mp3` |  |
| 🤖 | Brincar e pensar! Vamos jogar e dançar! | `trilhas/brincar.mp3` |  |

## Nomes das fases (47/47)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| 🤖 | Boca esperta | `fases/falar_boca-esperta.mp3` |  |
| 🤖 | Soprar | `fases/falar_soprar.mp3` |  |
| 🤖 | Sons compridos | `fases/falar_sons-compridos.mp3` |  |
| 🤖 | Sílabas | `fases/falar_silabas.mp3` |  |
| 🤖 | Palavras | `fases/falar_palavras.mp3` |  |
| 🤖 | Frases | `fases/falar_frases.mp3` |  |
| 🤖 | Bichos | `fases/nomes_bichos.mp3` |  |
| 🤖 | Comidas | `fases/nomes_comidas.mp3` |  |
| 🤖 | Minha casa | `fases/nomes_casa.mp3` |  |
| 🤖 | Roupas | `fases/nomes_roupas.mp3` |  |
| 🤖 | Brincar e estudar | `fases/nomes_brincar.mp3` |  |
| 🤖 | Na rua | `fases/nomes_rua.mp3` |  |
| 🤖 | O que está fazendo? | `fases/nomes_acoes.mp3` |  |
| 🤖 | Toque mágico | `fases/primeiros-passos_toque-magico.mp3` |  |
| 🤖 | Cores | `fases/primeiros-passos_cores.mp3` |  |
| 🤖 | Formas | `fases/primeiros-passos_formas.mp3` |  |
| 🤖 | Igual e diferente | `fases/primeiros-passos_igual.mp3` |  |
| 🤖 | Grande e pequeno | `fases/primeiros-passos_tamanho.mp3` |  |
| 🤖 | Emoções | `fases/primeiros-passos_emocoes.mp3` |  |
| 🤖 | Vogais | `fases/letras_vogais.mp3` |  |
| 🤖 | Traçar vogais | `fases/letras_tracar-vogais.mp3` |  |
| 🤖 | Palavras de casa | `fases/letras_palavras-casa.mp3` |  |
| 🤖 | Bichos e coisas | `fases/letras_palavras-coisas.mp3` |  |
| 🤖 | Primeira letra | `fases/letras_primeira-letra.mp3` |  |
| 🤖 | Traçar letras | `fases/letras_tracar-letras.mp3` |  |
| 🤖 | Contar até 5 | `fases/numeros_contar-5.mp3` |  |
| 🤖 | Quantidade e número | `fases/numeros_quantidade.mp3` |  |
| 🤖 | Traçar números | `fases/numeros_tracar-numeros.mp3` |  |
| 🤖 | Contar até 10 | `fases/numeros_contar-10.mp3` |  |
| 🤖 | Mais e menos | `fases/numeros_mais-menos.mp3` |  |
| 🤖 | Juntar | `fases/numeros_somar.mp3` |  |
| 🤖 | Tirar | `fases/numeros_tirar.mp3` |  |
| 🤖 | Minha rotina | `fases/dia-a-dia_rotina.mp3` |  |
| 🤖 | Meu corpo | `fases/dia-a-dia_corpo.mp3` |  |
| 🤖 | Vista-se | `fases/dia-a-dia_vestir.mp3` |  |
| 🤖 | Cuidar de mim | `fases/dia-a-dia_higiene.mp3` |  |
| 🤖 | Comidas | `fases/dia-a-dia_alimentos.mp3` |  |
| 🤖 | Dia e noite | `fases/dia-a-dia_tempo.mp3` |  |
| 🤖 | Dinheiro | `fases/dia-a-dia_dinheiro.mp3` |  |
| 🤖 | No mercado | `fases/dia-a-dia_mercado.mp3` |  |
| 🤖 | Arrumar a casa | `fases/dia-a-dia_arrumar.mp3` |  |
| 🤖 | Quebra-cabeça | `fases/brincar_quebra-cabeca.mp3` |  |
| 🤖 | Esconde-esconde | `fases/brincar_esconde.mp3` |  |
| 🤖 | Pregadores | `fases/brincar_pregadores.mp3` |  |
| 🤖 | Livrinho | `fases/brincar_livrinho.mp3` |  |
| 🤖 | Música e dança | `fases/brincar_musica.mp3` |  |
| 🤖 | Jogo da memória | `fases/brincar_memoria.mp3` |  |

## Nomes das figurinhas (47/47)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| 🤖 | Beijinho | `figurinhas/fig-beijinho.mp3` |  |
| 🤖 | Bolo | `figurinhas/fig-bolo.mp3` |  |
| 🤖 | Foguetinho | `figurinhas/fig-foguetinho.mp3` |  |
| 🤖 | Sapinho | `figurinhas/fig-sapinho.mp3` |  |
| 🤖 | Papagaio | `figurinhas/fig-papagaio.mp3` |  |
| 🤖 | Megafone | `figurinhas/fig-megafone.mp3` |  |
| 🤖 | Cachorrinho | `figurinhas/fig-cachorro.mp3` |  |
| 🤖 | Banana | `figurinhas/fig-banana.mp3` |  |
| 🤖 | Casinha | `figurinhas/fig-casinha.mp3` |  |
| 🤖 | Tênis | `figurinhas/fig-tenis.mp3` |  |
| 🤖 | Ursinho | `figurinhas/fig-ursinho.mp3` |  |
| 🤖 | Ônibus | `figurinhas/fig-onibus.mp3` |  |
| 🤖 | Dança | `figurinhas/fig-danca.mp3` |  |
| 🤖 | Bolhas | `figurinhas/fig-bolhas.mp3` |  |
| 🤖 | Arco-íris | `figurinhas/fig-arco-iris.mp3` |  |
| 🤖 | Pipa | `figurinhas/fig-pipa.mp3` |  |
| 🤖 | Meias | `figurinhas/fig-meias.mp3` |  |
| 🤖 | Elefante | `figurinhas/fig-elefante.mp3` |  |
| 🤖 | Coração | `figurinhas/fig-coracao.mp3` |  |
| 🤖 | Abelha | `figurinhas/fig-abelha.mp3` |  |
| 🤖 | Lápis | `figurinhas/fig-lapis.mp3` |  |
| 🤖 | Casinha | `figurinhas/fig-casa.mp3` |  |
| 🤖 | Gatinho | `figurinhas/fig-gato.mp3` |  |
| 🤖 | Bola | `figurinhas/fig-bola.mp3` |  |
| 🤖 | Foguete | `figurinhas/fig-foguete.mp3` |  |
| 🤖 | Polvo | `figurinhas/fig-polvo.mp3` |  |
| 🤖 | Dado | `figurinhas/fig-dado.mp3` |  |
| 🤖 | Giz de cera | `figurinhas/fig-giz.mp3` |  |
| 🤖 | Peixinho | `figurinhas/fig-peixe.mp3` |  |
| 🤖 | Biscoito | `figurinhas/fig-biscoito.mp3` |  |
| 🤖 | Balão | `figurinhas/fig-balao.mp3` |  |
| 🤖 | Passarinho | `figurinhas/fig-passaro.mp3` |  |
| 🤖 | Sol | `figurinhas/fig-sol.mp3` |  |
| 🤖 | Mãozinha | `figurinhas/fig-mao.mp3` |  |
| 🤖 | Camiseta | `figurinhas/fig-camiseta.mp3` |  |
| 🤖 | Banho | `figurinhas/fig-banho.mp3` |  |
| 🤖 | Melancia | `figurinhas/fig-melancia.mp3` |  |
| 🤖 | Lua | `figurinhas/fig-lua.mp3` |  |
| 🤖 | Cofrinho | `figurinhas/fig-cofrinho.mp3` |  |
| 🤖 | Carrinho de compras | `figurinhas/fig-carrinho-compras.mp3` |  |
| 🤖 | Vassoura | `figurinhas/fig-vassoura.mp3` |  |
| 🤖 | Quebra-cabeça | `figurinhas/fig-quebra-cabeca.mp3` |  |
| 🤖 | Macaquinho | `figurinhas/fig-macaquinho.mp3` |  |
| 🤖 | Pregador | `figurinhas/fig-pregador.mp3` |  |
| 🤖 | Livros | `figurinhas/fig-livro.mp3` |  |
| 🤖 | Tambor | `figurinhas/fig-tambor.mp3` |  |
| 🤖 | Cartas | `figurinhas/fig-cartas.mp3` |  |

## Enunciados — falar (65/65)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| 🤖 | Mande um beijo! | `atividades/fa-boca-beijo.mp3` | fa-boca-beijo |
| 🤖 | Faça um sorriso bem grande! | `atividades/fa-boca-sorriso.mp3` | fa-boca-sorriso |
| 🤖 | Faça bico e sorriso! | `atividades/fa-boca-bico-sorriso.mp3` | fa-boca-bico-sorriso |
| 🤖 | Mostre a língua! | `atividades/fa-boca-lingua.mp3` | fa-boca-lingua |
| 🤖 | Língua para um lado e para o outro! | `atividades/fa-boca-lados.mp3` | fa-boca-lados |
| 🤖 | Encha as bochechas de ar! | `atividades/fa-boca-bochecha.mp3` | fa-boca-bochecha |
| 🤖 | Estale a língua: cloc, cloc! | `atividades/fa-boca-estalo.mp3` | fa-boca-estalo |
| 🤖 | Abra a boca bem grande! | `atividades/fa-boca-boca-aberta.mp3` | fa-boca-boca-aberta |
| 🤖 | Sopre a vela! | `atividades/fa-sopro-vela.mp3` | fa-sopro-vela |
| 🤖 | Sopre o barquinho! | `atividades/fa-sopro-barco.mp3` | fa-sopro-barco |
| 🤖 | Sopre as bolhas! | `atividades/fa-sopro-bolhas.mp3` | fa-sopro-bolhas |
| 🤖 | Sopre o catavento! | `atividades/fa-sopro-catavento.mp3` | fa-sopro-catavento |
| 🤖 | Sopre a pena para cima! | `atividades/fa-sopro-pena.mp3` | fa-sopro-pena |
| 🤖 | Abra a boca e faça: aaa! | `atividades/fa-som-a.mp3` | fa-som-a |
| 🤖 | Boca de roda: ooo! | `atividades/fa-som-o.mp3` | fa-som-o |
| 🤖 | Faça como o lobo: uuu! | `atividades/fa-som-u.mp3` | fa-som-u |
| 🤖 | Sorria e faça: iii! | `atividades/fa-som-i.mp3` | fa-som-i |
| 🤖 | Faça comigo: eee! | `atividades/fa-som-e.mp3` | fa-som-e |
| 🤖 | Que gostoso! Faça: mmm! | `atividades/fa-som-m.mp3` | fa-som-m |
| 🤖 | Faça como a abelha: zzz! | `atividades/fa-som-z.mp3` | fa-som-z |
| 🤖 | Faça como a cobra: sss! | `atividades/fa-som-s.mp3` | fa-som-s |
| 🤖 | Faça como o vento: fff! | `atividades/fa-som-f.mp3` | fa-som-f |
| 🤖 | Faça como o avião: vvv! | `atividades/fa-som-v.mp3` | fa-som-v |
| 🤖 | Peça silêncio: xxx! | `atividades/fa-som-x.mp3` | fa-som-x |
| 🤖 | Faça como a moto: rrr! | `atividades/fa-som-r.mp3` | fa-som-r |
| 🤖 | Pule com o sapo: pa, pa, pa! | `atividades/fa-silaba-pa.mp3` | fa-silaba-pa |
| 🤖 | Pule com o sapo: ba, ba, ba! | `atividades/fa-silaba-ba.mp3` | fa-silaba-ba |
| 🤖 | Pule com o sapo: ma, ma, ma! | `atividades/fa-silaba-ma.mp3` | fa-silaba-ma |
| 🤖 | Pule com o sapo: mu, mu, mu! | `atividades/fa-silaba-mu.mp3` | fa-silaba-mu |
| 🤖 | Pule com o sapo: piu, piu, piu! | `atividades/fa-silaba-piu.mp3` | fa-silaba-piu |
| 🤖 | Pule com o sapo: bo, bo, bo! | `atividades/fa-silaba-bo.mp3` | fa-silaba-bo |
| 🤖 | Pule com o sapo: to, to, to! | `atividades/fa-silaba-to.mp3` | fa-silaba-to |
| 🤖 | Pule com o sapo: da, da, da! | `atividades/fa-silaba-da.mp3` | fa-silaba-da |
| 🤖 | Pule com o sapo: na, na, na! | `atividades/fa-silaba-na.mp3` | fa-silaba-na |
| 🤖 | Pule com o sapo: ca, ca, ca! | `atividades/fa-silaba-ca.mp3` | fa-silaba-ca |
| 🤖 | Pule com o sapo: ga, ga, ga! | `atividades/fa-silaba-ga.mp3` | fa-silaba-ga |
| 🤖 | Pule com o sapo: fa, fa, fa! | `atividades/fa-silaba-fa.mp3` | fa-silaba-fa |
| 🤖 | Pule com o sapo: va, va, va! | `atividades/fa-silaba-va.mp3` | fa-silaba-va |
| 🤖 | Pule com o sapo: la, la, la! | `atividades/fa-silaba-la.mp3` | fa-silaba-la |
| 🤖 | Pule com o sapo: sa, sa, sa! | `atividades/fa-silaba-sa.mp3` | fa-silaba-sa |
| 🤖 | Fale comigo: oi! | `atividades/fa-palavra-oi.mp3` | fa-palavra-oi |
| 🤖 | Fale comigo: tchau! | `atividades/fa-palavra-tchau.mp3` | fa-palavra-tchau |
| 🤖 | Fale comigo: mais! | `atividades/fa-palavra-mais.mp3` | fa-palavra-mais |
| 🤖 | Fale comigo: quero! | `atividades/fa-palavra-quero.mp3` | fa-palavra-quero |
| 🤖 | Fale comigo: dá! | `atividades/fa-palavra-da.mp3` | fa-palavra-da |
| 🤖 | Fale comigo: acabou! | `atividades/fa-palavra-acabou.mp3` | fa-palavra-acabou |
| 🤖 | Fale comigo: sim! | `atividades/fa-palavra-sim.mp3` | fa-palavra-sim |
| 🤖 | Fale comigo: não! | `atividades/fa-palavra-nao.mp3` | fa-palavra-nao |
| 🤖 | Fale comigo: água! | `atividades/fa-palavra-agua.mp3` | fa-palavra-agua |
| 🤖 | Fale comigo: mamãe! | `atividades/fa-palavra-mamae.mp3` | fa-palavra-mamae |
| 🤖 | Fale comigo: papai! | `atividades/fa-palavra-papai.mp3` | fa-palavra-papai |
| 🤖 | Fale comigo: bola! | `atividades/fa-palavra-bola.mp3` | fa-palavra-bola |
| 🤖 | Fale comigo: pão! | `atividades/fa-palavra-pao.mp3` | fa-palavra-pao |
| 🤖 | Fale comigo: leite! | `atividades/fa-palavra-leite.mp3` | fa-palavra-leite |
| 🤖 | Fale comigo: vovó! | `atividades/fa-palavra-vovo.mp3` | fa-palavra-vovo |
| 🤖 | Fale comigo: Quero água! | `atividades/fa-frase-quero-agua.mp3` | fa-frase-quero-agua |
| 🤖 | Fale comigo: Mais bola! | `atividades/fa-frase-mais-bola.mp3` | fa-frase-mais-bola |
| 🤖 | Fale comigo: Oi, mamãe! | `atividades/fa-frase-oi-mamae.mp3` | fa-frase-oi-mamae |
| 🤖 | Fale comigo: Tchau, papai! | `atividades/fa-frase-tchau-papai.mp3` | fa-frase-tchau-papai |
| 🤖 | Fale comigo: Dá o carro! | `atividades/fa-frase-da-carro.mp3` | fa-frase-da-carro |
| 🤖 | Fale comigo: Acabou o leite! | `atividades/fa-frase-acabou-leite.mp3` | fa-frase-acabou-leite |
| 🤖 | Fale comigo: O gato dorme! | `atividades/fa-frase-gato-dorme.mp3` | fa-frase-gato-dorme |
| 🤖 | Fale comigo: Eu quero mais! | `atividades/fa-frase-eu-quero-mais.mp3` | fa-frase-eu-quero-mais |
| 🤖 | Fale comigo: Quero pão! | `atividades/fa-frase-quero-pao.mp3` | fa-frase-quero-pao |
| 🤖 | Fale comigo: Cadê a bola? | `atividades/fa-frase-cade-bola.mp3` | fa-frase-cade-bola |

## Comemorações — falar (40/40)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| 🤖 | Que boca esperta! | `atividades/fa-boca-beijo_comemora.mp3` | fa-boca-beijo |
| 🤖 | Que boca esperta! | `atividades/fa-boca-sorriso_comemora.mp3` | fa-boca-sorriso |
| 🤖 | Que boca esperta! | `atividades/fa-boca-bico-sorriso_comemora.mp3` | fa-boca-bico-sorriso |
| 🤖 | Que boca esperta! | `atividades/fa-boca-lingua_comemora.mp3` | fa-boca-lingua |
| 🤖 | Que boca esperta! | `atividades/fa-boca-lados_comemora.mp3` | fa-boca-lados |
| 🤖 | Que boca esperta! | `atividades/fa-boca-bochecha_comemora.mp3` | fa-boca-bochecha |
| 🤖 | Que boca esperta! | `atividades/fa-boca-estalo_comemora.mp3` | fa-boca-estalo |
| 🤖 | Que boca esperta! | `atividades/fa-boca-boca-aberta_comemora.mp3` | fa-boca-boca-aberta |
| 🤖 | Apagou! | `atividades/fa-sopro-vela_comemora.mp3` | fa-sopro-vela |
| 🤖 | O barco andou! | `atividades/fa-sopro-barco_comemora.mp3` | fa-sopro-barco |
| 🤖 | Quanta bolha! | `atividades/fa-sopro-bolhas_comemora.mp3` | fa-sopro-bolhas |
| 🤖 | Girou! | `atividades/fa-sopro-catavento_comemora.mp3` | fa-sopro-catavento |
| 🤖 | A pena voou! | `atividades/fa-sopro-pena_comemora.mp3` | fa-sopro-pena |
| 🤖 | Que som comprido! | `atividades/fa-som-a_comemora.mp3` | fa-som-a |
| 🤖 | Que som comprido! | `atividades/fa-som-o_comemora.mp3` | fa-som-o |
| 🤖 | Que som comprido! | `atividades/fa-som-u_comemora.mp3` | fa-som-u |
| 🤖 | Que som comprido! | `atividades/fa-som-i_comemora.mp3` | fa-som-i |
| 🤖 | Que som comprido! | `atividades/fa-som-e_comemora.mp3` | fa-som-e |
| 🤖 | Que som comprido! | `atividades/fa-som-m_comemora.mp3` | fa-som-m |
| 🤖 | Que som comprido! | `atividades/fa-som-z_comemora.mp3` | fa-som-z |
| 🤖 | Que som comprido! | `atividades/fa-som-s_comemora.mp3` | fa-som-s |
| 🤖 | Que som comprido! | `atividades/fa-som-f_comemora.mp3` | fa-som-f |
| 🤖 | Que som comprido! | `atividades/fa-som-v_comemora.mp3` | fa-som-v |
| 🤖 | Que som comprido! | `atividades/fa-som-x_comemora.mp3` | fa-som-x |
| 🤖 | Que som comprido! | `atividades/fa-som-r_comemora.mp3` | fa-som-r |
| 🤖 | O sapo pulou! | `atividades/fa-silaba-pa_comemora.mp3` | fa-silaba-pa |
| 🤖 | O sapo pulou! | `atividades/fa-silaba-ba_comemora.mp3` | fa-silaba-ba |
| 🤖 | O sapo pulou! | `atividades/fa-silaba-ma_comemora.mp3` | fa-silaba-ma |
| 🤖 | O sapo pulou! | `atividades/fa-silaba-mu_comemora.mp3` | fa-silaba-mu |
| 🤖 | O sapo pulou! | `atividades/fa-silaba-piu_comemora.mp3` | fa-silaba-piu |
| 🤖 | O sapo pulou! | `atividades/fa-silaba-bo_comemora.mp3` | fa-silaba-bo |
| 🤖 | O sapo pulou! | `atividades/fa-silaba-to_comemora.mp3` | fa-silaba-to |
| 🤖 | O sapo pulou! | `atividades/fa-silaba-da_comemora.mp3` | fa-silaba-da |
| 🤖 | O sapo pulou! | `atividades/fa-silaba-na_comemora.mp3` | fa-silaba-na |
| 🤖 | O sapo pulou! | `atividades/fa-silaba-ca_comemora.mp3` | fa-silaba-ca |
| 🤖 | O sapo pulou! | `atividades/fa-silaba-ga_comemora.mp3` | fa-silaba-ga |
| 🤖 | O sapo pulou! | `atividades/fa-silaba-fa_comemora.mp3` | fa-silaba-fa |
| 🤖 | O sapo pulou! | `atividades/fa-silaba-va_comemora.mp3` | fa-silaba-va |
| 🤖 | O sapo pulou! | `atividades/fa-silaba-la_comemora.mp3` | fa-silaba-la |
| 🤖 | O sapo pulou! | `atividades/fa-silaba-sa_comemora.mp3` | fa-silaba-sa |

## Palavras (vocabulário) (105/105)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| 🤖 | Oi! | `palavras/oi.mp3` |  |
| 🤖 | Tchau! | `palavras/tchau.mp3` |  |
| 🤖 | Mais! | `palavras/mais.mp3` |  |
| 🤖 | Quero! | `palavras/quero.mp3` |  |
| 🤖 | Dá! | `palavras/da.mp3` |  |
| 🤖 | Acabou! | `palavras/acabou.mp3` |  |
| 🤖 | Sim! | `palavras/sim.mp3` |  |
| 🤖 | Não! | `palavras/nao.mp3` |  |
| 🤖 | Água! | `palavras/agua.mp3` |  |
| 🤖 | Mamãe! | `palavras/mamae.mp3` |  |
| 🤖 | Papai! | `palavras/papai.mp3` |  |
| 🤖 | Bola! | `palavras/bola.mp3` |  |
| 🤖 | Pão! | `palavras/pao.mp3` |  |
| 🤖 | Leite! | `palavras/leite.mp3` |  |
| 🤖 | Vovó! | `palavras/vovo.mp3` |  |
| 🤖 | Cachorro! | `palavras/cachorro.mp3` |  |
| 🤖 | Passarinho! | `palavras/passarinho.mp3` |  |
| 🤖 | Vaca! | `palavras/vaca.mp3` |  |
| 🤖 | Cavalo! | `palavras/cavalo.mp3` |  |
| 🤖 | Porco! | `palavras/porco.mp3` |  |
| 🤖 | Galinha! | `palavras/galinha.mp3` |  |
| 🤖 | Pato! | `palavras/pato.mp3` |  |
| 🤖 | Macaco! | `palavras/macaco.mp3` |  |
| 🤖 | Sapo! | `palavras/sapo.mp3` |  |
| 🤖 | Coelho! | `palavras/coelho.mp3` |  |
| 🤖 | Banana! | `palavras/banana.mp3` |  |
| 🤖 | Maçã! | `palavras/maca.mp3` |  |
| 🤖 | Uva! | `palavras/uva.mp3` |  |
| 🤖 | Melancia! | `palavras/melancia.mp3` |  |
| 🤖 | Ovo! | `palavras/ovo.mp3` |  |
| 🤖 | Bolo! | `palavras/bolo.mp3` |  |
| 🤖 | Biscoito! | `palavras/biscoito.mp3` |  |
| 🤖 | Queijo! | `palavras/queijo.mp3` |  |
| 🤖 | Cenoura! | `palavras/cenoura.mp3` |  |
| 🤖 | Milho! | `palavras/milho.mp3` |  |
| 🤖 | Meia! | `palavras/meia.mp3` |  |
| 🤖 | Boné! | `palavras/bone.mp3` |  |
| 🤖 | Cama! | `palavras/cama.mp3` |  |
| 🤖 | Cadeira! | `palavras/cadeira.mp3` |  |
| 🤖 | Sofá! | `palavras/sofa.mp3` |  |
| 🤖 | Porta! | `palavras/porta.mp3` |  |
| 🤖 | Televisão! | `palavras/televisao.mp3` |  |
| 🤖 | Chuveiro! | `palavras/chuveiro.mp3` |  |
| 🤖 | Privada! | `palavras/privada.mp3` |  |
| 🤖 | Escova! | `palavras/escova.mp3` |  |
| 🤖 | Sabonete! | `palavras/sabonete.mp3` |  |
| 🤖 | Copo! | `palavras/copo.mp3` |  |
| 🤖 | Colher! | `palavras/colher.mp3` |  |
| 🤖 | Chave! | `palavras/chave.mp3` |  |
| 🤖 | Relógio! | `palavras/relogio.mp3` |  |
| 🤖 | Ônibus! | `palavras/onibus.mp3` |  |
| 🤖 | Camiseta! | `palavras/camiseta.mp3` |  |
| 🤖 | Calça! | `palavras/calca.mp3` |  |
| 🤖 | Vestido! | `palavras/vestido.mp3` |  |
| 🤖 | Tênis! | `palavras/tenis.mp3` |  |
| 🤖 | Casaco! | `palavras/casaco.mp3` |  |
| 🤖 | Chinelo! | `palavras/chinelo.mp3` |  |
| 🤖 | Óculos! | `palavras/oculos.mp3` |  |
| 🤖 | Luva! | `palavras/luva.mp3` |  |
| 🤖 | Shorts! | `palavras/shorts.mp3` |  |
| 🤖 | Ursinho! | `palavras/ursinho.mp3` |  |
| 🤖 | Pipa! | `palavras/pipa.mp3` |  |
| 🤖 | Tambor! | `palavras/tambor.mp3` |  |
| 🤖 | Quebra-cabeça! | `palavras/quebra_cabeca.mp3` |  |
| 🤖 | Livro! | `palavras/livro.mp3` |  |
| 🤖 | Lápis! | `palavras/lapis.mp3` |  |
| 🤖 | Mochila! | `palavras/mochila.mp3` |  |
| 🤖 | Tesoura! | `palavras/tesoura.mp3` |  |
| 🤖 | Giz! | `palavras/giz.mp3` |  |
| 🤖 | Tinta! | `palavras/tinta.mp3` |  |
| 🤖 | Bicicleta! | `palavras/bicicleta.mp3` |  |
| 🤖 | Moto! | `palavras/moto.mp3` |  |
| 🤖 | Caminhão! | `palavras/caminhao.mp3` |  |
| 🤖 | Avião! | `palavras/aviao.mp3` |  |
| 🤖 | Barco! | `palavras/barco.mp3` |  |
| 🤖 | Trem! | `palavras/trem.mp3` |  |
| 🤖 | Ambulância! | `palavras/ambulancia.mp3` |  |
| 🤖 | Árvore! | `palavras/arvore.mp3` |  |
| 🤖 | Correndo! | `palavras/correndo.mp3` |  |
| 🤖 | Dormindo! | `palavras/dormindo.mp3` |  |
| 🤖 | Nadando! | `palavras/nadando.mp3` |  |
| 🤖 | Dançando! | `palavras/dancando.mp3` |  |
| 🤖 | Pedalando! | `palavras/pedalando.mp3` |  |
| 🤖 | Comendo! | `palavras/comendo.mp3` |  |
| 🤖 | Chorando! | `palavras/chorando.mp3` |  |
| 🤖 | Rindo! | `palavras/rindo.mp3` |  |
| 🤖 | Tomando banho! | `palavras/tomando_banho.mp3` |  |
| 🤖 | Bermuda! | `palavras/bermuda.mp3` |  |
| 🤖 | Sapato! | `palavras/sapato.mp3` |  |
| 🤖 | Carrinho! | `palavras/carrinho.mp3` |  |
| 🤖 | Prato! | `palavras/prato.mp3` |  |
| 🤖 | Xícara! | `palavras/xicara.mp3` |  |
| 🤖 | Papel! | `palavras/papel.mp3` |  |
| 🤖 | Elefante! | `palavras/elefante.mp3` |  |
| 🤖 | Girafa! | `palavras/girafa.mp3` |  |
| 🤖 | Foguete! | `palavras/foguete.mp3` |  |
| 🤖 | Tartaruga! | `palavras/tartaruga.mp3` |  |
| 🤖 | Tudo preso! | `atividades/pregador_tudo_preso.mp3` |  |
| 🤖 | Que dança linda! | `atividades/danca_linda.mp3` |  |
| 🤖 | Círculo! | `palavras/circulo.mp3` |  |
| 🤖 | Feliz! | `palavras/feliz.mp3` |  |
| 🤖 | Triste! | `palavras/triste.mp3` |  |
| 🤖 | Bravo! | `palavras/bravo.mp3` |  |
| 🤖 | Surpreso! | `palavras/surpreso.mp3` |  |
| 🤖 | Morango! | `palavras/morango.mp3` |  |

## Enunciados — nomes (399/399)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| 🤖 | Ache o cachorro igual. | `atividades/no-bichos-cachorro-igual.mp3` | no-bichos-cachorro-igual |
| 🤖 | Cadê o cachorro? | `atividades/no-bichos-cachorro-cade.mp3` | no-bichos-cachorro-cade |
| 🤖 | Fale comigo: cachorro! | `atividades/no-bichos-cachorro-fale.mp3` | no-bichos-cachorro-fale |
| 🤖 | Ache a palavra cachorro. | `atividades/no-bichos-cachorro-palavra.mp3` | no-bichos-cachorro-palavra |
| 🤖 | Ache o gato igual. | `atividades/no-bichos-gato-igual.mp3` | no-bichos-gato-igual |
| 🤖 | Toque no gato. | `atividades/no-bichos-gato-cade.mp3` | no-bichos-gato-cade |
| 🤖 | Fale comigo: gato! | `atividades/no-bichos-gato-fale.mp3` | no-bichos-gato-fale |
| 🤖 | Ache a palavra gato. | `atividades/no-bichos-gato-palavra.mp3` | no-bichos-gato-palavra |
| 🤖 | Ache o peixe igual. | `atividades/no-bichos-peixe-igual.mp3` | no-bichos-peixe-igual |
| 🤖 | Cadê o peixe? | `atividades/no-bichos-peixe-cade.mp3` | no-bichos-peixe-cade |
| 🤖 | Fale comigo: peixe! | `atividades/no-bichos-peixe-fale.mp3` | no-bichos-peixe-fale |
| 🤖 | Ache a palavra peixe. | `atividades/no-bichos-peixe-palavra.mp3` | no-bichos-peixe-palavra |
| 🤖 | Ache o passarinho igual. | `atividades/no-bichos-passarinho-igual.mp3` | no-bichos-passarinho-igual |
| 🤖 | Toque no passarinho. | `atividades/no-bichos-passarinho-cade.mp3` | no-bichos-passarinho-cade |
| 🤖 | Fale comigo: passarinho! | `atividades/no-bichos-passarinho-fale.mp3` | no-bichos-passarinho-fale |
| 🤖 | Ache a palavra passarinho. | `atividades/no-bichos-passarinho-palavra.mp3` | no-bichos-passarinho-palavra |
| 🤖 | Ache a vaca igual. | `atividades/no-bichos-vaca-igual.mp3` | no-bichos-vaca-igual |
| 🤖 | Cadê a vaca? | `atividades/no-bichos-vaca-cade.mp3` | no-bichos-vaca-cade |
| 🤖 | Fale comigo: vaca! | `atividades/no-bichos-vaca-fale.mp3` | no-bichos-vaca-fale |
| 🤖 | Ache a palavra vaca. | `atividades/no-bichos-vaca-palavra.mp3` | no-bichos-vaca-palavra |
| 🤖 | Ache o cavalo igual. | `atividades/no-bichos-cavalo-igual.mp3` | no-bichos-cavalo-igual |
| 🤖 | Toque no cavalo. | `atividades/no-bichos-cavalo-cade.mp3` | no-bichos-cavalo-cade |
| 🤖 | Fale comigo: cavalo! | `atividades/no-bichos-cavalo-fale.mp3` | no-bichos-cavalo-fale |
| 🤖 | Ache a palavra cavalo. | `atividades/no-bichos-cavalo-palavra.mp3` | no-bichos-cavalo-palavra |
| 🤖 | Ache o porco igual. | `atividades/no-bichos-porco-igual.mp3` | no-bichos-porco-igual |
| 🤖 | Cadê o porco? | `atividades/no-bichos-porco-cade.mp3` | no-bichos-porco-cade |
| 🤖 | Fale comigo: porco! | `atividades/no-bichos-porco-fale.mp3` | no-bichos-porco-fale |
| 🤖 | Ache a palavra porco. | `atividades/no-bichos-porco-palavra.mp3` | no-bichos-porco-palavra |
| 🤖 | Ache a galinha igual. | `atividades/no-bichos-galinha-igual.mp3` | no-bichos-galinha-igual |
| 🤖 | Toque na galinha. | `atividades/no-bichos-galinha-cade.mp3` | no-bichos-galinha-cade |
| 🤖 | Fale comigo: galinha! | `atividades/no-bichos-galinha-fale.mp3` | no-bichos-galinha-fale |
| 🤖 | Ache a palavra galinha. | `atividades/no-bichos-galinha-palavra.mp3` | no-bichos-galinha-palavra |
| 🤖 | Ache o pato igual. | `atividades/no-bichos-pato-igual.mp3` | no-bichos-pato-igual |
| 🤖 | Cadê o pato? | `atividades/no-bichos-pato-cade.mp3` | no-bichos-pato-cade |
| 🤖 | Fale comigo: pato! | `atividades/no-bichos-pato-fale.mp3` | no-bichos-pato-fale |
| 🤖 | Ache a palavra pato. | `atividades/no-bichos-pato-palavra.mp3` | no-bichos-pato-palavra |
| 🤖 | Ache o macaco igual. | `atividades/no-bichos-macaco-igual.mp3` | no-bichos-macaco-igual |
| 🤖 | Toque no macaco. | `atividades/no-bichos-macaco-cade.mp3` | no-bichos-macaco-cade |
| 🤖 | Fale comigo: macaco! | `atividades/no-bichos-macaco-fale.mp3` | no-bichos-macaco-fale |
| 🤖 | Ache a palavra macaco. | `atividades/no-bichos-macaco-palavra.mp3` | no-bichos-macaco-palavra |
| 🤖 | Ache o sapo igual. | `atividades/no-bichos-sapo-igual.mp3` | no-bichos-sapo-igual |
| 🤖 | Cadê o sapo? | `atividades/no-bichos-sapo-cade.mp3` | no-bichos-sapo-cade |
| 🤖 | Fale comigo: sapo! | `atividades/no-bichos-sapo-fale.mp3` | no-bichos-sapo-fale |
| 🤖 | Ache a palavra sapo. | `atividades/no-bichos-sapo-palavra.mp3` | no-bichos-sapo-palavra |
| 🤖 | Ache o coelho igual. | `atividades/no-bichos-coelho-igual.mp3` | no-bichos-coelho-igual |
| 🤖 | Toque no coelho. | `atividades/no-bichos-coelho-cade.mp3` | no-bichos-coelho-cade |
| 🤖 | Fale comigo: coelho! | `atividades/no-bichos-coelho-fale.mp3` | no-bichos-coelho-fale |
| 🤖 | Ache a palavra coelho. | `atividades/no-bichos-coelho-palavra.mp3` | no-bichos-coelho-palavra |
| 🤖 | Quem faz au-au? | `atividades/no-bichos-pergunta-1.mp3` | no-bichos-pergunta-1 |
| 🤖 | Quem faz miau? | `atividades/no-bichos-pergunta-2.mp3` | no-bichos-pergunta-2 |
| 🤖 | Quem faz muuu? | `atividades/no-bichos-pergunta-3.mp3` | no-bichos-pergunta-3 |
| 🤖 | Quem faz quá-quá? | `atividades/no-bichos-pergunta-4.mp3` | no-bichos-pergunta-4 |
| 🤖 | Quem faz piu-piu? | `atividades/no-bichos-pergunta-5.mp3` | no-bichos-pergunta-5 |
| 🤖 | Quem mora na água? | `atividades/no-bichos-pergunta-6.mp3` | no-bichos-pergunta-6 |
| 🤖 | Quem bota ovo? | `atividades/no-bichos-pergunta-7.mp3` | no-bichos-pergunta-7 |
| 🤖 | Quem come cenoura? | `atividades/no-bichos-pergunta-8.mp3` | no-bichos-pergunta-8 |
| 🤖 | Qual é um bicho? | `atividades/no-bichos-grupo-1.mp3` | no-bichos-grupo-1 |
| 🤖 | Qual é um bicho? | `atividades/no-bichos-grupo-2.mp3` | no-bichos-grupo-2 |
| 🤖 | Bicho ou comida? | `atividades/no-bichos-separar.mp3` | no-bichos-separar |
| 🤖 | Ache os pares! | `atividades/no-bichos-memoria.mp3` | no-bichos-memoria |
| 🤖 | Ache a maçã igual. | `atividades/no-comidas-maca-igual.mp3` | no-comidas-maca-igual |
| 🤖 | Cadê a maçã? | `atividades/no-comidas-maca-cade.mp3` | no-comidas-maca-cade |
| 🤖 | Fale comigo: maçã! | `atividades/no-comidas-maca-fale.mp3` | no-comidas-maca-fale |
| 🤖 | Ache a palavra maçã. | `atividades/no-comidas-maca-palavra.mp3` | no-comidas-maca-palavra |
| 🤖 | Ache a banana igual. | `atividades/no-comidas-banana-igual.mp3` | no-comidas-banana-igual |
| 🤖 | Toque na banana. | `atividades/no-comidas-banana-cade.mp3` | no-comidas-banana-cade |
| 🤖 | Fale comigo: banana! | `atividades/no-comidas-banana-fale.mp3` | no-comidas-banana-fale |
| 🤖 | Ache a palavra banana. | `atividades/no-comidas-banana-palavra.mp3` | no-comidas-banana-palavra |
| 🤖 | Ache a uva igual. | `atividades/no-comidas-uva-igual.mp3` | no-comidas-uva-igual |
| 🤖 | Cadê a uva? | `atividades/no-comidas-uva-cade.mp3` | no-comidas-uva-cade |
| 🤖 | Fale comigo: uva! | `atividades/no-comidas-uva-fale.mp3` | no-comidas-uva-fale |
| 🤖 | Ache a palavra uva. | `atividades/no-comidas-uva-palavra.mp3` | no-comidas-uva-palavra |
| 🤖 | Ache a laranja igual. | `atividades/no-comidas-laranja-igual.mp3` | no-comidas-laranja-igual |
| 🤖 | Toque na laranja. | `atividades/no-comidas-laranja-cade.mp3` | no-comidas-laranja-cade |
| 🤖 | Fale comigo: laranja! | `atividades/no-comidas-laranja-fale.mp3` | no-comidas-laranja-fale |
| 🤖 | Ache a palavra laranja. | `atividades/no-comidas-laranja-palavra.mp3` | no-comidas-laranja-palavra |
| 🤖 | Ache a melancia igual. | `atividades/no-comidas-melancia-igual.mp3` | no-comidas-melancia-igual |
| 🤖 | Cadê a melancia? | `atividades/no-comidas-melancia-cade.mp3` | no-comidas-melancia-cade |
| 🤖 | Fale comigo: melancia! | `atividades/no-comidas-melancia-fale.mp3` | no-comidas-melancia-fale |
| 🤖 | Ache a palavra melancia. | `atividades/no-comidas-melancia-palavra.mp3` | no-comidas-melancia-palavra |
| 🤖 | Ache o pão igual. | `atividades/no-comidas-pao-igual.mp3` | no-comidas-pao-igual |
| 🤖 | Toque no pão. | `atividades/no-comidas-pao-cade.mp3` | no-comidas-pao-cade |
| 🤖 | Fale comigo: pão! | `atividades/no-comidas-pao-fale.mp3` | no-comidas-pao-fale |
| 🤖 | Ache a palavra pão. | `atividades/no-comidas-pao-palavra.mp3` | no-comidas-pao-palavra |
| 🤖 | Ache o leite igual. | `atividades/no-comidas-leite-igual.mp3` | no-comidas-leite-igual |
| 🤖 | Cadê o leite? | `atividades/no-comidas-leite-cade.mp3` | no-comidas-leite-cade |
| 🤖 | Fale comigo: leite! | `atividades/no-comidas-leite-fale.mp3` | no-comidas-leite-fale |
| 🤖 | Ache a palavra leite. | `atividades/no-comidas-leite-palavra.mp3` | no-comidas-leite-palavra |
| 🤖 | Ache o ovo igual. | `atividades/no-comidas-ovo-igual.mp3` | no-comidas-ovo-igual |
| 🤖 | Toque no ovo. | `atividades/no-comidas-ovo-cade.mp3` | no-comidas-ovo-cade |
| 🤖 | Fale comigo: ovo! | `atividades/no-comidas-ovo-fale.mp3` | no-comidas-ovo-fale |
| 🤖 | Ache a palavra ovo. | `atividades/no-comidas-ovo-palavra.mp3` | no-comidas-ovo-palavra |
| 🤖 | Ache o bolo igual. | `atividades/no-comidas-bolo-igual.mp3` | no-comidas-bolo-igual |
| 🤖 | Cadê o bolo? | `atividades/no-comidas-bolo-cade.mp3` | no-comidas-bolo-cade |
| 🤖 | Fale comigo: bolo! | `atividades/no-comidas-bolo-fale.mp3` | no-comidas-bolo-fale |
| 🤖 | Ache a palavra bolo. | `atividades/no-comidas-bolo-palavra.mp3` | no-comidas-bolo-palavra |
| 🤖 | Ache o biscoito igual. | `atividades/no-comidas-biscoito-igual.mp3` | no-comidas-biscoito-igual |
| 🤖 | Toque no biscoito. | `atividades/no-comidas-biscoito-cade.mp3` | no-comidas-biscoito-cade |
| 🤖 | Fale comigo: biscoito! | `atividades/no-comidas-biscoito-fale.mp3` | no-comidas-biscoito-fale |
| 🤖 | Ache a palavra biscoito. | `atividades/no-comidas-biscoito-palavra.mp3` | no-comidas-biscoito-palavra |
| 🤖 | Ache o queijo igual. | `atividades/no-comidas-queijo-igual.mp3` | no-comidas-queijo-igual |
| 🤖 | Cadê o queijo? | `atividades/no-comidas-queijo-cade.mp3` | no-comidas-queijo-cade |
| 🤖 | Fale comigo: queijo! | `atividades/no-comidas-queijo-fale.mp3` | no-comidas-queijo-fale |
| 🤖 | Ache a palavra queijo. | `atividades/no-comidas-queijo-palavra.mp3` | no-comidas-queijo-palavra |
| 🤖 | Ache a cenoura igual. | `atividades/no-comidas-cenoura-igual.mp3` | no-comidas-cenoura-igual |
| 🤖 | Toque na cenoura. | `atividades/no-comidas-cenoura-cade.mp3` | no-comidas-cenoura-cade |
| 🤖 | Fale comigo: cenoura! | `atividades/no-comidas-cenoura-fale.mp3` | no-comidas-cenoura-fale |
| 🤖 | Ache a palavra cenoura. | `atividades/no-comidas-cenoura-palavra.mp3` | no-comidas-cenoura-palavra |
| 🤖 | Ache o milho igual. | `atividades/no-comidas-milho-igual.mp3` | no-comidas-milho-igual |
| 🤖 | Cadê o milho? | `atividades/no-comidas-milho-cade.mp3` | no-comidas-milho-cade |
| 🤖 | Fale comigo: milho! | `atividades/no-comidas-milho-fale.mp3` | no-comidas-milho-fale |
| 🤖 | Ache a palavra milho. | `atividades/no-comidas-milho-palavra.mp3` | no-comidas-milho-palavra |
| 🤖 | O que a gente bebe? | `atividades/no-comidas-pergunta-1.mp3` | no-comidas-pergunta-1 |
| 🤖 | Qual fruta é amarela? | `atividades/no-comidas-pergunta-2.mp3` | no-comidas-pergunta-2 |
| 🤖 | Qual fruta é vermelha? | `atividades/no-comidas-pergunta-3.mp3` | no-comidas-pergunta-3 |
| 🤖 | O que a galinha bota? | `atividades/no-comidas-pergunta-4.mp3` | no-comidas-pergunta-4 |
| 🤖 | O que tem na festa? | `atividades/no-comidas-pergunta-5.mp3` | no-comidas-pergunta-5 |
| 🤖 | O que o coelho come? | `atividades/no-comidas-pergunta-6.mp3` | no-comidas-pergunta-6 |
| 🤖 | O que o rato come? | `atividades/no-comidas-pergunta-7.mp3` | no-comidas-pergunta-7 |
| 🤖 | Qual é de comer? | `atividades/no-comidas-grupo-1.mp3` | no-comidas-grupo-1 |
| 🤖 | Qual é de comer? | `atividades/no-comidas-grupo-2.mp3` | no-comidas-grupo-2 |
| 🤖 | Comer ou vestir? | `atividades/no-comidas-separar.mp3` | no-comidas-separar |
| 🤖 | Ache os pares! | `atividades/no-comidas-memoria.mp3` | no-comidas-memoria |
| 🤖 | Ache a cama igual. | `atividades/no-casa-cama-igual.mp3` | no-casa-cama-igual |
| 🤖 | Cadê a cama? | `atividades/no-casa-cama-cade.mp3` | no-casa-cama-cade |
| 🤖 | Fale comigo: cama! | `atividades/no-casa-cama-fale.mp3` | no-casa-cama-fale |
| 🤖 | Ache a palavra cama. | `atividades/no-casa-cama-palavra.mp3` | no-casa-cama-palavra |
| 🤖 | Ache a cadeira igual. | `atividades/no-casa-cadeira-igual.mp3` | no-casa-cadeira-igual |
| 🤖 | Toque na cadeira. | `atividades/no-casa-cadeira-cade.mp3` | no-casa-cadeira-cade |
| 🤖 | Fale comigo: cadeira! | `atividades/no-casa-cadeira-fale.mp3` | no-casa-cadeira-fale |
| 🤖 | Ache a palavra cadeira. | `atividades/no-casa-cadeira-palavra.mp3` | no-casa-cadeira-palavra |
| 🤖 | Ache o sofá igual. | `atividades/no-casa-sofa-igual.mp3` | no-casa-sofa-igual |
| 🤖 | Cadê o sofá? | `atividades/no-casa-sofa-cade.mp3` | no-casa-sofa-cade |
| 🤖 | Fale comigo: sofá! | `atividades/no-casa-sofa-fale.mp3` | no-casa-sofa-fale |
| 🤖 | Ache a palavra sofá. | `atividades/no-casa-sofa-palavra.mp3` | no-casa-sofa-palavra |
| 🤖 | Ache a porta igual. | `atividades/no-casa-porta-igual.mp3` | no-casa-porta-igual |
| 🤖 | Toque na porta. | `atividades/no-casa-porta-cade.mp3` | no-casa-porta-cade |
| 🤖 | Fale comigo: porta! | `atividades/no-casa-porta-fale.mp3` | no-casa-porta-fale |
| 🤖 | Ache a palavra porta. | `atividades/no-casa-porta-palavra.mp3` | no-casa-porta-palavra |
| 🤖 | Ache a televisão igual. | `atividades/no-casa-televisao-igual.mp3` | no-casa-televisao-igual |
| 🤖 | Cadê a televisão? | `atividades/no-casa-televisao-cade.mp3` | no-casa-televisao-cade |
| 🤖 | Fale comigo: televisão! | `atividades/no-casa-televisao-fale.mp3` | no-casa-televisao-fale |
| 🤖 | Ache a palavra televisão. | `atividades/no-casa-televisao-palavra.mp3` | no-casa-televisao-palavra |
| 🤖 | Ache o chuveiro igual. | `atividades/no-casa-chuveiro-igual.mp3` | no-casa-chuveiro-igual |
| 🤖 | Toque no chuveiro. | `atividades/no-casa-chuveiro-cade.mp3` | no-casa-chuveiro-cade |
| 🤖 | Fale comigo: chuveiro! | `atividades/no-casa-chuveiro-fale.mp3` | no-casa-chuveiro-fale |
| 🤖 | Ache a palavra chuveiro. | `atividades/no-casa-chuveiro-palavra.mp3` | no-casa-chuveiro-palavra |
| 🤖 | Ache a privada igual. | `atividades/no-casa-privada-igual.mp3` | no-casa-privada-igual |
| 🤖 | Cadê a privada? | `atividades/no-casa-privada-cade.mp3` | no-casa-privada-cade |
| 🤖 | Fale comigo: privada! | `atividades/no-casa-privada-fale.mp3` | no-casa-privada-fale |
| 🤖 | Ache a palavra privada. | `atividades/no-casa-privada-palavra.mp3` | no-casa-privada-palavra |
| 🤖 | Ache a escova igual. | `atividades/no-casa-escova-igual.mp3` | no-casa-escova-igual |
| 🤖 | Toque na escova. | `atividades/no-casa-escova-cade.mp3` | no-casa-escova-cade |
| 🤖 | Fale comigo: escova! | `atividades/no-casa-escova-fale.mp3` | no-casa-escova-fale |
| 🤖 | Ache a palavra escova. | `atividades/no-casa-escova-palavra.mp3` | no-casa-escova-palavra |
| 🤖 | Ache o sabonete igual. | `atividades/no-casa-sabonete-igual.mp3` | no-casa-sabonete-igual |
| 🤖 | Cadê o sabonete? | `atividades/no-casa-sabonete-cade.mp3` | no-casa-sabonete-cade |
| 🤖 | Fale comigo: sabonete! | `atividades/no-casa-sabonete-fale.mp3` | no-casa-sabonete-fale |
| 🤖 | Ache a palavra sabonete. | `atividades/no-casa-sabonete-palavra.mp3` | no-casa-sabonete-palavra |
| 🤖 | Ache o copo igual. | `atividades/no-casa-copo-igual.mp3` | no-casa-copo-igual |
| 🤖 | Toque no copo. | `atividades/no-casa-copo-cade.mp3` | no-casa-copo-cade |
| 🤖 | Fale comigo: copo! | `atividades/no-casa-copo-fale.mp3` | no-casa-copo-fale |
| 🤖 | Ache a palavra copo. | `atividades/no-casa-copo-palavra.mp3` | no-casa-copo-palavra |
| 🤖 | Ache a colher igual. | `atividades/no-casa-colher-igual.mp3` | no-casa-colher-igual |
| 🤖 | Cadê a colher? | `atividades/no-casa-colher-cade.mp3` | no-casa-colher-cade |
| 🤖 | Fale comigo: colher! | `atividades/no-casa-colher-fale.mp3` | no-casa-colher-fale |
| 🤖 | Ache a palavra colher. | `atividades/no-casa-colher-palavra.mp3` | no-casa-colher-palavra |
| 🤖 | Ache a chave igual. | `atividades/no-casa-chave-igual.mp3` | no-casa-chave-igual |
| 🤖 | Toque na chave. | `atividades/no-casa-chave-cade.mp3` | no-casa-chave-cade |
| 🤖 | Fale comigo: chave! | `atividades/no-casa-chave-fale.mp3` | no-casa-chave-fale |
| 🤖 | Ache a palavra chave. | `atividades/no-casa-chave-palavra.mp3` | no-casa-chave-palavra |
| 🤖 | Ache o relógio igual. | `atividades/no-casa-relogio-igual.mp3` | no-casa-relogio-igual |
| 🤖 | Cadê o relógio? | `atividades/no-casa-relogio-cade.mp3` | no-casa-relogio-cade |
| 🤖 | Fale comigo: relógio! | `atividades/no-casa-relogio-fale.mp3` | no-casa-relogio-fale |
| 🤖 | Ache a palavra relógio. | `atividades/no-casa-relogio-palavra.mp3` | no-casa-relogio-palavra |
| 🤖 | Onde a gente dorme? | `atividades/no-casa-pergunta-1.mp3` | no-casa-pergunta-1 |
| 🤖 | Onde a gente senta? | `atividades/no-casa-pergunta-2.mp3` | no-casa-pergunta-2 |
| 🤖 | Onde a gente toma banho? | `atividades/no-casa-pergunta-3.mp3` | no-casa-pergunta-3 |
| 🤖 | O que abre a porta? | `atividades/no-casa-pergunta-4.mp3` | no-casa-pergunta-4 |
| 🤖 | Com o que escova os dentes? | `atividades/no-casa-pergunta-5.mp3` | no-casa-pergunta-5 |
| 🤖 | Com o que lava as mãos? | `atividades/no-casa-pergunta-6.mp3` | no-casa-pergunta-6 |
| 🤖 | Com o que a gente toma sopa? | `atividades/no-casa-pergunta-7.mp3` | no-casa-pergunta-7 |
| 🤖 | Qual fica dentro de casa? | `atividades/no-casa-grupo-1.mp3` | no-casa-grupo-1 |
| 🤖 | Qual fica dentro de casa? | `atividades/no-casa-grupo-2.mp3` | no-casa-grupo-2 |
| 🤖 | Em casa ou na rua? | `atividades/no-casa-separar.mp3` | no-casa-separar |
| 🤖 | Ache os pares! | `atividades/no-casa-memoria.mp3` | no-casa-memoria |
| 🤖 | Ache a camiseta igual. | `atividades/no-roupas-camiseta-igual.mp3` | no-roupas-camiseta-igual |
| 🤖 | Cadê a camiseta? | `atividades/no-roupas-camiseta-cade.mp3` | no-roupas-camiseta-cade |
| 🤖 | Fale comigo: camiseta! | `atividades/no-roupas-camiseta-fale.mp3` | no-roupas-camiseta-fale |
| 🤖 | Ache a palavra camiseta. | `atividades/no-roupas-camiseta-palavra.mp3` | no-roupas-camiseta-palavra |
| 🤖 | Ache a calça igual. | `atividades/no-roupas-calca-igual.mp3` | no-roupas-calca-igual |
| 🤖 | Toque na calça. | `atividades/no-roupas-calca-cade.mp3` | no-roupas-calca-cade |
| 🤖 | Fale comigo: calça! | `atividades/no-roupas-calca-fale.mp3` | no-roupas-calca-fale |
| 🤖 | Ache a palavra calça. | `atividades/no-roupas-calca-palavra.mp3` | no-roupas-calca-palavra |
| 🤖 | Ache o vestido igual. | `atividades/no-roupas-vestido-igual.mp3` | no-roupas-vestido-igual |
| 🤖 | Cadê o vestido? | `atividades/no-roupas-vestido-cade.mp3` | no-roupas-vestido-cade |
| 🤖 | Fale comigo: vestido! | `atividades/no-roupas-vestido-fale.mp3` | no-roupas-vestido-fale |
| 🤖 | Ache a palavra vestido. | `atividades/no-roupas-vestido-palavra.mp3` | no-roupas-vestido-palavra |
| 🤖 | Ache o tênis igual. | `atividades/no-roupas-tenis-igual.mp3` | no-roupas-tenis-igual |
| 🤖 | Toque no tênis. | `atividades/no-roupas-tenis-cade.mp3` | no-roupas-tenis-cade |
| 🤖 | Fale comigo: tênis! | `atividades/no-roupas-tenis-fale.mp3` | no-roupas-tenis-fale |
| 🤖 | Ache a palavra tênis. | `atividades/no-roupas-tenis-palavra.mp3` | no-roupas-tenis-palavra |
| 🤖 | Ache a meia igual. | `atividades/no-roupas-meia-igual.mp3` | no-roupas-meia-igual |
| 🤖 | Cadê a meia? | `atividades/no-roupas-meia-cade.mp3` | no-roupas-meia-cade |
| 🤖 | Fale comigo: meia! | `atividades/no-roupas-meia-fale.mp3` | no-roupas-meia-fale |
| 🤖 | Ache a palavra meia. | `atividades/no-roupas-meia-palavra.mp3` | no-roupas-meia-palavra |
| 🤖 | Ache o boné igual. | `atividades/no-roupas-bone-igual.mp3` | no-roupas-bone-igual |
| 🤖 | Toque no boné. | `atividades/no-roupas-bone-cade.mp3` | no-roupas-bone-cade |
| 🤖 | Fale comigo: boné! | `atividades/no-roupas-bone-fale.mp3` | no-roupas-bone-fale |
| 🤖 | Ache a palavra boné. | `atividades/no-roupas-bone-palavra.mp3` | no-roupas-bone-palavra |
| 🤖 | Ache o casaco igual. | `atividades/no-roupas-casaco-igual.mp3` | no-roupas-casaco-igual |
| 🤖 | Cadê o casaco? | `atividades/no-roupas-casaco-cade.mp3` | no-roupas-casaco-cade |
| 🤖 | Fale comigo: casaco! | `atividades/no-roupas-casaco-fale.mp3` | no-roupas-casaco-fale |
| 🤖 | Ache a palavra casaco. | `atividades/no-roupas-casaco-palavra.mp3` | no-roupas-casaco-palavra |
| 🤖 | Ache o chinelo igual. | `atividades/no-roupas-chinelo-igual.mp3` | no-roupas-chinelo-igual |
| 🤖 | Toque no chinelo. | `atividades/no-roupas-chinelo-cade.mp3` | no-roupas-chinelo-cade |
| 🤖 | Fale comigo: chinelo! | `atividades/no-roupas-chinelo-fale.mp3` | no-roupas-chinelo-fale |
| 🤖 | Ache a palavra chinelo. | `atividades/no-roupas-chinelo-palavra.mp3` | no-roupas-chinelo-palavra |
| 🤖 | Ache os óculos igual. | `atividades/no-roupas-oculos-igual.mp3` | no-roupas-oculos-igual |
| 🤖 | Cadê os óculos? | `atividades/no-roupas-oculos-cade.mp3` | no-roupas-oculos-cade |
| 🤖 | Fale comigo: óculos! | `atividades/no-roupas-oculos-fale.mp3` | no-roupas-oculos-fale |
| 🤖 | Ache a palavra óculos. | `atividades/no-roupas-oculos-palavra.mp3` | no-roupas-oculos-palavra |
| 🤖 | Ache a luva igual. | `atividades/no-roupas-luva-igual.mp3` | no-roupas-luva-igual |
| 🤖 | Toque na luva. | `atividades/no-roupas-luva-cade.mp3` | no-roupas-luva-cade |
| 🤖 | Fale comigo: luva! | `atividades/no-roupas-luva-fale.mp3` | no-roupas-luva-fale |
| 🤖 | Ache a palavra luva. | `atividades/no-roupas-luva-palavra.mp3` | no-roupas-luva-palavra |
| 🤖 | Ache o shorts igual. | `atividades/no-roupas-shorts-igual.mp3` | no-roupas-shorts-igual |
| 🤖 | Cadê o shorts? | `atividades/no-roupas-shorts-cade.mp3` | no-roupas-shorts-cade |
| 🤖 | Fale comigo: shorts! | `atividades/no-roupas-shorts-fale.mp3` | no-roupas-shorts-fale |
| 🤖 | Ache a palavra shorts. | `atividades/no-roupas-shorts-palavra.mp3` | no-roupas-shorts-palavra |
| 🤖 | O que vai no pé? | `atividades/no-roupas-pergunta-1.mp3` | no-roupas-pergunta-1 |
| 🤖 | O que vai na cabeça? | `atividades/no-roupas-pergunta-2.mp3` | no-roupas-pergunta-2 |
| 🤖 | O que a gente usa no frio? | `atividades/no-roupas-pergunta-3.mp3` | no-roupas-pergunta-3 |
| 🤖 | O que vai na mão? | `atividades/no-roupas-pergunta-4.mp3` | no-roupas-pergunta-4 |
| 🤖 | O que ajuda a enxergar? | `atividades/no-roupas-pergunta-5.mp3` | no-roupas-pergunta-5 |
| 🤖 | O que vai dentro do tênis? | `atividades/no-roupas-pergunta-6.mp3` | no-roupas-pergunta-6 |
| 🤖 | Qual é de vestir? | `atividades/no-roupas-grupo-1.mp3` | no-roupas-grupo-1 |
| 🤖 | Qual é de vestir? | `atividades/no-roupas-grupo-2.mp3` | no-roupas-grupo-2 |
| 🤖 | Vestir ou brincar? | `atividades/no-roupas-separar.mp3` | no-roupas-separar |
| 🤖 | Ache os pares! | `atividades/no-roupas-memoria.mp3` | no-roupas-memoria |
| 🤖 | Ache a bola igual. | `atividades/no-brincar-bola-igual.mp3` | no-brincar-bola-igual |
| 🤖 | Cadê a bola? | `atividades/no-brincar-bola-cade.mp3` | no-brincar-bola-cade |
| 🤖 | Fale comigo: bola! | `atividades/no-brincar-bola-fale.mp3` | no-brincar-bola-fale |
| 🤖 | Ache a palavra bola. | `atividades/no-brincar-bola-palavra.mp3` | no-brincar-bola-palavra |
| 🤖 | Ache o ursinho igual. | `atividades/no-brincar-ursinho-igual.mp3` | no-brincar-ursinho-igual |
| 🤖 | Toque no ursinho. | `atividades/no-brincar-ursinho-cade.mp3` | no-brincar-ursinho-cade |
| 🤖 | Fale comigo: ursinho! | `atividades/no-brincar-ursinho-fale.mp3` | no-brincar-ursinho-fale |
| 🤖 | Ache a palavra ursinho. | `atividades/no-brincar-ursinho-palavra.mp3` | no-brincar-ursinho-palavra |
| 🤖 | Ache o balão igual. | `atividades/no-brincar-balao-igual.mp3` | no-brincar-balao-igual |
| 🤖 | Cadê o balão? | `atividades/no-brincar-balao-cade.mp3` | no-brincar-balao-cade |
| 🤖 | Fale comigo: balão! | `atividades/no-brincar-balao-fale.mp3` | no-brincar-balao-fale |
| 🤖 | Ache a palavra balão. | `atividades/no-brincar-balao-palavra.mp3` | no-brincar-balao-palavra |
| 🤖 | Ache a pipa igual. | `atividades/no-brincar-pipa-igual.mp3` | no-brincar-pipa-igual |
| 🤖 | Toque na pipa. | `atividades/no-brincar-pipa-cade.mp3` | no-brincar-pipa-cade |
| 🤖 | Fale comigo: pipa! | `atividades/no-brincar-pipa-fale.mp3` | no-brincar-pipa-fale |
| 🤖 | Ache a palavra pipa. | `atividades/no-brincar-pipa-palavra.mp3` | no-brincar-pipa-palavra |
| 🤖 | Ache o tambor igual. | `atividades/no-brincar-tambor-igual.mp3` | no-brincar-tambor-igual |
| 🤖 | Cadê o tambor? | `atividades/no-brincar-tambor-cade.mp3` | no-brincar-tambor-cade |
| 🤖 | Fale comigo: tambor! | `atividades/no-brincar-tambor-fale.mp3` | no-brincar-tambor-fale |
| 🤖 | Ache a palavra tambor. | `atividades/no-brincar-tambor-palavra.mp3` | no-brincar-tambor-palavra |
| 🤖 | Ache o quebra-cabeça igual. | `atividades/no-brincar-quebra-cabeca-igual.mp3` | no-brincar-quebra-cabeca-igual |
| 🤖 | Toque no quebra-cabeça. | `atividades/no-brincar-quebra-cabeca-cade.mp3` | no-brincar-quebra-cabeca-cade |
| 🤖 | Fale comigo: quebra-cabeça! | `atividades/no-brincar-quebra-cabeca-fale.mp3` | no-brincar-quebra-cabeca-fale |
| 🤖 | Ache a palavra quebra-cabeça. | `atividades/no-brincar-quebra-cabeca-palavra.mp3` | no-brincar-quebra-cabeca-palavra |
| 🤖 | Ache o livro igual. | `atividades/no-brincar-livro-igual.mp3` | no-brincar-livro-igual |
| 🤖 | Cadê o livro? | `atividades/no-brincar-livro-cade.mp3` | no-brincar-livro-cade |
| 🤖 | Fale comigo: livro! | `atividades/no-brincar-livro-fale.mp3` | no-brincar-livro-fale |
| 🤖 | Ache a palavra livro. | `atividades/no-brincar-livro-palavra.mp3` | no-brincar-livro-palavra |
| 🤖 | Ache o lápis igual. | `atividades/no-brincar-lapis-igual.mp3` | no-brincar-lapis-igual |
| 🤖 | Toque no lápis. | `atividades/no-brincar-lapis-cade.mp3` | no-brincar-lapis-cade |
| 🤖 | Fale comigo: lápis! | `atividades/no-brincar-lapis-fale.mp3` | no-brincar-lapis-fale |
| 🤖 | Ache a palavra lápis. | `atividades/no-brincar-lapis-palavra.mp3` | no-brincar-lapis-palavra |
| 🤖 | Ache a mochila igual. | `atividades/no-brincar-mochila-igual.mp3` | no-brincar-mochila-igual |
| 🤖 | Cadê a mochila? | `atividades/no-brincar-mochila-cade.mp3` | no-brincar-mochila-cade |
| 🤖 | Fale comigo: mochila! | `atividades/no-brincar-mochila-fale.mp3` | no-brincar-mochila-fale |
| 🤖 | Ache a palavra mochila. | `atividades/no-brincar-mochila-palavra.mp3` | no-brincar-mochila-palavra |
| 🤖 | Ache a tesoura igual. | `atividades/no-brincar-tesoura-igual.mp3` | no-brincar-tesoura-igual |
| 🤖 | Toque na tesoura. | `atividades/no-brincar-tesoura-cade.mp3` | no-brincar-tesoura-cade |
| 🤖 | Fale comigo: tesoura! | `atividades/no-brincar-tesoura-fale.mp3` | no-brincar-tesoura-fale |
| 🤖 | Ache a palavra tesoura. | `atividades/no-brincar-tesoura-palavra.mp3` | no-brincar-tesoura-palavra |
| 🤖 | Ache o giz igual. | `atividades/no-brincar-giz-igual.mp3` | no-brincar-giz-igual |
| 🤖 | Cadê o giz? | `atividades/no-brincar-giz-cade.mp3` | no-brincar-giz-cade |
| 🤖 | Fale comigo: giz! | `atividades/no-brincar-giz-fale.mp3` | no-brincar-giz-fale |
| 🤖 | Ache a palavra giz. | `atividades/no-brincar-giz-palavra.mp3` | no-brincar-giz-palavra |
| 🤖 | Ache a tinta igual. | `atividades/no-brincar-tinta-igual.mp3` | no-brincar-tinta-igual |
| 🤖 | Toque na tinta. | `atividades/no-brincar-tinta-cade.mp3` | no-brincar-tinta-cade |
| 🤖 | Fale comigo: tinta! | `atividades/no-brincar-tinta-fale.mp3` | no-brincar-tinta-fale |
| 🤖 | Ache a palavra tinta. | `atividades/no-brincar-tinta-palavra.mp3` | no-brincar-tinta-palavra |
| 🤖 | O que a gente chuta? | `atividades/no-brincar-pergunta-1.mp3` | no-brincar-pergunta-1 |
| 🤖 | Com o que a gente desenha? | `atividades/no-brincar-pergunta-2.mp3` | no-brincar-pergunta-2 |
| 🤖 | Com o que a gente corta? | `atividades/no-brincar-pergunta-3.mp3` | no-brincar-pergunta-3 |
| 🤖 | O que voa no céu? | `atividades/no-brincar-pergunta-4.mp3` | no-brincar-pergunta-4 |
| 🤖 | O que faz tum-tum? | `atividades/no-brincar-pergunta-5.mp3` | no-brincar-pergunta-5 |
| 🤖 | Onde guarda o material? | `atividades/no-brincar-pergunta-6.mp3` | no-brincar-pergunta-6 |
| 🤖 | O que tem histórias? | `atividades/no-brincar-pergunta-7.mp3` | no-brincar-pergunta-7 |
| 🤖 | Qual é de brincar? | `atividades/no-brincar-grupo-1.mp3` | no-brincar-grupo-1 |
| 🤖 | Qual é de brincar? | `atividades/no-brincar-grupo-2.mp3` | no-brincar-grupo-2 |
| 🤖 | Brinquedo ou bicho? | `atividades/no-brincar-separar.mp3` | no-brincar-separar |
| 🤖 | Ache os pares! | `atividades/no-brincar-memoria.mp3` | no-brincar-memoria |
| 🤖 | Ache o carro igual. | `atividades/no-rua-carro-igual.mp3` | no-rua-carro-igual |
| 🤖 | Cadê o carro? | `atividades/no-rua-carro-cade.mp3` | no-rua-carro-cade |
| 🤖 | Fale comigo: carro! | `atividades/no-rua-carro-fale.mp3` | no-rua-carro-fale |
| 🤖 | Ache a palavra carro. | `atividades/no-rua-carro-palavra.mp3` | no-rua-carro-palavra |
| 🤖 | Ache o ônibus igual. | `atividades/no-rua-onibus-igual.mp3` | no-rua-onibus-igual |
| 🤖 | Toque no ônibus. | `atividades/no-rua-onibus-cade.mp3` | no-rua-onibus-cade |
| 🤖 | Fale comigo: ônibus! | `atividades/no-rua-onibus-fale.mp3` | no-rua-onibus-fale |
| 🤖 | Ache a palavra ônibus. | `atividades/no-rua-onibus-palavra.mp3` | no-rua-onibus-palavra |
| 🤖 | Ache a bicicleta igual. | `atividades/no-rua-bicicleta-igual.mp3` | no-rua-bicicleta-igual |
| 🤖 | Cadê a bicicleta? | `atividades/no-rua-bicicleta-cade.mp3` | no-rua-bicicleta-cade |
| 🤖 | Fale comigo: bicicleta! | `atividades/no-rua-bicicleta-fale.mp3` | no-rua-bicicleta-fale |
| 🤖 | Ache a palavra bicicleta. | `atividades/no-rua-bicicleta-palavra.mp3` | no-rua-bicicleta-palavra |
| 🤖 | Ache a moto igual. | `atividades/no-rua-moto-igual.mp3` | no-rua-moto-igual |
| 🤖 | Toque na moto. | `atividades/no-rua-moto-cade.mp3` | no-rua-moto-cade |
| 🤖 | Fale comigo: moto! | `atividades/no-rua-moto-fale.mp3` | no-rua-moto-fale |
| 🤖 | Ache a palavra moto. | `atividades/no-rua-moto-palavra.mp3` | no-rua-moto-palavra |
| 🤖 | Ache o caminhão igual. | `atividades/no-rua-caminhao-igual.mp3` | no-rua-caminhao-igual |
| 🤖 | Cadê o caminhão? | `atividades/no-rua-caminhao-cade.mp3` | no-rua-caminhao-cade |
| 🤖 | Fale comigo: caminhão! | `atividades/no-rua-caminhao-fale.mp3` | no-rua-caminhao-fale |
| 🤖 | Ache a palavra caminhão. | `atividades/no-rua-caminhao-palavra.mp3` | no-rua-caminhao-palavra |
| 🤖 | Ache o avião igual. | `atividades/no-rua-aviao-igual.mp3` | no-rua-aviao-igual |
| 🤖 | Toque no avião. | `atividades/no-rua-aviao-cade.mp3` | no-rua-aviao-cade |
| 🤖 | Fale comigo: avião! | `atividades/no-rua-aviao-fale.mp3` | no-rua-aviao-fale |
| 🤖 | Ache a palavra avião. | `atividades/no-rua-aviao-palavra.mp3` | no-rua-aviao-palavra |
| 🤖 | Ache o barco igual. | `atividades/no-rua-barco-igual.mp3` | no-rua-barco-igual |
| 🤖 | Cadê o barco? | `atividades/no-rua-barco-cade.mp3` | no-rua-barco-cade |
| 🤖 | Fale comigo: barco! | `atividades/no-rua-barco-fale.mp3` | no-rua-barco-fale |
| 🤖 | Ache a palavra barco. | `atividades/no-rua-barco-palavra.mp3` | no-rua-barco-palavra |
| 🤖 | Ache o trem igual. | `atividades/no-rua-trem-igual.mp3` | no-rua-trem-igual |
| 🤖 | Toque no trem. | `atividades/no-rua-trem-cade.mp3` | no-rua-trem-cade |
| 🤖 | Fale comigo: trem! | `atividades/no-rua-trem-fale.mp3` | no-rua-trem-fale |
| 🤖 | Ache a palavra trem. | `atividades/no-rua-trem-palavra.mp3` | no-rua-trem-palavra |
| 🤖 | Ache a ambulância igual. | `atividades/no-rua-ambulancia-igual.mp3` | no-rua-ambulancia-igual |
| 🤖 | Cadê a ambulância? | `atividades/no-rua-ambulancia-cade.mp3` | no-rua-ambulancia-cade |
| 🤖 | Fale comigo: ambulância! | `atividades/no-rua-ambulancia-fale.mp3` | no-rua-ambulancia-fale |
| 🤖 | Ache a palavra ambulância. | `atividades/no-rua-ambulancia-palavra.mp3` | no-rua-ambulancia-palavra |
| 🤖 | Ache a árvore igual. | `atividades/no-rua-arvore-igual.mp3` | no-rua-arvore-igual |
| 🤖 | Toque na árvore. | `atividades/no-rua-arvore-cade.mp3` | no-rua-arvore-cade |
| 🤖 | Fale comigo: árvore! | `atividades/no-rua-arvore-fale.mp3` | no-rua-arvore-fale |
| 🤖 | Ache a palavra árvore. | `atividades/no-rua-arvore-palavra.mp3` | no-rua-arvore-palavra |
| 🤖 | Ache a flor igual. | `atividades/no-rua-flor-igual.mp3` | no-rua-flor-igual |
| 🤖 | Cadê a flor? | `atividades/no-rua-flor-cade.mp3` | no-rua-flor-cade |
| 🤖 | Fale comigo: flor! | `atividades/no-rua-flor-fale.mp3` | no-rua-flor-fale |
| 🤖 | Ache a palavra flor. | `atividades/no-rua-flor-palavra.mp3` | no-rua-flor-palavra |
| 🤖 | Ache o sol igual. | `atividades/no-rua-sol-igual.mp3` | no-rua-sol-igual |
| 🤖 | Toque no sol. | `atividades/no-rua-sol-cade.mp3` | no-rua-sol-cade |
| 🤖 | Fale comigo: sol! | `atividades/no-rua-sol-fale.mp3` | no-rua-sol-fale |
| 🤖 | Ache a palavra sol. | `atividades/no-rua-sol-palavra.mp3` | no-rua-sol-palavra |
| 🤖 | O que voa? | `atividades/no-rua-pergunta-1.mp3` | no-rua-pergunta-1 |
| 🤖 | O que anda na água? | `atividades/no-rua-pergunta-2.mp3` | no-rua-pergunta-2 |
| 🤖 | O que tem pedal? | `atividades/no-rua-pergunta-3.mp3` | no-rua-pergunta-3 |
| 🤖 | Quem leva para o hospital? | `atividades/no-rua-pergunta-4.mp3` | no-rua-pergunta-4 |
| 🤖 | O que brilha no céu? | `atividades/no-rua-pergunta-5.mp3` | no-rua-pergunta-5 |
| 🤖 | O que anda no trilho? | `atividades/no-rua-pergunta-6.mp3` | no-rua-pergunta-6 |
| 🤖 | Onde o passarinho mora? | `atividades/no-rua-pergunta-7.mp3` | no-rua-pergunta-7 |
| 🤖 | Na rua ou em casa? | `atividades/no-rua-separar.mp3` | no-rua-separar |
| 🤖 | Ache os pares! | `atividades/no-rua-memoria.mp3` | no-rua-memoria |
| 🤖 | Ache a figura igual. | `atividades/no-acoes-correndo-igual.mp3` | no-acoes-correndo-igual |
| 🤖 | Quem está correndo? | `atividades/no-acoes-correndo-cade.mp3` | no-acoes-correndo-cade |
| 🤖 | Fale comigo: correndo! | `atividades/no-acoes-correndo-fale.mp3` | no-acoes-correndo-fale |
| 🤖 | Ache a palavra correndo. | `atividades/no-acoes-correndo-palavra.mp3` | no-acoes-correndo-palavra |
| 🤖 | Ache a figura igual. | `atividades/no-acoes-dormindo-igual.mp3` | no-acoes-dormindo-igual |
| 🤖 | Quem está dormindo? | `atividades/no-acoes-dormindo-cade.mp3` | no-acoes-dormindo-cade |
| 🤖 | Fale comigo: dormindo! | `atividades/no-acoes-dormindo-fale.mp3` | no-acoes-dormindo-fale |
| 🤖 | Ache a palavra dormindo. | `atividades/no-acoes-dormindo-palavra.mp3` | no-acoes-dormindo-palavra |
| 🤖 | Ache a figura igual. | `atividades/no-acoes-nadando-igual.mp3` | no-acoes-nadando-igual |
| 🤖 | Quem está nadando? | `atividades/no-acoes-nadando-cade.mp3` | no-acoes-nadando-cade |
| 🤖 | Fale comigo: nadando! | `atividades/no-acoes-nadando-fale.mp3` | no-acoes-nadando-fale |
| 🤖 | Ache a palavra nadando. | `atividades/no-acoes-nadando-palavra.mp3` | no-acoes-nadando-palavra |
| 🤖 | Ache a figura igual. | `atividades/no-acoes-dancando-igual.mp3` | no-acoes-dancando-igual |
| 🤖 | Quem está dançando? | `atividades/no-acoes-dancando-cade.mp3` | no-acoes-dancando-cade |
| 🤖 | Fale comigo: dançando! | `atividades/no-acoes-dancando-fale.mp3` | no-acoes-dancando-fale |
| 🤖 | Ache a palavra dançando. | `atividades/no-acoes-dancando-palavra.mp3` | no-acoes-dancando-palavra |
| 🤖 | Ache a figura igual. | `atividades/no-acoes-pedalando-igual.mp3` | no-acoes-pedalando-igual |
| 🤖 | Quem está pedalando? | `atividades/no-acoes-pedalando-cade.mp3` | no-acoes-pedalando-cade |
| 🤖 | Fale comigo: pedalando! | `atividades/no-acoes-pedalando-fale.mp3` | no-acoes-pedalando-fale |
| 🤖 | Ache a palavra pedalando. | `atividades/no-acoes-pedalando-palavra.mp3` | no-acoes-pedalando-palavra |
| 🤖 | Ache a figura igual. | `atividades/no-acoes-comendo-igual.mp3` | no-acoes-comendo-igual |
| 🤖 | Quem está comendo? | `atividades/no-acoes-comendo-cade.mp3` | no-acoes-comendo-cade |
| 🤖 | Fale comigo: comendo! | `atividades/no-acoes-comendo-fale.mp3` | no-acoes-comendo-fale |
| 🤖 | Ache a palavra comendo. | `atividades/no-acoes-comendo-palavra.mp3` | no-acoes-comendo-palavra |
| 🤖 | Ache a figura igual. | `atividades/no-acoes-chorando-igual.mp3` | no-acoes-chorando-igual |
| 🤖 | Quem está chorando? | `atividades/no-acoes-chorando-cade.mp3` | no-acoes-chorando-cade |
| 🤖 | Fale comigo: chorando! | `atividades/no-acoes-chorando-fale.mp3` | no-acoes-chorando-fale |
| 🤖 | Ache a palavra chorando. | `atividades/no-acoes-chorando-palavra.mp3` | no-acoes-chorando-palavra |
| 🤖 | Ache a figura igual. | `atividades/no-acoes-rindo-igual.mp3` | no-acoes-rindo-igual |
| 🤖 | Quem está rindo? | `atividades/no-acoes-rindo-cade.mp3` | no-acoes-rindo-cade |
| 🤖 | Fale comigo: rindo! | `atividades/no-acoes-rindo-fale.mp3` | no-acoes-rindo-fale |
| 🤖 | Ache a palavra rindo. | `atividades/no-acoes-rindo-palavra.mp3` | no-acoes-rindo-palavra |
| 🤖 | Ache a figura igual. | `atividades/no-acoes-tomando-banho-igual.mp3` | no-acoes-tomando-banho-igual |
| 🤖 | Quem está tomando banho? | `atividades/no-acoes-tomando-banho-cade.mp3` | no-acoes-tomando-banho-cade |
| 🤖 | Fale comigo: tomando banho! | `atividades/no-acoes-tomando-banho-fale.mp3` | no-acoes-tomando-banho-fale |
| 🤖 | Ache a palavra tomando banho. | `atividades/no-acoes-tomando-banho-palavra.mp3` | no-acoes-tomando-banho-palavra |
| 🤖 | O que a gente faz na cama? | `atividades/no-acoes-pergunta-1.mp3` | no-acoes-pergunta-1 |
| 🤖 | O que a gente faz na piscina? | `atividades/no-acoes-pergunta-2.mp3` | no-acoes-pergunta-2 |
| 🤖 | O que a gente faz com música? | `atividades/no-acoes-pergunta-3.mp3` | no-acoes-pergunta-3 |
| 🤖 | O que a gente faz na bicicleta? | `atividades/no-acoes-pergunta-4.mp3` | no-acoes-pergunta-4 |
| 🤖 | Quem está triste? | `atividades/no-acoes-pergunta-5.mp3` | no-acoes-pergunta-5 |
| 🤖 | Quem está feliz? | `atividades/no-acoes-pergunta-6.mp3` | no-acoes-pergunta-6 |
| 🤖 | Ache os pares! | `atividades/no-acoes-memoria.mp3` | no-acoes-memoria |

## Comemorações — nomes (48/48)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| 🤖 | O cachorro faz au-au! | `atividades/no-bichos-pergunta-1_comemora.mp3` | no-bichos-pergunta-1 |
| 🤖 | O gato faz miau! | `atividades/no-bichos-pergunta-2_comemora.mp3` | no-bichos-pergunta-2 |
| 🤖 | A vaca faz muuu! | `atividades/no-bichos-pergunta-3_comemora.mp3` | no-bichos-pergunta-3 |
| 🤖 | O pato faz quá-quá! | `atividades/no-bichos-pergunta-4_comemora.mp3` | no-bichos-pergunta-4 |
| 🤖 | O passarinho faz piu-piu! | `atividades/no-bichos-pergunta-5_comemora.mp3` | no-bichos-pergunta-5 |
| 🤖 | O peixe mora na água! | `atividades/no-bichos-pergunta-6_comemora.mp3` | no-bichos-pergunta-6 |
| 🤖 | A galinha bota ovo! | `atividades/no-bichos-pergunta-7_comemora.mp3` | no-bichos-pergunta-7 |
| 🤖 | O coelho come cenoura! | `atividades/no-bichos-pergunta-8_comemora.mp3` | no-bichos-pergunta-8 |
| 🤖 | A gente bebe leite! | `atividades/no-comidas-pergunta-1_comemora.mp3` | no-comidas-pergunta-1 |
| 🤖 | A banana é amarela! | `atividades/no-comidas-pergunta-2_comemora.mp3` | no-comidas-pergunta-2 |
| 🤖 | A maçã é vermelha! | `atividades/no-comidas-pergunta-3_comemora.mp3` | no-comidas-pergunta-3 |
| 🤖 | A galinha bota ovo! | `atividades/no-comidas-pergunta-4_comemora.mp3` | no-comidas-pergunta-4 |
| 🤖 | Bolo de festa! | `atividades/no-comidas-pergunta-5_comemora.mp3` | no-comidas-pergunta-5 |
| 🤖 | O coelho come cenoura! | `atividades/no-comidas-pergunta-6_comemora.mp3` | no-comidas-pergunta-6 |
| 🤖 | O rato come queijo! | `atividades/no-comidas-pergunta-7_comemora.mp3` | no-comidas-pergunta-7 |
| 🤖 | A gente dorme na cama! | `atividades/no-casa-pergunta-1_comemora.mp3` | no-casa-pergunta-1 |
| 🤖 | A gente senta na cadeira! | `atividades/no-casa-pergunta-2_comemora.mp3` | no-casa-pergunta-2 |
| 🤖 | Banho no chuveiro! | `atividades/no-casa-pergunta-3_comemora.mp3` | no-casa-pergunta-3 |
| 🤖 | A chave abre a porta! | `atividades/no-casa-pergunta-4_comemora.mp3` | no-casa-pergunta-4 |
| 🤖 | Com a escova! | `atividades/no-casa-pergunta-5_comemora.mp3` | no-casa-pergunta-5 |
| 🤖 | Com o sabonete! | `atividades/no-casa-pergunta-6_comemora.mp3` | no-casa-pergunta-6 |
| 🤖 | Com a colher! | `atividades/no-casa-pergunta-7_comemora.mp3` | no-casa-pergunta-7 |
| 🤖 | O tênis vai no pé! | `atividades/no-roupas-pergunta-1_comemora.mp3` | no-roupas-pergunta-1 |
| 🤖 | O boné vai na cabeça! | `atividades/no-roupas-pergunta-2_comemora.mp3` | no-roupas-pergunta-2 |
| 🤖 | Casaco no frio! | `atividades/no-roupas-pergunta-3_comemora.mp3` | no-roupas-pergunta-3 |
| 🤖 | A luva vai na mão! | `atividades/no-roupas-pergunta-4_comemora.mp3` | no-roupas-pergunta-4 |
| 🤖 | Os óculos! | `atividades/no-roupas-pergunta-5_comemora.mp3` | no-roupas-pergunta-5 |
| 🤖 | A meia! | `atividades/no-roupas-pergunta-6_comemora.mp3` | no-roupas-pergunta-6 |
| 🤖 | A gente chuta a bola! | `atividades/no-brincar-pergunta-1_comemora.mp3` | no-brincar-pergunta-1 |
| 🤖 | Com o lápis! | `atividades/no-brincar-pergunta-2_comemora.mp3` | no-brincar-pergunta-2 |
| 🤖 | Com a tesoura! | `atividades/no-brincar-pergunta-3_comemora.mp3` | no-brincar-pergunta-3 |
| 🤖 | A pipa voa! | `atividades/no-brincar-pergunta-4_comemora.mp3` | no-brincar-pergunta-4 |
| 🤖 | O tambor faz tum-tum! | `atividades/no-brincar-pergunta-5_comemora.mp3` | no-brincar-pergunta-5 |
| 🤖 | Na mochila! | `atividades/no-brincar-pergunta-6_comemora.mp3` | no-brincar-pergunta-6 |
| 🤖 | O livro tem histórias! | `atividades/no-brincar-pergunta-7_comemora.mp3` | no-brincar-pergunta-7 |
| 🤖 | O avião voa! | `atividades/no-rua-pergunta-1_comemora.mp3` | no-rua-pergunta-1 |
| 🤖 | O barco anda na água! | `atividades/no-rua-pergunta-2_comemora.mp3` | no-rua-pergunta-2 |
| 🤖 | A bicicleta tem pedal! | `atividades/no-rua-pergunta-3_comemora.mp3` | no-rua-pergunta-3 |
| 🤖 | A ambulância! | `atividades/no-rua-pergunta-4_comemora.mp3` | no-rua-pergunta-4 |
| 🤖 | O sol brilha! | `atividades/no-rua-pergunta-5_comemora.mp3` | no-rua-pergunta-5 |
| 🤖 | O trem anda no trilho! | `atividades/no-rua-pergunta-6_comemora.mp3` | no-rua-pergunta-6 |
| 🤖 | Na árvore! | `atividades/no-rua-pergunta-7_comemora.mp3` | no-rua-pergunta-7 |
| 🤖 | Na cama, a gente dorme! | `atividades/no-acoes-pergunta-1_comemora.mp3` | no-acoes-pergunta-1 |
| 🤖 | Na piscina, a gente nada! | `atividades/no-acoes-pergunta-2_comemora.mp3` | no-acoes-pergunta-2 |
| 🤖 | Com música, a gente dança! | `atividades/no-acoes-pergunta-3_comemora.mp3` | no-acoes-pergunta-3 |
| 🤖 | Na bicicleta, a gente pedala! | `atividades/no-acoes-pergunta-4_comemora.mp3` | no-acoes-pergunta-4 |
| 🤖 | Está chorando. Vamos dar um abraço? | `atividades/no-acoes-pergunta-5_comemora.mp3` | no-acoes-pergunta-5 |
| 🤖 | Está rindo de alegria! | `atividades/no-acoes-pergunta-6_comemora.mp3` | no-acoes-pergunta-6 |

## Palavras (Agora fale!) (90/90)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| 🤖 | Bolo de festa! | `palavras/bolo_de_festa.mp3` |  |
| 🤖 | Banho no chuveiro! | `palavras/banho_no_chuveiro.mp3` |  |
| 🤖 | Com a escova! | `palavras/com_a_escova.mp3` |  |
| 🤖 | Com o sabonete! | `palavras/com_o_sabonete.mp3` |  |
| 🤖 | Com a colher! | `palavras/com_a_colher.mp3` |  |
| 🤖 | Casaco no frio! | `palavras/casaco_no_frio.mp3` |  |
| 🤖 | Com o lápis! | `palavras/com_o_lapis.mp3` |  |
| 🤖 | Com a tesoura! | `palavras/com_a_tesoura.mp3` |  |
| 🤖 | A pipa voa! | `palavras/a_pipa_voa.mp3` |  |
| 🤖 | Na mochila! | `palavras/na_mochila.mp3` |  |
| 🤖 | O avião voa! | `palavras/o_aviao_voa.mp3` |  |
| 🤖 | O sol brilha! | `palavras/o_sol_brilha.mp3` |  |
| 🤖 | Na árvore! | `palavras/na_arvore.mp3` |  |
| 🤖 | Triângulo! | `palavras/triangulo.mp3` |  |
| 🤖 | Quadrado! | `palavras/quadrado.mp3` |  |
| 🤖 | A de abelha! | `palavras/a_de_abelha.mp3` |  |
| 🤖 | E de elefante! | `palavras/e_de_elefante.mp3` |  |
| 🤖 | I de ilha! | `palavras/i_de_ilha.mp3` |  |
| 🤖 | O de ovo! | `palavras/o_de_ovo.mp3` |  |
| 🤖 | U de uva! | `palavras/u_de_uva.mp3` |  |
| 🤖 | Comer! | `palavras/comer.mp3` |  |
| 🤖 | Dormir! | `palavras/dormir.mp3` |  |
| 🤖 | Banho! | `palavras/banho.mp3` |  |
| 🤖 | B de bola! | `palavras/b_de_bola.mp3` |  |
| 🤖 | G de gato! | `palavras/g_de_gato.mp3` |  |
| 🤖 | P de pato! | `palavras/p_de_pato.mp3` |  |
| 🤖 | S de sol! | `palavras/s_de_sol.mp3` |  |
| 🤖 | M de macaco! | `palavras/m_de_macaco.mp3` |  |
| 🤖 | C de casa! | `palavras/c_de_casa.mp3` |  |
| 🤖 | D de dado! | `palavras/d_de_dado.mp3` |  |
| 🤖 | F de foca! | `palavras/f_de_foca.mp3` |  |
| 🤖 | H de hipopótamo! | `palavras/h_de_hipopotamo.mp3` |  |
| 🤖 | J de jacaré! | `palavras/j_de_jacare.mp3` |  |
| 🤖 | K de kiwi! | `palavras/k_de_kiwi.mp3` |  |
| 🤖 | L de leão! | `palavras/l_de_leao.mp3` |  |
| 🤖 | N de navio! | `palavras/n_de_navio.mp3` |  |
| 🤖 | Q de queijo! | `palavras/q_de_queijo.mp3` |  |
| 🤖 | R de rato! | `palavras/r_de_rato.mp3` |  |
| 🤖 | S de sapo! | `palavras/s_de_sapo.mp3` |  |
| 🤖 | T de tomate! | `palavras/t_de_tomate.mp3` |  |
| 🤖 | V de vaca! | `palavras/v_de_vaca.mp3` |  |
| 🤖 | W de waffle! | `palavras/w_de_waffle.mp3` |  |
| 🤖 | X de xícara! | `palavras/x_de_xicara.mp3` |  |
| 🤖 | Y de yakisoba! | `palavras/y_de_yakisoba.mp3` |  |
| 🤖 | Z de zebra! | `palavras/z_de_zebra.mp3` |  |
| 🤖 | Três maçãs! | `palavras/tres_macas.mp3` |  |
| 🤖 | Dois peixes! | `palavras/dois_peixes.mp3` |  |
| 🤖 | Quatro estrelas! | `palavras/quatro_estrelas.mp3` |  |
| 🤖 | Cinco patinhos! | `palavras/cinco_patinhos.mp3` |  |
| 🤖 | Uma bola! | `palavras/uma_bola.mp3` |  |
| 🤖 | Três carros! | `palavras/tres_carros.mp3` |  |
| 🤖 | Três! | `palavras/tres.mp3` |  |
| 🤖 | Dois! | `palavras/dois.mp3` |  |
| 🤖 | Cinco! | `palavras/cinco.mp3` |  |
| 🤖 | Quatro! | `palavras/quatro.mp3` |  |
| 🤖 | Sete! | `palavras/sete.mp3` |  |
| 🤖 | Zero! | `palavras/zero.mp3` |  |
| 🤖 | Um! | `palavras/um.mp3` |  |
| 🤖 | Seis! | `palavras/seis.mp3` |  |
| 🤖 | Oito! | `palavras/oito.mp3` |  |
| 🤖 | Nove! | `palavras/nove.mp3` |  |
| 🤖 | Dez! | `palavras/dez.mp3` |  |
| 🤖 | Seis peixinhos! | `palavras/seis_peixinhos.mp3` |  |
| 🤖 | Oito balões! | `palavras/oito_baloes.mp3` |  |
| 🤖 | Dez flores! | `palavras/dez_flores.mp3` |  |
| 🤖 | Sete joaninhas! | `palavras/sete_joaninhas.mp3` |  |
| 🤖 | Cinco carros! | `palavras/cinco_carros.mp3` |  |
| 🤖 | Sete estrelas! | `palavras/sete_estrelas.mp3` |  |
| 🤖 | Dois patos! | `palavras/dois_patos.mp3` |  |
| 🤖 | Ficaram dois! | `palavras/ficaram_dois.mp3` |  |
| 🤖 | Ficaram quatro! | `palavras/ficaram_quatro.mp3` |  |
| 🤖 | Ficou uma! | `palavras/ficou_uma.mp3` |  |
| 🤖 | Nariz! | `palavras/nariz.mp3` |  |
| 🤖 | Orelha! | `palavras/orelha.mp3` |  |
| 🤖 | Mão! | `palavras/mao.mp3` |  |
| 🤖 | Pé! | `palavras/pe.mp3` |  |
| 🤖 | Olho! | `palavras/olho.mp3` |  |
| 🤖 | Olhos! | `palavras/olhos.mp3` |  |
| 🤖 | Boca! | `palavras/boca.mp3` |  |
| 🤖 | Cabelo! | `palavras/cabelo.mp3` |  |
| 🤖 | Barriga! | `palavras/barriga.mp3` |  |
| 🤖 | Cabeça! | `palavras/cabeca.mp3` |  |
| 🤖 | Braço! | `palavras/braco.mp3` |  |
| 🤖 | Perna! | `palavras/perna.mp3` |  |
| 🤖 | Escova de dente! | `palavras/escova_de_dente.mp3` |  |
| 🤖 | Vem a flor! | `palavras/vem_a_flor.mp3` |  |
| 🤖 | Um real! | `palavras/um_real.mp3` |  |
| 🤖 | Dois reais! | `palavras/dois_reais.mp3` |  |
| 🤖 | Dinheiro! | `palavras/dinheiro.mp3` |  |
| 🤖 | No mercado! | `palavras/no_mercado.mp3` |  |

## Enunciados — primeiros-passos (28/28)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| 🤖 | Toque na tela! | `atividades/pp-toque-001.mp3` | pp-toque-001 |
| 🤖 | Toque e ache os bichos! | `atividades/pp-toque-002.mp3` | pp-toque-002 |
| 🤖 | Toque e faça bolhas! | `atividades/pp-toque-003.mp3` | pp-toque-003 |
| 🤖 | Toque no vermelho. | `atividades/pp-cores-001.mp3` | pp-cores-001 |
| 🤖 | Toque no azul. | `atividades/pp-cores-002.mp3` | pp-cores-002 |
| 🤖 | Toque no amarelo. | `atividades/pp-cores-003.mp3` | pp-cores-003 |
| 🤖 | Toque no verde. | `atividades/pp-cores-004.mp3` | pp-cores-004 |
| 🤖 | Toque no laranja. | `atividades/pp-cores-005.mp3` | pp-cores-005 |
| 🤖 | Qual fruta é vermelha? | `atividades/pp-cores-006.mp3` | pp-cores-006 |
| 🤖 | Qual fruta é amarela? | `atividades/pp-cores-007.mp3` | pp-cores-007 |
| 🤖 | Toque na forma igual. | `atividades/pp-formas-001.mp3` | pp-formas-001 |
| 🤖 | Toque na forma igual. | `atividades/pp-formas-002.mp3` | pp-formas-002 |
| 🤖 | Toque na forma igual. | `atividades/pp-formas-003.mp3` | pp-formas-003 |
| 🤖 | Toque na forma igual. | `atividades/pp-formas-004.mp3` | pp-formas-004 |
| 🤖 | Toque na forma igual. | `atividades/pp-formas-005.mp3` | pp-formas-005 |
| 🤖 | Qual é igual? | `atividades/pp-igual-001.mp3` | pp-igual-001 |
| 🤖 | Qual é igual? | `atividades/pp-igual-002.mp3` | pp-igual-002 |
| 🤖 | Qual é igual? | `atividades/pp-igual-003.mp3` | pp-igual-003 |
| 🤖 | Qual é igual? | `atividades/pp-igual-004.mp3` | pp-igual-004 |
| 🤖 | Toque no elefante grande. | `atividades/pp-tamanho-001.mp3` | pp-tamanho-001 |
| 🤖 | Toque na bola pequena. | `atividades/pp-tamanho-002.mp3` | pp-tamanho-002 |
| 🤖 | Toque no cachorro grande. | `atividades/pp-tamanho-003.mp3` | pp-tamanho-003 |
| 🤖 | Toque na casa pequena. | `atividades/pp-tamanho-004.mp3` | pp-tamanho-004 |
| 🤖 | Qual está feliz? | `atividades/pp-emocoes-001.mp3` | pp-emocoes-001 |
| 🤖 | Qual está triste? | `atividades/pp-emocoes-002.mp3` | pp-emocoes-002 |
| 🤖 | Qual está bravo? | `atividades/pp-emocoes-003.mp3` | pp-emocoes-003 |
| 🤖 | Qual está surpreso? | `atividades/pp-emocoes-004.mp3` | pp-emocoes-004 |
| 🤖 | Qual está com medo? | `atividades/pp-emocoes-005.mp3` | pp-emocoes-005 |

## Comemorações — primeiros-passos (12/12)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| 🤖 | É vermelho! | `atividades/pp-cores-001_comemora.mp3` | pp-cores-001 |
| 🤖 | É azul! | `atividades/pp-cores-002_comemora.mp3` | pp-cores-002 |
| 🤖 | É amarelo! | `atividades/pp-cores-003_comemora.mp3` | pp-cores-003 |
| 🤖 | É verde! | `atividades/pp-cores-004_comemora.mp3` | pp-cores-004 |
| 🤖 | É laranja! | `atividades/pp-cores-005_comemora.mp3` | pp-cores-005 |
| 🤖 | O morango é vermelho! | `atividades/pp-cores-006_comemora.mp3` | pp-cores-006 |
| 🤖 | A banana é amarela! | `atividades/pp-cores-007_comemora.mp3` | pp-cores-007 |
| 🤖 | É uma bola! | `atividades/pp-formas-001_comemora.mp3` | pp-formas-001 |
| 🤖 | É um triângulo! | `atividades/pp-formas-002_comemora.mp3` | pp-formas-002 |
| 🤖 | É um quadrado! | `atividades/pp-formas-003_comemora.mp3` | pp-formas-003 |
| 🤖 | É uma estrela! | `atividades/pp-formas-004_comemora.mp3` | pp-formas-004 |
| 🤖 | É um coração! | `atividades/pp-formas-005_comemora.mp3` | pp-formas-005 |

## Enunciados — letras (52/52)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| 🤖 | Toque na letra A. | `atividades/le-vogais-001.mp3` | le-vogais-001 |
| 🤖 | Toque na letra E. | `atividades/le-vogais-002.mp3` | le-vogais-002 |
| 🤖 | Toque na letra I. | `atividades/le-vogais-003.mp3` | le-vogais-003 |
| 🤖 | Toque na letra O. | `atividades/le-vogais-004.mp3` | le-vogais-004 |
| 🤖 | Toque na letra U. | `atividades/le-vogais-005.mp3` | le-vogais-005 |
| 🤖 | Qual letra é igual? | `atividades/le-vogais-006.mp3` | le-vogais-006 |
| 🤖 | Qual letra é igual? | `atividades/le-vogais-007.mp3` | le-vogais-007 |
| 🤖 | Vamos traçar a letra A! | `atividades/le-tracar-a.mp3` | le-tracar-a |
| 🤖 | Vamos traçar a letra E! | `atividades/le-tracar-e.mp3` | le-tracar-e |
| 🤖 | Vamos traçar a letra I! | `atividades/le-tracar-i.mp3` | le-tracar-i |
| 🤖 | Vamos traçar a letra O! | `atividades/le-tracar-o.mp3` | le-tracar-o |
| 🤖 | Vamos traçar a letra U! | `atividades/le-tracar-u.mp3` | le-tracar-u |
| 🤖 | Toque na palavra casa. | `atividades/le-palavras-001.mp3` | le-palavras-001 |
| 🤖 | Toque na palavra água. | `atividades/le-palavras-002.mp3` | le-palavras-002 |
| 🤖 | Toque na palavra mamãe. | `atividades/le-palavras-003.mp3` | le-palavras-003 |
| 🤖 | Toque na palavra papai. | `atividades/le-palavras-004.mp3` | le-palavras-004 |
| 🤖 | Toque na palavra comer. | `atividades/le-palavras-005.mp3` | le-palavras-005 |
| 🤖 | Toque na palavra dormir. | `atividades/le-palavras-006.mp3` | le-palavras-006 |
| 🤖 | Toque na palavra banho. | `atividades/le-palavras-007.mp3` | le-palavras-007 |
| 🤖 | Toque na palavra gato. | `atividades/le-palavras-008.mp3` | le-palavras-008 |
| 🤖 | Toque na palavra bola. | `atividades/le-palavras-009.mp3` | le-palavras-009 |
| 🤖 | Toque na palavra sol. | `atividades/le-palavras-010.mp3` | le-palavras-010 |
| 🤖 | Toque na palavra pão. | `atividades/le-palavras-011.mp3` | le-palavras-011 |
| 🤖 | Toque na palavra carro. | `atividades/le-palavras-012.mp3` | le-palavras-012 |
| 🤖 | Toque na palavra cachorro. | `atividades/le-palavras-013.mp3` | le-palavras-013 |
| 🤖 | Toque na palavra leite. | `atividades/le-palavras-014.mp3` | le-palavras-014 |
| 🤖 | Bola começa com qual letra? | `atividades/le-primeira-001.mp3` | le-primeira-001 |
| 🤖 | Gato começa com qual letra? | `atividades/le-primeira-002.mp3` | le-primeira-002 |
| 🤖 | Pato começa com qual letra? | `atividades/le-primeira-003.mp3` | le-primeira-003 |
| 🤖 | Sol começa com qual letra? | `atividades/le-primeira-004.mp3` | le-primeira-004 |
| 🤖 | Macaco começa com qual letra? | `atividades/le-primeira-005.mp3` | le-primeira-005 |
| 🤖 | Vamos traçar a letra B! | `atividades/le-tracar-b.mp3` | le-tracar-b |
| 🤖 | Vamos traçar a letra C! | `atividades/le-tracar-c.mp3` | le-tracar-c |
| 🤖 | Vamos traçar a letra D! | `atividades/le-tracar-d.mp3` | le-tracar-d |
| 🤖 | Vamos traçar a letra F! | `atividades/le-tracar-f.mp3` | le-tracar-f |
| 🤖 | Vamos traçar a letra G! | `atividades/le-tracar-g.mp3` | le-tracar-g |
| 🤖 | Vamos traçar a letra H! | `atividades/le-tracar-h.mp3` | le-tracar-h |
| 🤖 | Vamos traçar a letra J! | `atividades/le-tracar-j.mp3` | le-tracar-j |
| 🤖 | Vamos traçar a letra K! | `atividades/le-tracar-k.mp3` | le-tracar-k |
| 🤖 | Vamos traçar a letra L! | `atividades/le-tracar-l.mp3` | le-tracar-l |
| 🤖 | Vamos traçar a letra M! | `atividades/le-tracar-m.mp3` | le-tracar-m |
| 🤖 | Vamos traçar a letra N! | `atividades/le-tracar-n.mp3` | le-tracar-n |
| 🤖 | Vamos traçar a letra P! | `atividades/le-tracar-p.mp3` | le-tracar-p |
| 🤖 | Vamos traçar a letra Q! | `atividades/le-tracar-q.mp3` | le-tracar-q |
| 🤖 | Vamos traçar a letra R! | `atividades/le-tracar-r.mp3` | le-tracar-r |
| 🤖 | Vamos traçar a letra S! | `atividades/le-tracar-s.mp3` | le-tracar-s |
| 🤖 | Vamos traçar a letra T! | `atividades/le-tracar-t.mp3` | le-tracar-t |
| 🤖 | Vamos traçar a letra V! | `atividades/le-tracar-v.mp3` | le-tracar-v |
| 🤖 | Vamos traçar a letra W! | `atividades/le-tracar-w.mp3` | le-tracar-w |
| 🤖 | Vamos traçar a letra X! | `atividades/le-tracar-x.mp3` | le-tracar-x |
| 🤖 | Vamos traçar a letra Y! | `atividades/le-tracar-y.mp3` | le-tracar-y |
| 🤖 | Vamos traçar a letra Z! | `atividades/le-tracar-z.mp3` | le-tracar-z |

## Comemorações — letras (50/50)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| 🤖 | A de abelha! | `atividades/le-vogais-001_comemora.mp3` | le-vogais-001 |
| 🤖 | E de elefante! | `atividades/le-vogais-002_comemora.mp3` | le-vogais-002 |
| 🤖 | I de ilha! | `atividades/le-vogais-003_comemora.mp3` | le-vogais-003 |
| 🤖 | O de ovo! | `atividades/le-vogais-004_comemora.mp3` | le-vogais-004 |
| 🤖 | U de uva! | `atividades/le-vogais-005_comemora.mp3` | le-vogais-005 |
| 🤖 | A de abelha! | `atividades/le-tracar-a_comemora.mp3` | le-tracar-a |
| 🤖 | E de elefante! | `atividades/le-tracar-e_comemora.mp3` | le-tracar-e |
| 🤖 | I de ilha! | `atividades/le-tracar-i_comemora.mp3` | le-tracar-i |
| 🤖 | O de ovo! | `atividades/le-tracar-o_comemora.mp3` | le-tracar-o |
| 🤖 | U de uva! | `atividades/le-tracar-u_comemora.mp3` | le-tracar-u |
| 🤖 | Casa! | `atividades/le-palavras-001_comemora.mp3` | le-palavras-001 |
| 🤖 | Água! | `atividades/le-palavras-002_comemora.mp3` | le-palavras-002 |
| 🤖 | Mamãe! | `atividades/le-palavras-003_comemora.mp3` | le-palavras-003 |
| 🤖 | Papai! | `atividades/le-palavras-004_comemora.mp3` | le-palavras-004 |
| 🤖 | Comer! | `atividades/le-palavras-005_comemora.mp3` | le-palavras-005 |
| 🤖 | Dormir! | `atividades/le-palavras-006_comemora.mp3` | le-palavras-006 |
| 🤖 | Banho! | `atividades/le-palavras-007_comemora.mp3` | le-palavras-007 |
| 🤖 | Gato! | `atividades/le-palavras-008_comemora.mp3` | le-palavras-008 |
| 🤖 | Bola! | `atividades/le-palavras-009_comemora.mp3` | le-palavras-009 |
| 🤖 | Sol! | `atividades/le-palavras-010_comemora.mp3` | le-palavras-010 |
| 🤖 | Pão! | `atividades/le-palavras-011_comemora.mp3` | le-palavras-011 |
| 🤖 | Carro! | `atividades/le-palavras-012_comemora.mp3` | le-palavras-012 |
| 🤖 | Cachorro! | `atividades/le-palavras-013_comemora.mp3` | le-palavras-013 |
| 🤖 | Leite! | `atividades/le-palavras-014_comemora.mp3` | le-palavras-014 |
| 🤖 | B de bola! | `atividades/le-primeira-001_comemora.mp3` | le-primeira-001 |
| 🤖 | G de gato! | `atividades/le-primeira-002_comemora.mp3` | le-primeira-002 |
| 🤖 | P de pato! | `atividades/le-primeira-003_comemora.mp3` | le-primeira-003 |
| 🤖 | S de sol! | `atividades/le-primeira-004_comemora.mp3` | le-primeira-004 |
| 🤖 | M de macaco! | `atividades/le-primeira-005_comemora.mp3` | le-primeira-005 |
| 🤖 | B de bola! | `atividades/le-tracar-b_comemora.mp3` | le-tracar-b |
| 🤖 | C de casa! | `atividades/le-tracar-c_comemora.mp3` | le-tracar-c |
| 🤖 | D de dado! | `atividades/le-tracar-d_comemora.mp3` | le-tracar-d |
| 🤖 | F de foca! | `atividades/le-tracar-f_comemora.mp3` | le-tracar-f |
| 🤖 | G de gato! | `atividades/le-tracar-g_comemora.mp3` | le-tracar-g |
| 🤖 | H de hipopótamo! | `atividades/le-tracar-h_comemora.mp3` | le-tracar-h |
| 🤖 | J de jacaré! | `atividades/le-tracar-j_comemora.mp3` | le-tracar-j |
| 🤖 | K de kiwi! | `atividades/le-tracar-k_comemora.mp3` | le-tracar-k |
| 🤖 | L de leão! | `atividades/le-tracar-l_comemora.mp3` | le-tracar-l |
| 🤖 | M de macaco! | `atividades/le-tracar-m_comemora.mp3` | le-tracar-m |
| 🤖 | N de navio! | `atividades/le-tracar-n_comemora.mp3` | le-tracar-n |
| 🤖 | P de pato! | `atividades/le-tracar-p_comemora.mp3` | le-tracar-p |
| 🤖 | Q de queijo! | `atividades/le-tracar-q_comemora.mp3` | le-tracar-q |
| 🤖 | R de rato! | `atividades/le-tracar-r_comemora.mp3` | le-tracar-r |
| 🤖 | S de sapo! | `atividades/le-tracar-s_comemora.mp3` | le-tracar-s |
| 🤖 | T de tomate! | `atividades/le-tracar-t_comemora.mp3` | le-tracar-t |
| 🤖 | V de vaca! | `atividades/le-tracar-v_comemora.mp3` | le-tracar-v |
| 🤖 | W de waffle! | `atividades/le-tracar-w_comemora.mp3` | le-tracar-w |
| 🤖 | X de xícara! | `atividades/le-tracar-x_comemora.mp3` | le-tracar-x |
| 🤖 | Y de yakisoba! | `atividades/le-tracar-y_comemora.mp3` | le-tracar-y |
| 🤖 | Z de zebra! | `atividades/le-tracar-z_comemora.mp3` | le-tracar-z |

## Enunciados — numeros (39/39)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| 🤖 | Quantas maçãs? | `atividades/nu-contar-001.mp3` | nu-contar-001 |
| 🤖 | Quantos peixes? | `atividades/nu-contar-002.mp3` | nu-contar-002 |
| 🤖 | Quantas estrelas? | `atividades/nu-contar-003.mp3` | nu-contar-003 |
| 🤖 | Quantos patinhos? | `atividades/nu-contar-004.mp3` | nu-contar-004 |
| 🤖 | Quantas bolas? | `atividades/nu-contar-005.mp3` | nu-contar-005 |
| 🤖 | Quantos carros? | `atividades/nu-contar-006.mp3` | nu-contar-006 |
| 🤖 | Quantos pontinhos? | `atividades/nu-quant-001.mp3` | nu-quant-001 |
| 🤖 | Toque nos 2 pontinhos. | `atividades/nu-quant-002.mp3` | nu-quant-002 |
| 🤖 | Quantos pontinhos? | `atividades/nu-quant-003.mp3` | nu-quant-003 |
| 🤖 | Toque nos 4 pontinhos. | `atividades/nu-quant-004.mp3` | nu-quant-004 |
| 🤖 | Qual número é igual? | `atividades/nu-quant-005.mp3` | nu-quant-005 |
| 🤖 | Qual número é igual? | `atividades/nu-quant-006.mp3` | nu-quant-006 |
| 🤖 | Vamos traçar o número 0! | `atividades/nu-tracar-00.mp3` | nu-tracar-00 |
| 🤖 | Vamos traçar o número 1! | `atividades/nu-tracar-01.mp3` | nu-tracar-01 |
| 🤖 | Vamos traçar o número 2! | `atividades/nu-tracar-02.mp3` | nu-tracar-02 |
| 🤖 | Vamos traçar o número 3! | `atividades/nu-tracar-03.mp3` | nu-tracar-03 |
| 🤖 | Vamos traçar o número 4! | `atividades/nu-tracar-04.mp3` | nu-tracar-04 |
| 🤖 | Vamos traçar o número 5! | `atividades/nu-tracar-05.mp3` | nu-tracar-05 |
| 🤖 | Vamos traçar o número 6! | `atividades/nu-tracar-06.mp3` | nu-tracar-06 |
| 🤖 | Vamos traçar o número 7! | `atividades/nu-tracar-07.mp3` | nu-tracar-07 |
| 🤖 | Vamos traçar o número 8! | `atividades/nu-tracar-08.mp3` | nu-tracar-08 |
| 🤖 | Vamos traçar o número 9! | `atividades/nu-tracar-09.mp3` | nu-tracar-09 |
| 🤖 | Vamos traçar o número 10! | `atividades/nu-tracar-10.mp3` | nu-tracar-10 |
| 🤖 | Quantos peixinhos? | `atividades/nu-contar-007.mp3` | nu-contar-007 |
| 🤖 | Quantos balões? | `atividades/nu-contar-008.mp3` | nu-contar-008 |
| 🤖 | Quantas flores? | `atividades/nu-contar-009.mp3` | nu-contar-009 |
| 🤖 | Quantas joaninhas? | `atividades/nu-contar-010.mp3` | nu-contar-010 |
| 🤖 | Onde tem mais biscoitos? | `atividades/nu-mais-001.mp3` | nu-mais-001 |
| 🤖 | Onde tem menos morangos? | `atividades/nu-mais-002.mp3` | nu-mais-002 |
| 🤖 | Onde tem mais bolas? | `atividades/nu-mais-003.mp3` | nu-mais-003 |
| 🤖 | Onde tem menos peixes? | `atividades/nu-mais-004.mp3` | nu-mais-004 |
| 🤖 | Duas maçãs e mais uma. Quantas? | `atividades/nu-somar-001.mp3` | nu-somar-001 |
| 🤖 | Três carros e mais dois. Quantos? | `atividades/nu-somar-002.mp3` | nu-somar-002 |
| 🤖 | Quatro estrelas e mais três. Quantas? | `atividades/nu-somar-003.mp3` | nu-somar-003 |
| 🤖 | Um pato e mais um. Quantos? | `atividades/nu-somar-004.mp3` | nu-somar-004 |
| 🤖 | Um passarinho voou. Quantos ficaram? | `atividades/nu-tirar-001.mp3` | nu-tirar-001 |
| 🤖 | Dois balões voaram. Quantos ficaram? | `atividades/nu-tirar-002.mp3` | nu-tirar-002 |
| 🤖 | Comi um biscoito. Quantos ficaram? | `atividades/nu-tirar-003.mp3` | nu-tirar-003 |
| 🤖 | Uma bola sumiu. Quantas ficaram? | `atividades/nu-tirar-004.mp3` | nu-tirar-004 |

## Comemorações — numeros (35/35)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| 🤖 | Três maçãs! | `atividades/nu-contar-001_comemora.mp3` | nu-contar-001 |
| 🤖 | Dois peixes! | `atividades/nu-contar-002_comemora.mp3` | nu-contar-002 |
| 🤖 | Quatro estrelas! | `atividades/nu-contar-003_comemora.mp3` | nu-contar-003 |
| 🤖 | Cinco patinhos! | `atividades/nu-contar-004_comemora.mp3` | nu-contar-004 |
| 🤖 | Uma bola! | `atividades/nu-contar-005_comemora.mp3` | nu-contar-005 |
| 🤖 | Três carros! | `atividades/nu-contar-006_comemora.mp3` | nu-contar-006 |
| 🤖 | Três! | `atividades/nu-quant-001_comemora.mp3` | nu-quant-001 |
| 🤖 | Dois! | `atividades/nu-quant-002_comemora.mp3` | nu-quant-002 |
| 🤖 | Cinco! | `atividades/nu-quant-003_comemora.mp3` | nu-quant-003 |
| 🤖 | Quatro! | `atividades/nu-quant-004_comemora.mp3` | nu-quant-004 |
| 🤖 | Sete! | `atividades/nu-quant-005_comemora.mp3` | nu-quant-005 |
| 🤖 | Cinco! | `atividades/nu-quant-006_comemora.mp3` | nu-quant-006 |
| 🤖 | Zero! | `atividades/nu-tracar-00_comemora.mp3` | nu-tracar-00 |
| 🤖 | Um! | `atividades/nu-tracar-01_comemora.mp3` | nu-tracar-01 |
| 🤖 | Dois! | `atividades/nu-tracar-02_comemora.mp3` | nu-tracar-02 |
| 🤖 | Três! | `atividades/nu-tracar-03_comemora.mp3` | nu-tracar-03 |
| 🤖 | Quatro! | `atividades/nu-tracar-04_comemora.mp3` | nu-tracar-04 |
| 🤖 | Cinco! | `atividades/nu-tracar-05_comemora.mp3` | nu-tracar-05 |
| 🤖 | Seis! | `atividades/nu-tracar-06_comemora.mp3` | nu-tracar-06 |
| 🤖 | Sete! | `atividades/nu-tracar-07_comemora.mp3` | nu-tracar-07 |
| 🤖 | Oito! | `atividades/nu-tracar-08_comemora.mp3` | nu-tracar-08 |
| 🤖 | Nove! | `atividades/nu-tracar-09_comemora.mp3` | nu-tracar-09 |
| 🤖 | Dez! | `atividades/nu-tracar-10_comemora.mp3` | nu-tracar-10 |
| 🤖 | Seis peixinhos! | `atividades/nu-contar-007_comemora.mp3` | nu-contar-007 |
| 🤖 | Oito balões! | `atividades/nu-contar-008_comemora.mp3` | nu-contar-008 |
| 🤖 | Dez flores! | `atividades/nu-contar-009_comemora.mp3` | nu-contar-009 |
| 🤖 | Sete joaninhas! | `atividades/nu-contar-010_comemora.mp3` | nu-contar-010 |
| 🤖 | Três maçãs! | `atividades/nu-somar-001_comemora.mp3` | nu-somar-001 |
| 🤖 | Cinco carros! | `atividades/nu-somar-002_comemora.mp3` | nu-somar-002 |
| 🤖 | Sete estrelas! | `atividades/nu-somar-003_comemora.mp3` | nu-somar-003 |
| 🤖 | Dois patos! | `atividades/nu-somar-004_comemora.mp3` | nu-somar-004 |
| 🤖 | Ficaram dois! | `atividades/nu-tirar-001_comemora.mp3` | nu-tirar-001 |
| 🤖 | Ficaram dois! | `atividades/nu-tirar-002_comemora.mp3` | nu-tirar-002 |
| 🤖 | Ficaram quatro! | `atividades/nu-tirar-003_comemora.mp3` | nu-tirar-003 |
| 🤖 | Ficou uma! | `atividades/nu-tirar-004_comemora.mp3` | nu-tirar-004 |

## Enunciados — dia-a-dia (52/52)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| 🤖 | O que vem primeiro? | `atividades/dd-rotina-001.mp3` | dd-rotina-001 |
| 🤖 | O que vem primeiro? | `atividades/dd-rotina-002.mp3` | dd-rotina-002 |
| 🤖 | O que vem primeiro? | `atividades/dd-rotina-003.mp3` | dd-rotina-003 |
| 🤖 | O que vem primeiro? | `atividades/dd-rotina-004.mp3` | dd-rotina-004 |
| 🤖 | O que vem primeiro? | `atividades/dd-rotina-005.mp3` | dd-rotina-005 |
| 🤖 | Onde está o nariz? | `atividades/dd-corpo-001.mp3` | dd-corpo-001 |
| 🤖 | Onde está a orelha? | `atividades/dd-corpo-002.mp3` | dd-corpo-002 |
| 🤖 | Onde está a mão? | `atividades/dd-corpo-003.mp3` | dd-corpo-003 |
| 🤖 | Onde está o pé? | `atividades/dd-corpo-004.mp3` | dd-corpo-004 |
| 🤖 | Onde está o olho? | `atividades/dd-corpo-005.mp3` | dd-corpo-005 |
| 🤖 | Toque no nariz. | `atividades/dd-corpo-toque-nariz.mp3` | dd-corpo-toque-nariz |
| 🤖 | Toque nos olhos. | `atividades/dd-corpo-toque-olhos.mp3` | dd-corpo-toque-olhos |
| 🤖 | Cadê a boca? | `atividades/dd-corpo-toque-boca.mp3` | dd-corpo-toque-boca |
| 🤖 | Toque na orelha. | `atividades/dd-corpo-toque-orelha.mp3` | dd-corpo-toque-orelha |
| 🤖 | Cadê o cabelo? | `atividades/dd-corpo-toque-cabelo.mp3` | dd-corpo-toque-cabelo |
| 🤖 | Toque na mão. | `atividades/dd-corpo-toque-mao.mp3` | dd-corpo-toque-mao |
| 🤖 | Cadê o pé? | `atividades/dd-corpo-toque-pe.mp3` | dd-corpo-toque-pe |
| 🤖 | Toque na barriga. | `atividades/dd-corpo-toque-barriga.mp3` | dd-corpo-toque-barriga |
| 🤖 | Toque na cabeça. | `atividades/dd-corpo-toque-cabeca.mp3` | dd-corpo-toque-cabeca |
| 🤖 | Cadê o braço? | `atividades/dd-corpo-toque-braco.mp3` | dd-corpo-toque-braco |
| 🤖 | Toque na perna. | `atividades/dd-corpo-toque-perna.mp3` | dd-corpo-toque-perna |
| 🤖 | Com o que lavamos as mãos? | `atividades/dd-higiene-001.mp3` | dd-higiene-001 |
| 🤖 | Com o que escovamos os dentes? | `atividades/dd-higiene-002.mp3` | dd-higiene-002 |
| 🤖 | Jogue o papel no lixo. | `atividades/dd-higiene-003.mp3` | dd-higiene-003 |
| 🤖 | Guarde os brinquedos na caixa. | `atividades/dd-higiene-004.mp3` | dd-higiene-004 |
| 🤖 | Coloque as frutas na cesta. | `atividades/dd-alimentos-001.mp3` | dd-alimentos-001 |
| 🤖 | Coloque a fruta na cesta. | `atividades/dd-alimentos-002.mp3` | dd-alimentos-002 |
| 🤖 | Qual é de comer? | `atividades/dd-alimentos-003.mp3` | dd-alimentos-003 |
| 🤖 | Qual é de beber? | `atividades/dd-alimentos-004.mp3` | dd-alimentos-004 |
| 🤖 | Toque na noite. | `atividades/dd-tempo-001.mp3` | dd-tempo-001 |
| 🤖 | Toque no dia. | `atividades/dd-tempo-002.mp3` | dd-tempo-002 |
| 🤖 | De noite a gente… | `atividades/dd-tempo-003.mp3` | dd-tempo-003 |
| 🤖 | Primeiro o ovo. E depois? | `atividades/dd-tempo-004.mp3` | dd-tempo-004 |
| 🤖 | Depois da semente vem… | `atividades/dd-tempo-005.mp3` | dd-tempo-005 |
| 🤖 | Toque na moeda de 1 real. | `atividades/dd-dinheiro-001.mp3` | dd-dinheiro-001 |
| 🤖 | Toque na nota de 2 reais. | `atividades/dd-dinheiro-002.mp3` | dd-dinheiro-002 |
| 🤖 | Qual é dinheiro? | `atividades/dd-dinheiro-003.mp3` | dd-dinheiro-003 |
| 🤖 | Você tem 1 real. O que compra? | `atividades/dd-dinheiro-004.mp3` | dd-dinheiro-004 |
| 🤖 | Você tem 5 reais. O que compra? | `atividades/dd-dinheiro-005.mp3` | dd-dinheiro-005 |
| 🤖 | Vamos vestir para brincar! | `atividades/dd-vestir-001.mp3` | dd-vestir-001 |
| 🤖 | Está frio! Vamos vestir. | `atividades/dd-vestir-002.mp3` | dd-vestir-002 |
| 🤖 | Dia de sol! Vamos vestir. | `atividades/dd-vestir-003.mp3` | dd-vestir-003 |
| 🤖 | Vamos vestir para a festa! | `atividades/dd-vestir-004.mp3` | dd-vestir-004 |
| 🤖 | Vamos vestir para a escola! | `atividades/dd-vestir-005.mp3` | dd-vestir-005 |
| 🤖 | Vamos vestir para passear! | `atividades/dd-vestir-006.mp3` | dd-vestir-006 |
| 🤖 | Coloque o pão no carrinho. | `atividades/dd-mercado-001.mp3` | dd-mercado-001 |
| 🤖 | Coloque o leite no carrinho. | `atividades/dd-mercado-002.mp3` | dd-mercado-002 |
| 🤖 | Coloque as frutas no carrinho. | `atividades/dd-mercado-003.mp3` | dd-mercado-003 |
| 🤖 | Compre pão e leite. | `atividades/dd-mercado-004.mp3` | dd-mercado-004 |
| 🤖 | Onde a gente compra comida? | `atividades/dd-mercado-005.mp3` | dd-mercado-005 |
| 🤖 | Arrume o quarto! | `atividades/dd-arrumar-001.mp3` | dd-arrumar-001 |
| 🤖 | Cozinha ou banheiro? | `atividades/dd-arrumar-002.mp3` | dd-arrumar-002 |

## Palavras (sequências) (8/8)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| 🤖 | acordar | `palavras/acordar.mp3` |  |
| 🤖 | escovar | `palavras/escovar.mp3` |  |
| 🤖 | café | `palavras/cafe.mp3` |  |
| 🤖 | vestir | `palavras/vestir.mp3` |  |
| 🤖 | lavar as mãos | `palavras/lavar_as_maos.mp3` |  |
| 🤖 | semente | `palavras/semente.mp3` |  |
| 🤖 | broto | `palavras/broto.mp3` |  |
| 🤖 | pintinho | `palavras/pintinho.mp3` |  |

## Comemorações — dia-a-dia (47/47)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| 🤖 | Isso, o nariz! | `atividades/dd-corpo-001_comemora.mp3` | dd-corpo-001 |
| 🤖 | Isso, a orelha! | `atividades/dd-corpo-002_comemora.mp3` | dd-corpo-002 |
| 🤖 | Isso, a mão! | `atividades/dd-corpo-003_comemora.mp3` | dd-corpo-003 |
| 🤖 | Isso, o pé! | `atividades/dd-corpo-004_comemora.mp3` | dd-corpo-004 |
| 🤖 | Isso, o olho! | `atividades/dd-corpo-005_comemora.mp3` | dd-corpo-005 |
| 🤖 | Nariz! | `atividades/dd-corpo-toque-nariz_comemora.mp3` | dd-corpo-toque-nariz |
| 🤖 | Olhos! | `atividades/dd-corpo-toque-olhos_comemora.mp3` | dd-corpo-toque-olhos |
| 🤖 | Boca! | `atividades/dd-corpo-toque-boca_comemora.mp3` | dd-corpo-toque-boca |
| 🤖 | Orelha! | `atividades/dd-corpo-toque-orelha_comemora.mp3` | dd-corpo-toque-orelha |
| 🤖 | Cabelo! | `atividades/dd-corpo-toque-cabelo_comemora.mp3` | dd-corpo-toque-cabelo |
| 🤖 | Mão! | `atividades/dd-corpo-toque-mao_comemora.mp3` | dd-corpo-toque-mao |
| 🤖 | Pé! | `atividades/dd-corpo-toque-pe_comemora.mp3` | dd-corpo-toque-pe |
| 🤖 | Barriga! | `atividades/dd-corpo-toque-barriga_comemora.mp3` | dd-corpo-toque-barriga |
| 🤖 | Cabeça! | `atividades/dd-corpo-toque-cabeca_comemora.mp3` | dd-corpo-toque-cabeca |
| 🤖 | Braço! | `atividades/dd-corpo-toque-braco_comemora.mp3` | dd-corpo-toque-braco |
| 🤖 | Perna! | `atividades/dd-corpo-toque-perna_comemora.mp3` | dd-corpo-toque-perna |
| 🤖 | Sabonete! | `atividades/dd-higiene-001_comemora.mp3` | dd-higiene-001 |
| 🤖 | Escova de dente! | `atividades/dd-higiene-002_comemora.mp3` | dd-higiene-002 |
| 🤖 | Lixo no lixo! | `atividades/dd-higiene-003_comemora.mp3` | dd-higiene-003 |
| 🤖 | Tudo guardado! | `atividades/dd-higiene-004_comemora.mp3` | dd-higiene-004 |
| 🤖 | Cesta cheia de frutas! | `atividades/dd-alimentos-001_comemora.mp3` | dd-alimentos-001 |
| 🤖 | Muito bem! | `atividades/dd-alimentos-002_comemora.mp3` | dd-alimentos-002 |
| 🤖 | A maçã é de comer! | `atividades/dd-alimentos-003_comemora.mp3` | dd-alimentos-003 |
| 🤖 | Leite é de beber! | `atividades/dd-alimentos-004_comemora.mp3` | dd-alimentos-004 |
| 🤖 | De noite tem lua! | `atividades/dd-tempo-001_comemora.mp3` | dd-tempo-001 |
| 🤖 | De dia tem sol! | `atividades/dd-tempo-002_comemora.mp3` | dd-tempo-002 |
| 🤖 | De noite a gente dorme! | `atividades/dd-tempo-003_comemora.mp3` | dd-tempo-003 |
| 🤖 | Depois vem o pintinho! | `atividades/dd-tempo-004_comemora.mp3` | dd-tempo-004 |
| 🤖 | Vem a flor! | `atividades/dd-tempo-005_comemora.mp3` | dd-tempo-005 |
| 🤖 | Um real! | `atividades/dd-dinheiro-001_comemora.mp3` | dd-dinheiro-001 |
| 🤖 | Dois reais! | `atividades/dd-dinheiro-002_comemora.mp3` | dd-dinheiro-002 |
| 🤖 | Isso é dinheiro! | `atividades/dd-dinheiro-003_comemora.mp3` | dd-dinheiro-003 |
| 🤖 | Dá para comprar a bala! | `atividades/dd-dinheiro-004_comemora.mp3` | dd-dinheiro-004 |
| 🤖 | Dá para comprar o sorvete! | `atividades/dd-dinheiro-005_comemora.mp3` | dd-dinheiro-005 |
| 🤖 | Pronto para brincar! | `atividades/dd-vestir-001_comemora.mp3` | dd-vestir-001 |
| 🤖 | Bem quentinho! | `atividades/dd-vestir-002_comemora.mp3` | dd-vestir-002 |
| 🤖 | Pronto para o sol! | `atividades/dd-vestir-003_comemora.mp3` | dd-vestir-003 |
| 🤖 | Pronta para a festa! | `atividades/dd-vestir-004_comemora.mp3` | dd-vestir-004 |
| 🤖 | Pronto para a escola! | `atividades/dd-vestir-005_comemora.mp3` | dd-vestir-005 |
| 🤖 | Pronta para passear! | `atividades/dd-vestir-006_comemora.mp3` | dd-vestir-006 |
| 🤖 | Pão no carrinho! | `atividades/dd-mercado-001_comemora.mp3` | dd-mercado-001 |
| 🤖 | Leite no carrinho! | `atividades/dd-mercado-002_comemora.mp3` | dd-mercado-002 |
| 🤖 | Frutas no carrinho! | `atividades/dd-mercado-003_comemora.mp3` | dd-mercado-003 |
| 🤖 | Compras feitas! | `atividades/dd-mercado-004_comemora.mp3` | dd-mercado-004 |
| 🤖 | No mercado! | `atividades/dd-mercado-005_comemora.mp3` | dd-mercado-005 |
| 🤖 | Quarto arrumado! | `atividades/dd-arrumar-001_comemora.mp3` | dd-arrumar-001 |
| 🤖 | Tudo no lugar! | `atividades/dd-arrumar-002_comemora.mp3` | dd-arrumar-002 |

## Enunciados — brincar (33/33)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| 🤖 | Monte o elefante! | `atividades/br-quebra-01.mp3` | br-quebra-01 |
| 🤖 | Monte o carro! | `atividades/br-quebra-02.mp3` | br-quebra-02 |
| 🤖 | Monte a casa! | `atividades/br-quebra-03.mp3` | br-quebra-03 |
| 🤖 | Monte a borboleta! | `atividades/br-quebra-04.mp3` | br-quebra-04 |
| 🤖 | Monte o peixe! | `atividades/br-quebra-05.mp3` | br-quebra-05 |
| 🤖 | Monte o trem! | `atividades/br-quebra-06.mp3` | br-quebra-06 |
| 🤖 | Monte a melancia! | `atividades/br-quebra-07.mp3` | br-quebra-07 |
| 🤖 | Monte a girafa! | `atividades/br-quebra-08.mp3` | br-quebra-08 |
| 🤖 | Monte o foguete! | `atividades/br-quebra-09.mp3` | br-quebra-09 |
| 🤖 | Monte a tartaruga! | `atividades/br-quebra-10.mp3` | br-quebra-10 |
| 🤖 | Onde está o gato? | `atividades/br-esconde-01.mp3` | br-esconde-01 |
| 🤖 | Onde está a bola? | `atividades/br-esconde-02.mp3` | br-esconde-02 |
| 🤖 | Onde está o pato? | `atividades/br-esconde-03.mp3` | br-esconde-03 |
| 🤖 | Onde está o carro? | `atividades/br-esconde-04.mp3` | br-esconde-04 |
| 🤖 | Onde está a maçã? | `atividades/br-esconde-05.mp3` | br-esconde-05 |
| 🤖 | Onde está o cachorro? | `atividades/br-esconde-06.mp3` | br-esconde-06 |
| 🤖 | Onde está o ursinho? | `atividades/br-esconde-07.mp3` | br-esconde-07 |
| 🤖 | Onde está o peixe? | `atividades/br-esconde-08.mp3` | br-esconde-08 |
| 🤖 | Prenda na cor igual. | `atividades/pregador_cor.mp3` | br-pregador-cor-1 |
| 🤖 | Conte e prenda o número. | `atividades/pregador_numero.mp3` | br-pregador-num-1 |
| 🤖 | Prenda a letra na figura. | `atividades/pregador_letra.mp3` | br-pregador-letra-1 |
| 🤖 | Cadê a vaca? | `atividades/br-livro-01.mp3` | br-livro-01 |
| 🤖 | Cadê o ovo? | `atividades/br-livro-02.mp3` | br-livro-02 |
| 🤖 | Cadê o gato? | `atividades/br-livro-03.mp3` | br-livro-03 |
| 🤖 | Cadê o peixe? | `atividades/br-livro-04.mp3` | br-livro-04 |
| 🤖 | Cadê a bola? | `atividades/br-livro-05.mp3` | br-livro-05 |
| 🤖 | Cadê o bolo? | `atividades/br-livro-06.mp3` | br-livro-06 |
| 🤖 | Cadê o ursinho? | `atividades/br-livro-07.mp3` | br-livro-07 |
| 🤖 | Cadê o barco? | `atividades/br-livro-08.mp3` | br-livro-08 |
| 🤖 | Cadê o passarinho? | `atividades/br-livro-09.mp3` | br-livro-09 |
| 🤖 | Cadê a maçã? | `atividades/br-livro-10.mp3` | br-livro-10 |
| 🤖 | Dance com a Bia! | `atividades/danca_comece.mp3` | br-danca-01 |
| 🤖 | Ache os pares! | `atividades/memoria_ache_pares.mp3` | br-memoria-01 |

## Livrinho (frases das páginas) (10/10)

| | Texto | Arquivo | Obs. |
|---|---|---|---|
| 🤖 | A vaca mora na fazenda. | `atividades/br-livro-01_historia.mp3` | br-livro-01 |
| 🤖 | A galinha botou um ovo. | `atividades/br-livro-02_historia.mp3` | br-livro-02 |
| 🤖 | O gato dorme no sofá. | `atividades/br-livro-03_historia.mp3` | br-livro-03 |
| 🤖 | O peixe nada no mar. | `atividades/br-livro-04_historia.mp3` | br-livro-04 |
| 🤖 | No parque eu brinco de bola. | `atividades/br-livro-05_historia.mp3` | br-livro-05 |
| 🤖 | A vovó fez um bolo. | `atividades/br-livro-06_historia.mp3` | br-livro-06 |
| 🤖 | Hora de dormir com o ursinho. | `atividades/br-livro-07_historia.mp3` | br-livro-07 |
| 🤖 | O barco passeia no mar. | `atividades/br-livro-08_historia.mp3` | br-livro-08 |
| 🤖 | O passarinho canta na árvore. | `atividades/br-livro-09_historia.mp3` | br-livro-09 |
| 🤖 | A maçã é uma fruta gostosa. | `atividades/br-livro-10_historia.mp3` | br-livro-10 |

## Ilustrações (trocar emoji por SVG próprio)

Estilo: traço grosso escuro (#1F2A44), cores chapadas da paleta, fundo
transparente, um objeto por imagem, sem texto dentro, reconhecível em 120 px.
Salvar em `public/img/` e trocar no JSON `emoji:🍎` por `img:/img/maca.svg`.

| Emoji | Usado em |
|---|---|
| ⚽ | brincar, dia-a-dia, falar, letras, letras (figurinha), nomes, numeros, primeiros-passos |
| ☀️ | brincar, dia-a-dia, dia-a-dia (figurinha), letras, nomes, primeiros-passos |
| 🥛 | brincar, dia-a-dia, falar, letras, nomes |
| 🐸 | falar, falar (figurinha), letras, nomes, primeiros-passos |
| 🥚 | brincar, dia-a-dia, letras, nomes, numeros |
| 🍌 | brincar, dia-a-dia, nomes, nomes (figurinha), primeiros-passos |
| 🍇 | brincar, dia-a-dia, letras, nomes, primeiros-passos |
| 🍞 | dia-a-dia, falar, letras, nomes |
| 🐶 | brincar, letras, nomes, primeiros-passos |
| 🐱 | brincar, letras, nomes, primeiros-passos |
| 🐟 | brincar, nomes, numeros, primeiros-passos |
| 🍎 | brincar, dia-a-dia, nomes, primeiros-passos |
| 🍉 | brincar, dia-a-dia (figurinha), nomes, primeiros-passos |
| 🍪 | dia-a-dia, nomes, numeros, numeros (figurinha) |
| ✏️ | dia-a-dia, letras, letras (figurinha), nomes |
| 🚗 | dia-a-dia, letras, nomes, primeiros-passos |
| 👟 | dia-a-dia, nomes, nomes (figurinha), primeiros-passos |
| 🧦 | dia-a-dia, nomes, primeiros-passos, primeiros-passos (figurinha) |
| 🧸 | brincar, dia-a-dia, nomes, nomes (figurinha) |
| 🌙 | brincar, dia-a-dia, dia-a-dia (figurinha), primeiros-passos |
| 🐴 | brincar, falar, nomes |
| 🐝 | falar, letras, letras (figurinha) |
| 🍽️ | dia-a-dia, falar, letras |
| 💧 | falar, letras, primeiros-passos |
| 🐦 | brincar, nomes, numeros (figurinha) |
| 🐔 | brincar, dia-a-dia, nomes |
| 🐷 | brincar, dia-a-dia (figurinha), nomes |
| 🎂 | brincar, falar (figurinha), nomes |
| 👕 | dia-a-dia, dia-a-dia (figurinha), nomes |
| 🎈 | nomes, numeros (figurinha), primeiros-passos |
| 🌳 | brincar, nomes, primeiros-passos |
| 🛏️ | brincar, dia-a-dia, nomes |
| 🪁 | brincar, nomes, primeiros-passos (figurinha) |
| 🧩 | brincar, brincar (figurinha), nomes |
| 🖍️ | letras, nomes, numeros (figurinha) |
| 🚌 | nomes, nomes (figurinha), primeiros-passos |
| 🌸 | brincar, nomes, primeiros-passos |
| 😴 | dia-a-dia, letras, nomes |
| 🏠 | letras, nomes, primeiros-passos |
| 🐘 | letras, primeiros-passos, primeiros-passos (figurinha) |
| 🛁 | dia-a-dia, dia-a-dia (figurinha), letras |
| 😘 | falar, falar (figurinha) |
| 🦁 | falar, letras |
| 😋 | falar, nomes |
| 🍃 | dia-a-dia, falar |
| ✈️ | falar, nomes |
| 🏍️ | falar, nomes |
| 👩 | falar, letras |
| 👨 | falar, letras |
| 🦆 | letras, nomes |
| 🐵 | letras, nomes |
| 🐰 | nomes, primeiros-passos |
| 🧀 | letras, nomes |
| 🌽 | brincar, nomes |
| 🪥 | dia-a-dia, nomes |
| 🧼 | dia-a-dia, nomes |
| 🛋️ | brincar, nomes |
| 🚲 | dia-a-dia, nomes |
| 🥁 | brincar (figurinha), nomes |
| 📖 | brincar, nomes |
| 🎨 | nomes, primeiros-passos |
| ⛵ | brincar, nomes |
| 💃 | nomes, nomes (figurinha) |
| 🫧 | primeiros-passos, primeiros-passos (figurinha) |
| 🍓 | numeros, primeiros-passos |
| 🎲 | letras, numeros (figurinha) |
| 🐄 | brincar, letras |
| ☕ | dia-a-dia, letras |
| 🌻 | brincar, dia-a-dia |
| 📕 | brincar, dia-a-dia |
| 🛒 | dia-a-dia, dia-a-dia (figurinha) |
| 🚀 | falar (figurinha), letras (figurinha) |
| 📣 | falar, falar (figurinha) |
| 🏡 | letras (figurinha), nomes (figurinha) |
| 🖐️ | dia-a-dia, dia-a-dia (figurinha) |
| 🧹 | dia-a-dia, dia-a-dia (figurinha) |
| 🙈 | brincar, brincar (figurinha) |
| 😁 | falar |
| 😗 | falar |
| 😛 | falar |
| 👅 | falar |
| 🐡 | falar |
| 🐺 | falar |
| 🐍 | falar |
| 🤫 | falar |
| 👋 | falar |
| 🙋 | falar |
| ➕ | falar |
| 🤲 | falar |
| 🎁 | falar |
| 👍 | falar |
| 🙅 | falar |
| 👵 | falar |
| 🐮 | nomes |
| 👗 | nomes |
| 📺 | nomes |
| 🩴 | nomes |
| 🥤 | nomes |
| 🍊 | nomes |
| 🥕 | nomes |
| 🚚 | nomes |
| 🧢 | nomes |
| 🚪 | nomes |
| 🚿 | nomes |
| 🪑 | nomes |
| 🚽 | nomes |
| 🥄 | nomes |
| 🔑 | nomes |
| ⏰ | nomes |
| 🚂 | nomes |
| 👖 | nomes |
| 🧥 | nomes |
| 👓 | nomes |
| 🧤 | nomes |
| 🩳 | nomes |
| 🎒 | nomes |
| ✂️ | nomes |
| 🚑 | nomes |
| 🏃 | nomes |
| 😂 | nomes |
| 🚴 | nomes |
| 😢 | nomes |
| 🛀 | nomes |
| 🏊 | nomes |
| ⭐ | primeiros-passos |
| 🦋 | primeiros-passos |
| 🐥 | primeiros-passos |
| 🍐 | primeiros-passos |
| 🏝️ | letras |
| 🦭 | letras |
| 🦛 | letras |
| 🐊 | letras |
| 🥝 | letras |
| 🚢 | letras |
| 🐭 | letras |
| 🍅 | letras |
| 🧇 | letras |
| 🍜 | letras |
| 🦓 | letras |
| 🌰 | dia-a-dia |
| 🌱 | dia-a-dia |
| 🐣 | dia-a-dia |
| 👃 | dia-a-dia |
| 👂 | dia-a-dia |
| 👁️ | dia-a-dia |
| 🦶 | dia-a-dia |
| ✋ | dia-a-dia |
| 🍭 | dia-a-dia |
| 🍔 | dia-a-dia |
| 🧻 | dia-a-dia |
| 🗑️ | dia-a-dia |
| 📦 | dia-a-dia |
| 🧺 | dia-a-dia |
| 👞 | dia-a-dia |
| 🏖️ | dia-a-dia |
| 📄 | dia-a-dia |
| 🍬 | dia-a-dia |
| 🍦 | dia-a-dia |
| 🛴 | dia-a-dia |
| 🏪 | dia-a-dia |
| 🏫 | dia-a-dia |
| 🎠 | dia-a-dia |
| 🏥 | dia-a-dia |
| 🪴 | brincar |
| 🐚 | brincar |
| 🦀 | brincar |
| 🍳 | brincar |
| 🕯️ | falar |
| 💬 | falar |
| 🦜 | falar (figurinha) |
| 🐕 | nomes (figurinha) |
| ✨ | primeiros-passos |
| 🌈 | primeiros-passos (figurinha) |
| 💛 | primeiros-passos (figurinha) |
| 🐈 | letras (figurinha) |
| 🐙 | numeros (figurinha) |
| 🐠 | numeros (figurinha) |
| 📚 | brincar (figurinha) |
| 🎵 | brincar |
