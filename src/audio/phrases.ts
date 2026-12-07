/**
 * Catálogo de frases faladas pelo app.
 *
 * Cada frase tem um texto (usado no TTS e mostrado na tela) e o caminho do
 * arquivo gravado por voz humana (em `public/audio/`). Enquanto o arquivo não
 * existir, o serviço de voz usa a síntese de fala do navegador (pt-BR).
 *
 * `{nome}` é trocado pelo apelido da criança no TTS. A versão gravada é
 * gravada SEM o nome (ver ASSETS-PENDENTES.md).
 *
 * Regra: frases curtas (até ~6 palavras), palavras do dia a dia.
 */
export type Phrase = { text: string; file: string };

const p = (text: string, file: string): Phrase => ({ text, file });

/** Frases de apoio ao acerto (sorteadas sem repetir a anterior). */
export const ACERTO: Phrase[] = [
  p('Parabéns!', 'feedback/acerto_01.mp3'),
  p('Muito bem!', 'feedback/acerto_02.mp3'),
  p('Você conseguiu!', 'feedback/acerto_03.mp3'),
  p('Isso mesmo!', 'feedback/acerto_04.mp3'),
  p('Que demais!', 'feedback/acerto_05.mp3'),
  p('Arrasou, {nome}!', 'feedback/acerto_06.mp3'),
  p('Você é muito esperto!', 'feedback/acerto_07.mp3'),
  p('Uhuu, acertou!', 'feedback/acerto_08.mp3'),
  p('Mandou bem!', 'feedback/acerto_09.mp3'),
  p('Estou orgulhosa de você!', 'feedback/acerto_10.mp3'),
  p('Muito bem, {nome}!', 'feedback/acerto_11.mp3'),
  // Variante feminina: o app escolhe pela opção "Como a voz fala com a criança".
  p('Você é muito esperta!', 'feedback/acerto_07a.mp3'),
];

/** Acolhimento no 1º erro (sorteado sem repetir a anterior). */
export const ERRO_1: Phrase[] = [
  p('Ahh, quase! Tente de novo!', 'feedback/quase_01.mp3'),
  p('Ops! Vamos tentar outra vez?', 'feedback/quase_02.mp3'),
  p('Tudo bem, você consegue!', 'feedback/quase_03.mp3'),
  p('Hmm, olha de novo com calma.', 'feedback/quase_04.mp3'),
  p('Errar faz parte! Tenta de novo.', 'feedback/quase_05.mp3'),
];

export const FRASES = {
  dicaBrilho: p('Olha essa aqui brilhando!', 'feedback/dica_brilho.mp3'),
  demonstracao: p('Olha! É esta aqui. Toque nela!', 'feedback/demonstracao.mp3'),
  aprendeu: p('Isso! Agora você aprendeu!', 'feedback/aprendeu.mp3'),
  tresSeguidos: p('Três seguidos! Que festa!', 'feedback/tres_seguidos.mp3'),

  oiCrianca: p('Oi, {nome}! Vamos brincar?', 'geral/oi_crianca.mp3'),
  quemVaiJogar: p('Quem vai jogar? Toque em você!', 'geral/quem_vai_jogar.mp3'),
  semCriancas: p('Oi! Chame um adulto para começar.', 'geral/chame_adulto.mp3'),
  escolhaLugar: p('Escolha um lugar para brincar!', 'geral/escolha_lugar.mp3'),
  escolhaFase: p('Toque na parada que brilha!', 'geral/escolha_fase.mp3'),
  primeiroEsta: p('Primeiro, vamos nesta aqui!', 'geral/primeiro_esta.mp3'),

  fimSessao: p('Você terminou! Que orgulho!', 'sessao/fim_sessao.mp3'),
  ganhouFigurinha: p('Você ganhou uma figurinha!', 'sessao/ganhou_figurinha.mp3'),
  jogarMais: p('Jogar mais', 'sessao/jogar_mais.mp3'),
  descansar: p('Descansar', 'sessao/descansar.mp3'),
  horaDescansar: p('Hora de descansar! Até amanhã!', 'sessao/hora_descansar.mp3'),
  ateLogo: p('Que bom brincar com você! Até logo!', 'sessao/ate_logo.mp3'),
  voltarMundo: p('Voltar ao mundo', 'sessao/voltar_mundo.mp3'),

  minhaColecao: p('Minha coleção de figurinhas!', 'colecao/minha_colecao.mp3'),
  diasQueBrinquei: p('Os dias em que eu brinquei!', 'colecao/dias_brinquei.mp3'),

  tracarComece: p('Comece na bolinha verde.', 'atividades/tracar_comece.mp3'),
  tracarSiga: p('Siga o caminho com o dedo.', 'atividades/tracar_siga.mp3'),
  sequenciaPrimeiro: p('O que vem primeiro?', 'atividades/sequencia_primeiro.mp3'),
  sequenciaDepois: p('E depois?', 'atividades/sequencia_depois.mp3'),
  contarAgora: p('Agora toque no número.', 'atividades/contar_agora.mp3'),
  toqueLivreFim: p('Que divertido!', 'atividades/toque_livre_fim.mp3'),

  memoriaOlhe: p('Olhe bem as figuras!', 'atividades/memoria_olhe.mp3'),
  memoriaPar: p('Achou o par!', 'atividades/memoria_par.mp3'),
  memoriaDiferentes: p('São diferentes! Tente outra.', 'atividades/memoria_diferentes.mp3'),
  separarQualCesta: p('Em qual cesta?', 'atividades/separar_qual_cesta.mp3'),

  quebraCabecaOnde: p('Onde fica esta peça?', 'atividades/quebra_cabeca_onde.mp3'),
  escondeOlha: p('Olha quem está aqui!', 'atividades/esconde_olha.mp3'),
  escondeVai: p('Vai se esconder!', 'atividades/esconde_vai.mp3'),
  escondeTrocou: p('Olha! Trocaram de lugar!', 'atividades/esconde_trocou.mp3'),
  escondeAquiNao: p('Aqui não está. Tente outro!', 'atividades/esconde_aqui_nao.mp3'),
  pregadorOnde: p('Onde prende este pregador?', 'atividades/pregador_onde.mp3'),
  vestirAntes: p('Hmm, antes vem outra roupa.', 'atividades/vestir_antes.mp3'),
} as const satisfies Record<string, Phrase>;

