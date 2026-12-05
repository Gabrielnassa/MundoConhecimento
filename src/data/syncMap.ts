/**
 * Conversão entre os registros locais (IndexedDB, camelCase) e as linhas do
 * Supabase (snake_case). Funções puras, testadas em sync.test.ts.
 */
import type { SkillProgress } from '@/engine/adaptation';
import type {
  Attempt,
  Child,
  ChildSettings,
  Classroom,
  Consent,
  Reward,
  Session,
  SpeechTrial,
  SusResponse,
} from './types';

type Row = Record<string, unknown>;

export const childToRow = (c: Child): Row => ({
  id: c.id,
  guardian_id: c.guardianId,
  nickname: c.nickname,
  avatar: c.avatar,
  age_band: c.ageBand,
  tratamento: c.tratamento,
  pseudonym: c.pseudonym,
  demo: c.demo ?? false,
  created_at: c.createdAt,
  updated_at: c.updatedAt,
});

export const childFromRow = (r: Row): Child => ({
  id: String(r.id),
  guardianId: (r.guardian_id as string | null) ?? null,
  nickname: String(r.nickname),
  avatar: String(r.avatar),
  ageBand: r.age_band as Child['ageBand'],
  tratamento: r.tratamento as Child['tratamento'],
  pseudonym: String(r.pseudonym),
  demo: Boolean(r.demo),
  createdAt: String(r.created_at),
  updatedAt: String(r.updated_at),
  synced: 1,
});

export const settingsToRow = ({ childId, updatedAt, synced: _s, ...data }: ChildSettings): Row => ({
  child_id: childId,
  data,
  updated_at: updatedAt,
});

export const settingsFromRow = (r: Row): ChildSettings =>
  ({
    ...(r.data as object),
    childId: String(r.child_id),
    updatedAt: String(r.updated_at),
    synced: 1,
  }) as ChildSettings;

export const sessionToRow = (s: Session): Row => ({
  id: s.id,
  child_id: s.childId,
  trail: s.trail,
  phase_id: s.phaseId,
  started_at: s.startedAt,
  ended_at: s.endedAt,
  planned_count: s.plannedCount,
  activity_ids: s.activityIds,
  completed_count: s.completedCount,
  status: s.status,
  abandoned_at_index: s.abandonedAtIndex,
  abandoned_activity_id: s.abandonedActivityId,
});

export const sessionFromRow = (r: Row): Session => ({
  id: String(r.id),
  childId: String(r.child_id),
  trail: r.trail as Session['trail'],
  phaseId: String(r.phase_id),
  startedAt: String(r.started_at),
  endedAt: (r.ended_at as string | null) ?? null,
  plannedCount: Number(r.planned_count),
  activityIds: (r.activity_ids as string[]) ?? [],
  completedCount: Number(r.completed_count),
  status: r.status as Session['status'],
  abandonedAtIndex: (r.abandoned_at_index as number | null) ?? null,
  abandonedActivityId: (r.abandoned_activity_id as string | null) ?? null,
  synced: 1,
});

export const attemptToRow = (a: Attempt): Row => ({
  id: a.id,
  session_id: a.sessionId,
  child_id: a.childId,
  activity_id: a.activityId,
  activity_type: a.activityType,
  skill: a.skill,
  trail: a.trail,
  support_level: a.supportLevel,
  result: a.result,
  errors_before_correct: a.errorsBeforeCorrect,
  response_time_ms: Math.round(a.responseTimeMs),
  review: a.review,
  created_at: a.createdAt,
});

export const attemptFromRow = (r: Row): Attempt => ({
  id: String(r.id),
  sessionId: String(r.session_id),
  childId: String(r.child_id),
  activityId: String(r.activity_id),
  activityType: String(r.activity_type),
  skill: String(r.skill),
  trail: r.trail as Attempt['trail'],
  supportLevel: Number(r.support_level),
  result: r.result as Attempt['result'],
  errorsBeforeCorrect: Number(r.errors_before_correct),
  responseTimeMs: Number(r.response_time_ms),
  review: Boolean(r.review),
  createdAt: String(r.created_at),
  synced: 1,
});

