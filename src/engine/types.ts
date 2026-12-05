import type { Activity, ActivityOption, ActivityType, SupportLevel } from '@/content/schema';

/**
 * Resultado de uma atividade (sempre termina em acerto — aprendizagem sem erro):
 *  - correct: acertou de primeira, sem nenhuma ajuda ("acerto sem ajuda");
 *  - correct_with_hint: acertou depois de 1–2 tentativas (recebeu acolhimento,
 *    repetição do enunciado e/ou brilho na resposta) ou esperou a dica do nível 1;
 *  - demonstrated: no 3º erro a mãozinha mostrou a resposta e a criança tocou nela.
 */
export type AttemptResult = 'correct' | 'correct_with_hint' | 'demonstrated';

export type Outcome = {
  result: AttemptResult;
  /** Erros antes do acerto. */
  errors: number;
  responseTimeMs: number;
};

/** Escada de acolhimento ao erro (seção 6.3 do SPEC). */
export type ErrorStage = 'retry' | 'narrow' | 'demonstrate';

/** Atividade já preparada para a sessão (opções cortadas e embaralhadas pelo nível). */
export type PlannedActivity = {
  key: string;
  activity: Activity;
  supportLevel: SupportLevel;
  /** Opções a mostrar (já no nível de suporte). Vazio para tipos sem opções. */
  options: ActivityOption[];
  /** Nível 1: a resposta certa começa a brilhar se a criança esperar (dica por atraso). */
  delayedHint: boolean;
  /** Veio da revisão espaçada (habilidade com acertos com ajuda). */
  review: boolean;
};

export type { SupportLevel };

/**
 * Tipos que não medem acerto: "Fale comigo" (o app não ouve a criança; o adulto
 * e a criança conferem juntos), o jogo da memória (sempre termina em festa) e
 * a dança (a criança imita os movimentos; o app não vê).
 * São gravados como tentativa, mas não mudam o nível nem os percentuais.
 */
const NAO_AVALIADOS: ReadonlySet<string> = new Set<ActivityType>(['say-word', 'memory', 'dance']);

export function isScored(type: string | undefined): boolean {
  return !type || !NAO_AVALIADOS.has(type);
}