export type PhraseKey = keyof typeof FRASES;

/** Fala (lugar "Vamos falar" e "Agora fale!"). */
export const FALA = {
  suaVez: p('Sua vez!', 'fala/sua_vez.mp3'),
  escuto: p('Estou ouvindo!', 'fala/estou_ouvindo.mp3'),
  maisUmPouco: p('Isso! Mais um pouquinho!', 'fala/mais_um_pouco.mp3'),
  agoraFale: p('Agora fale comigo!', 'fala/agora_fale.mp3'),
  euFiz: p('Eu fiz!', 'fala/eu_fiz.mp3'),
  euFalei: p('Eu falei!', 'fala/eu_falei.mp3'),
  /** Vez da criança: fala tocando uma bolinha por sílaba (ou uma figura por palavra). */
  faleToque: p('Fale e toque as bolinhas!', 'fala/fale_toque.mp3'),
  faleToquePalavras: p('Fale e toque cada figura!', 'fala/fale_toque_figuras.mp3'),
  pular: p('Depois', 'fala/depois.mp3'),
  conseguiu: p('Conseguiu', 'fala/conseguiu.mp3'),
  comAjuda: p('Com ajuda', 'fala/com_ajuda.mp3'),
  aindaNao: p('Ainda não', 'fala/ainda_nao.mp3'),
} as const satisfies Record<string, Phrase>;

/** Boca esperta: como o app pede cada movimento da boca. */
export const BOCA = {
  beijo: p('Beijo!', 'fala/boca_beijo.mp3'),
  sorriso: p('Sorriso!', 'fala/boca_sorriso.mp3'),
  'lingua-fora': p('Língua para fora!', 'fala/boca_lingua_fora.mp3'),
  'lingua-cima': p('Língua para cima!', 'fala/boca_lingua_cima.mp3'),
  'lingua-lados': p('Língua para os lados!', 'fala/boca_lingua_lados.mp3'),
  bochecha: p('Bochecha cheia de ar!', 'fala/boca_bochecha.mp3'),
  estalo: p('Cloc, cloc!', 'fala/boca_estalo.mp3'),
  'boca-aberta': p('Boca bem aberta!', 'fala/boca_aberta.mp3'),
  'bico-sorriso': p('Bico, sorriso!', 'fala/boca_bico_sorriso.mp3'),
} as const satisfies Record<string, Phrase>;

/** Movimentos da música e dança (a criança imita o que a Bia faz). */
export const DANCA = {
  palmas: p('Bata palmas!', 'atividades/danca_palmas.mp3'),
  bracos: p('Mãos para cima!', 'atividades/danca_bracos.mp3'),
  pular: p('Pule bem alto!', 'atividades/danca_pular.mp3'),
  girar: p('Dê uma voltinha!', 'atividades/danca_girar.mp3'),
  pe: p('Bata o pé!', 'atividades/danca_pe.mp3'),
  cabeca: p('Balance a cabeça!', 'atividades/danca_cabeca.mp3'),
  barriga: p('Mexa a barriguinha!', 'atividades/danca_barriga.mp3'),
} as const satisfies Record<string, Phrase>;

