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

export const celebrateSpeech = (a: { id: string; celebrate: string }): Spoken => ({
  text: a.celebrate,
  file: `atividades/${a.id}_comemora.mp3`,
});

/** Palavras ditas sozinhas (ex.: cenas da sequência "acordar", "café"). */
export const wordSpeech = (text: string): Spoken => ({ text, file: `palavras/${slug(text)}.mp3` });
