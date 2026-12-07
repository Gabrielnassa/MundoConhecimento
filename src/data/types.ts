import { TRAIL_IDS, type TrailId } from '@/content/schema';
import type { Tratamento } from '@/engine/feedback';
import type { PlanoFala } from '@/engine/treino';
import type { AttemptResult, SpeechOutcome } from '@/engine/types';

export type { SkillProgress } from '@/engine/adaptation';

/** 0 = ainda não enviado ao Supabase; 1 = sincronizado. */
export type Synced = 0 | 1;

export const AGE_BANDS = ['4-5', '6-7', '8-10', 'outra'] as const;
export type AgeBand = (typeof AGE_BANDS)[number];

export type Child = {
  id: string;
  /** Apelido (nunca exigimos nome completo). */
  nickname: string;
  avatar: string;
  ageBand: AgeBand;
  /** Como a voz fala com a criança (concordância de gênero). */
  tratamento: Tratamento;
  /** Código pseudônimo usado no CSV de pesquisa (ex.: C-7F3K). */
  pseudonym: string;
  guardianId: string | null;
  /** Perfil de demonstração: fica fora da exportação de pesquisa. */
  demo?: boolean;
  createdAt: string;
  updatedAt: string;
  synced: Synced;
};

export type ChildSettings = {
  childId: string;
  activitiesPerSession: number; // 3–10
  maxOptions: 2 | 3 | 4;
  trailsEnabled: TrailId[];
  /** Trilhas que o adulto já conhecia; trilha nova (lançada depois) entra ligada. */
  trailsKnown?: TrailId[];
  /** Limite diário em minutos (null = sem limite). */
  dailyLimitMin: number | null;
  fontScale: 1 | 1.15 | 1.3;
  highContrast: boolean;
  voiceOn: boolean;
  /** Multiplicador da velocidade da voz (0,8 devagar · 1 normal · 1,15 rápido). */
  voiceRate: number;
  volume: number; // 0–1
  musicOn: boolean;
  /** Musiquinha a cada acerto (desligada: só um "plim"). */
  jinglesOn?: boolean;
  /** Confete na comemoração. */
  confettiOn?: boolean;
  reducedMotion: boolean;
  /** Exigir toque em "Próxima" em vez de avançar sozinho. */
  requireNextTap: boolean;
  /** Libera todas as fases do mapa (útil para o professor). */
  unlockAllPhases: boolean;
  /**
   * Microfone SÓ no aparelho (sopro, volume e duração do som; nada é gravado
   * nem enviado). Desligado até o adulto ligar e o navegador autorizar.
   */
  micOn?: boolean;
  /** "Agora fale!" depois dos acertos nos outros lugares. */
  speechFollowUp?: boolean;
  /** Espelho nos exercícios de boca: câmera da frente só na tela (nada é gravado). */
  mirrorOn?: boolean;
  /** Modo fono: o adulto marca como foi cada tentativa de fala. */
  fonoMode?: boolean;
  /** Sons em foco escolhidos pela fono (ex.: ["p", "m", "a"]). Vazio = sequência padrão. */
  speechTargets?: string[];
  /** Passos da "Minha rotina" (ids de `content/rotina.ts`), escolhidos pelo adulto. */
  routine?: string[];
  /** Treino da fono: exercícios, palavras próprias, repetições e dias (`engine/treino.ts`). */
  speechPlan?: PlanoFala;
  updatedAt: string;
  synced: Synced;
};

export type SessionStatus = 'em_andamento' | 'concluida' | 'abandonada';

export type Session = {
  id: string;
  childId: string;
  trail: TrailId;
  phaseId: string;
  startedAt: string;
  endedAt: string | null;
  plannedCount: number;
  /** Atividades planejadas, em ordem (para saber onde a sessão foi abandonada). */
  activityIds: string[];
  completedCount: number;
  status: SessionStatus;
  abandonedAtIndex: number | null;
  abandonedActivityId: string | null;
  synced: Synced;
};