/** Conquistas: só positivas, nunca se perdem (ver src/engine/achievements.ts). */
export const CONQUISTAS = {
  primeiraEstrela: p('Primeira estrela!', 'conquistas/primeira_estrela.mp3'),
  primeiraFigurinha: p('Primeira figurinha!', 'conquistas/primeira_figurinha.mp3'),
  cincoSessoes: p('Brincou até o fim 5 vezes!', 'conquistas/cinco_sessoes.mp3'),
  primeiroTracado: p('Primeiro traçado!', 'conquistas/primeiro_tracado.mp3'),
  contouAte10: p('Contou até 10!', 'conquistas/contou_ate_10.mp3'),
  dezPalavras: p('Leu 10 palavras!', 'conquistas/dez_palavras.mp3'),
  trilhaCompleta: p('Completou uma trilha inteira!', 'conquistas/trilha_completa.mp3'),
  dezDias: p('Brincou em 10 dias!', 'conquistas/dez_dias.mp3'),
  cemEstrelas: p('100 estrelas!', 'conquistas/cem_estrelas.mp3'),
  novaConquista: p('Conquista nova!', 'conquistas/nova_conquista.mp3'),
} as const satisfies Record<string, Phrase>;

/** Frases da coleção e do calendário. */
/** Baú de surpresas, fazendinha, desenho, músicas e prancha (lugares extras). */
export const EXTRAS = {
  treinoHoje: p('Treino de hoje!', 'extras/treino_hoje.mp3'),
  temBau: p('Tem um baú para você!', 'extras/tem_bau.mp3'),
  toqueBau: p('Toque no baú!', 'extras/toque_bau.mp3'),
  amigoNovo: p('Um amigo novo!', 'extras/amigo_novo.mp3'),
  meusAmigos: p('Meus amigos!', 'extras/meus_amigos.mp3'),
  toqueAmigo: p('Toque num amigo!', 'extras/toque_amigo.mp3'),
  maisEstrelas: p('Mais estrelas, mais amigos!', 'extras/mais_estrelas.mp3'),
  desenhar: p('Vamos desenhar!', 'extras/desenhar.mp3'),
  escolhaCor: p('Escolha uma cor!', 'extras/escolha_cor.mp3'),
  pintar: p('Toque para pintar!', 'extras/pintar.mp3'),
  guardei: p('Guardei seu desenho!', 'extras/guardei.mp3'),
  pincel: p('Pincel!', 'extras/pincel.mp3'),
  balde: p('Balde de tinta!', 'extras/balde.mp3'),
  borracha: p('Borracha!', 'extras/borracha.mp3'),
  carimbo: p('Carimbo!', 'extras/carimbo.mp3'),
  desfazer: p('Desfazer!', 'extras/desfazer.mp3'),
  outroDesenho: p('Outro desenho!', 'extras/outro_desenho.mp3'),
  folhaBranca: p('Folha em branco!', 'extras/folha_branca.mp3'),
  cantar: p('Vamos cantar!', 'extras/cantar.mp3'),
  escolhaMusica: p('Escolha uma música!', 'extras/escolha_musica.mp3'),
  canteJunto: p('Cante junto comigo!', 'extras/cante_junto.mp3'),
  prancha: p('Fale com figuras!', 'extras/prancha.mp3'),
  toqueFigura: p('Toque nas figuras!', 'extras/toque_figura.mp3'),
  maisUma: p('Mais uma e acabou!', 'extras/mais_uma.mp3'),
  rotina: p('Minha rotina!', 'extras/rotina.mp3'),
  agora: p('Agora:', 'extras/agora.mp3'),
  depois: p('Depois:', 'extras/depois.mp3'),
  feito: p('Feito! Muito bem!', 'extras/feito.mp3'),
  rotinaPronta: p('Tudo feito hoje!', 'extras/rotina_pronta.mp3'),
};

export const COLECAO = {
  brinqueParaGanhar: p('Brinque para ganhar mais!', 'colecao/brinque_para_ganhar.mp3'),
  voceBrincouEm: p('Você brincou em', 'colecao/voce_brincou_em.mp3'),
  dias: p('dias!', 'colecao/dias.mp3'),
  umDia: p('Você brincou 1 dia!', 'colecao/um_dia.mp3'),
  minhasEstrelas: p('Minhas estrelas!', 'colecao/minhas_estrelas.mp3'),
} as const satisfies Record<string, Phrase>;

/** Números falados ao contar (cada toque fala o próximo número). */
export const NUMEROS_FALADOS = [
  'zero',
  'um',
  'dois',
  'três',
  'quatro',
  'cinco',
  'seis',
  'sete',
  'oito',
  'nove',
  'dez',
  'onze',
  'doze',
  'treze',
  'catorze',
  'quinze',
  'dezesseis',
  'dezessete',
  'dezoito',
  'dezenove',
  'vinte',
] as const;

export function numeroFalado(n: number): Phrase {
  const text = NUMEROS_FALADOS[n] ?? String(n);
  return p(text, `numeros/${String(n).padStart(2, '0')}.mp3`);
}

/** Troca `{nome}` pelo apelido (ou remove com elegância se não houver). */
export function fillName(text: string, nome?: string): string {
  if (nome && nome.trim()) return text.replaceAll('{nome}', nome.trim());
  return text.replace(/,?\s*\{nome\}/g, '').replace(/\s+!/g, '!');
}
