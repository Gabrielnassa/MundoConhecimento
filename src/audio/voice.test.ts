import { pickVoice } from './voice';

const v = (name: string, lang = 'pt-BR', localService = false) =>
  ({ name, lang, localService, default: false, voiceURI: name }) as SpeechSynthesisVoice;

describe('escolha da voz do aparelho (quando não há arquivo de voz)', () => {
  it('prefere voz natural/neural; Google nunca', () => {
    const google = v('Google português do Brasil');
    const maria = v('Microsoft Maria - Portuguese (Brazil)', 'pt-BR', true);
    const francisca = v('Microsoft Francisca Online (Natural) - Portuguese (Brazil)');
    expect(pickVoice([google, maria, francisca])).toBe(francisca);
    expect(pickVoice([google, maria])).toBe(maria);
    expect(pickVoice([google, v('English', 'en-US')])).toBeNull();
    expect(pickVoice([google])).toBeNull();
  });

  it('sem voz em português: nenhuma', () => {
    expect(pickVoice([v('Samantha', 'en-US')])).toBeNull();
  });
});