export const speechToRow = (t: SpeechTrial): Row => ({
  id: t.id,
  session_id: t.sessionId,
  child_id: t.childId,
  activity_id: t.activityId,
  kind: t.kind,
  skill: t.skill,
  trail: t.trail,
  support_level: t.supportLevel,
  target: t.target,
  phonemes: t.phonemes,
  source: t.source,
  mic_on: t.micOn,
  sound_ms: t.soundMs,
  longest_ms: t.longestMs,
  voiced_ms: t.voicedMs,
  bursts: t.bursts,
  rating: t.rating,
  created_at: t.createdAt,
});

const numOrNull = (v: unknown) => (v === null || v === undefined ? null : Number(v));

export const speechFromRow = (r: Row): SpeechTrial => ({
  id: String(r.id),
  sessionId: String(r.session_id),
  childId: String(r.child_id),
  activityId: String(r.activity_id),
  kind: String(r.kind),
  skill: String(r.skill),
  trail: r.trail as SpeechTrial['trail'],
  supportLevel: Number(r.support_level),
  target: String(r.target),
  phonemes: Array.isArray(r.phonemes) ? r.phonemes.map(String) : [],
  source: r.source === 'microfone' ? 'microfone' : 'toque',
  micOn: Boolean(r.mic_on),
  soundMs: numOrNull(r.sound_ms),
  longestMs: numOrNull(r.longest_ms),
  voicedMs: numOrNull(r.voiced_ms),
  bursts: numOrNull(r.bursts),
  rating: (r.rating as SpeechTrial['rating']) ?? null,
  createdAt: String(r.created_at),
  synced: 1,
});

export const progressToRow = ({ childId, skill, synced: _s, ...data }: SkillProgress): Row => ({
  child_id: childId,
  skill,
  data,
});

export const progressFromRow = (r: Row): SkillProgress =>
  ({
    ...(r.data as object),
    childId: String(r.child_id),
    skill: String(r.skill),
    synced: 1,
  }) as SkillProgress;

export const rewardToRow = (w: Reward): Row => ({
  id: w.id,
  child_id: w.childId,
  kind: w.kind,
  ref: w.ref,
  created_at: w.createdAt,
});

export const rewardFromRow = (r: Row): Reward => ({
  id: String(r.id),
  childId: String(r.child_id),
  kind: r.kind as Reward['kind'],
  ref: String(r.ref),
  createdAt: String(r.created_at),
  synced: 1,
});

export const consentToRow = (c: Consent): Row => ({
  id: c.id,
  guardian_id: c.guardianId,
  version: c.version,
  accepted_at: c.acceptedAt,
  research: c.research,
});

export const consentFromRow = (r: Row): Consent => ({
  id: String(r.id),
  guardianId: String(r.guardian_id),
  version: String(r.version),
  acceptedAt: String(r.accepted_at),
  research: Boolean(r.research),
  synced: 1,
});

export const classroomToRow = (c: Classroom): Row => ({
  id: c.id,
  teacher_id: c.teacherId,
  name: c.name,
  invite_code: c.inviteCode,
  assigned_trails: c.assignedTrails,
  created_at: c.createdAt,
});

export const classroomFromRow = (r: Row, childIds: string[]): Classroom => ({
  id: String(r.id),
  teacherId: String(r.teacher_id),
  name: String(r.name),
  inviteCode: String(r.invite_code),
  assignedTrails: (r.assigned_trails as Classroom['assignedTrails']) ?? [],
  childIds,
  createdAt: String(r.created_at),
  synced: 1,
});

export const susToRow = (s: SusResponse): Row => ({
  id: s.id,
  respondent_role: s.respondentRole,
  answers: s.answers,
  score: s.score,
  created_at: s.createdAt,
});
