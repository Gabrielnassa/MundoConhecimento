import { voice } from '@/audio/voice';
import type { Activity } from '@/content/schema';

/** Áudio gravado do enunciado: `prompt.audio` ou, por convenção, `atividades/<id>.mp3`. */
export function promptPhrase(a: Activity) {
  return { text: a.prompt.text, file: a.prompt.audio ?? `atividades/${a.id}.mp3` };
}

export function speakPrompt(a: Activity) {
  return voice.speak(promptPhrase(a));
}

/** Tempo sem resposta até a dica do nível 1 aparecer (dica por atraso). */
export const HINT_DELAY_MS = 6000;