export type Attempt = {
  id: string;
  sessionId: string;
  childId: string;
  activityId: string;
  activityType: string;
  skill: string;
  trail: TrailId;
  supportLevel: number;
  result: AttemptResult;
  errorsBeforeCorrect: number;
  responseTimeMs: number;
  review: boolean;
  createdAt: string;
  synced: Synced;
};

/**
 * Tentativa de fala (exercícios do lugar "Falar" e "Agora fale!").
 * Guarda só números e o alvo do treino: nenhum som é gravado.
 */
export type SpeechTrial = SpeechOutcome & {
  id: string;
  sessionId: string;
  childId: string;
  activityId: string;
  /** Tipo do exercício (blow, sound, syllables, say-word, phrase, mouth) ou "fale-agora". */
  kind: string;
  skill: string;
  trail: TrailId;
  supportLevel: number;
  /** O microfone estava ligado nas configurações? */
  micOn: boolean;
  createdAt: string;
  synced: Synced;
};

/** Desenho da criança (lugar "Desenhar"). Fica só no aparelho: não sincroniza. */
export type Drawing = {
  id: string;
  childId: string;
  /** Imagem JPEG (data URL), no máximo ~800 px de largura. */
  image: string;
  createdAt: string;
};

export type Reward = {
  id: string;
  childId: string;
  kind: 'estrela' | 'figurinha';
  /** Para figurinha: id da figurinha; para estrela: id da sessão. */
  ref: string;
  createdAt: string;
  synced: Synced;
};

export type Consent = {
  id: string;
  guardianId: string;
  version: string;
  acceptedAt: string;
  /** Aceite separado e opcional: uso dos dados ANÔNIMOS na pesquisa do TCC. */
  research: boolean;
  synced: Synced;
};

export type Classroom = {
  id: string;
  name: string;
  teacherId: string | null;
  inviteCode: string;
  childIds: string[];
  assignedTrails: TrailId[];
  createdAt: string;
  synced: Synced;
};

export type SusResponse = {
  id: string;
  respondentRole: 'responsavel' | 'professor' | 'outro';
  /** 10 respostas de 1 a 5. */
  answers: number[];
  score: number;
  createdAt: string;
  synced: Synced;
};

export function defaultSettings(childId: string): ChildSettings {
  return {
    childId,
    activitiesPerSession: 5,
    maxOptions: 4,
    trailsEnabled: [...TRAIL_IDS],
    trailsKnown: [...TRAIL_IDS],
    dailyLimitMin: null,
    fontScale: 1,
    highContrast: false,
    voiceOn: true,
    voiceRate: 1,
    volume: 0.8,
    musicOn: false,
    jinglesOn: true,
    confettiOn: true,
    reducedMotion: false,
    requireNextTap: false,
    unlockAllPhases: false,
    micOn: false,
    speechFollowUp: true,
    fonoMode: false,
    speechTargets: [],
    updatedAt: new Date().toISOString(),
    synced: 0,
  };
}

/** Trilhas da primeira versão do app (antes de existir `trailsKnown`). */
const TRILHAS_ORIGINAIS: TrailId[] = ['primeiros-passos', 'letras', 'numeros', 'dia-a-dia'];

/**
 * Completa configurações salvas por versões antigas: campos novos ganham o
 * padrão e trilhas lançadas depois entram ligadas (sem religar as que o
 * adulto desligou).
 */
export function migrateSettings(childId: string, saved?: Partial<ChildSettings>): ChildSettings {
  const s = { ...defaultSettings(childId), ...saved };
  if (!saved) return s;
  const known = saved.trailsKnown ?? TRILHAS_ORIGINAIS;
  const novas = TRAIL_IDS.filter((t) => !known.includes(t) && !s.trailsEnabled.includes(t));
  return {
    ...s,
    trailsEnabled: TRAIL_IDS.filter((t) => s.trailsEnabled.includes(t) || novas.includes(t)),
    trailsKnown: [...TRAIL_IDS],
  };
}
