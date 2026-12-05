/**
 * Onde fica a gravação de cada fala que vem do conteúdo (nomes, palavras).
 * Sem imports: também é lido por scripts/lista-assets.mjs (Node).
 * Enquanto o arquivo não existir, a voz do navegador fala o texto.
 */
type Spoken = { text: string; file: string };

export function slug(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

export const trailSpeech = (t: { id: string; speak: string }): Spoken => ({
  text: t.speak,
  file: `trilhas/${t.id}.mp3`,
});

export const phaseSpeech = (trailId: string, p: { id: string; name: string }): Spoken => ({
  text: p.name,
  file: `fases/${trailId}_${p.id}.mp3`,
});

export const stickerSpeech = (s: { id: string; name: string }): Spoken => ({
  text: s.name,
  file: `figurinhas/${s.id}.mp3`,
});

/** Comemoração depois do acerto. `celebrateAudio` reaproveita uma gravação (ex.: o nome da palavra). */
export const celebrateSpeech = (a: { id: string; celebrate: string; celebrateAudio?: string }): Spoken => ({
  text: a.celebrate,
  file: a.celebrateAudio ?? `atividades/${a.id}_comemora.mp3`,
});

/** Palavras ditas sozinhas (ex.: cenas da sequência "acordar", "café", nomes do vocabulário). */
export const wordSpeech = (text: string): Spoken => ({ text, file: `palavras/${slug(text)}.mp3` });

/** Nome de uma palavra do vocabulário, dito com entusiasmo ("Bola!"). Mesmo arquivo de `wordSpeech`. */
export const nameSpeech = (word: string): Spoken => ({
  text: `${word.charAt(0).toUpperCase()}${word.slice(1)}!`,
  file: `palavras/${slug(word)}.mp3`,
});

/** Frase da página do livrinho, lida antes da pergunta. */
export const storySpeech = (a: { id: string; scene: { story: string } }): Spoken => ({
  text: a.scene.story,
  file: `atividades/${a.id}_historia.mp3`,
});

/** Bichinho da fazendinha dizendo o próprio som ("A vaca faz muuu!"). */
export const amigoSpeech = (a: { id: string; nome: string; artigo: string; som: string }): Spoken => ({
  text: `${a.artigo === 'a' ? 'A' : 'O'} ${a.nome} faz ${a.som}!`,
  file: `amigos/${a.id}.mp3`,
});

/** Nome da música do lugar "Cantar". */
export const cantigaSpeech = (c: { id: string; nome: string }): Spoken => ({
  text: `${c.nome}!`,
  file: `cantigas/${c.id}.mp3`,
});

/** Figura ou categoria da prancha de comunicação (frase curta: "Quero", "Água"). */
/** Passo da "Minha rotina". */
export const rotinaSpeech = (p: { id: string; texto: string }): Spoken => ({
  text: `${p.texto}!`,
  file: `rotina/${p.id}.mp3`,
});

export const pranchaSpeech = (texto: string): Spoken => ({ text: texto, file: `prancha/${slug(texto)}.mp3` });
