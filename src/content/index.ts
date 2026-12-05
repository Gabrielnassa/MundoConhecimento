/**
 * Carrega e valida o conteúdo. Atividades inválidas são descartadas (com aviso
 * no console) para nunca quebrar o jogo — e o teste `content.test.ts` garante
 * que nenhuma está inválida.
 */
import brincar from './atividades/brincar.json';
import diaADia from './atividades/dia-a-dia.json';
import falar from './atividades/falar.json';
import letras from './atividades/letras.json';
import numeros from './atividades/numeros.json';
import primeirosPassos from './atividades/primeiros-passos.json';
import { gerarNomes } from './nomes';
import trilhas from './trilhas.json';
import vocabulario from './vocabulario.json';
import { Activity, TrailsFile, type Phase, type Trail, type TrailId } from './schema';

/** Trilha "Nomes das coisas": montada do banco de palavras (fases vazias em trilhas.json). */
const nomes = gerarNomes(vocabulario);

export const RAW_ACTIVITY_FILES: Record<TrailId, unknown[]> = {
  falar,
  nomes: nomes.atividades,
  'primeiros-passos': primeirosPassos,
  letras,
  numeros,
  'dia-a-dia': diaADia,
  brincar,
};

function loadActivities(): Activity[] {
  const out: Activity[] = [];
  for (const [trail, list] of Object.entries(RAW_ACTIVITY_FILES)) {
    for (const raw of list) {
      const r = Activity.safeParse(raw);
      if (r.success) out.push(r.data);
      else console.error(`Atividade inválida em ${trail}:`, (raw as { id?: string }).id, r.error.issues);
    }
  }
  return out;
}

export const TRAILS: Trail[] = TrailsFile.parse(
  trilhas.map((t) => (t.id === 'nomes' ? { ...t, phases: nomes.fases } : t)),
);
export const ACTIVITIES: Activity[] = loadActivities();

const byId = new Map(ACTIVITIES.map((a) => [a.id, a]));

export function getTrail(id: string): Trail | undefined {
  return TRAILS.find((t) => t.id === id);
}

export function getPhase(trailId: string, phaseId: string): Phase | undefined {
  return getTrail(trailId)?.phases.find((p) => p.id === phaseId);
}

export function activitiesOfTrail(trailId: string): Activity[] {
  return ACTIVITIES.filter((a) => a.trail === trailId);
}

export function getActivity(id: string): Activity | undefined {
  return byId.get(id);
}

/** Todas as habilidades (para relatórios), na ordem das trilhas e fases. */
export function allSkills(): { trail: Trail; phase: Phase; skill: string }[] {
  return TRAILS.flatMap((trail) =>
    trail.phases.flatMap((phase) => phase.skills.map((skill) => ({ trail, phase, skill }))),
  );
}

/** Nome amigável da habilidade (nome da fase que a contém). */
export function skillName(skill: string): string {
  return allSkills().find((s) => s.skill === skill)?.phase.name ?? skill;
}

export function allStickers() {
  return TRAILS.flatMap((t) => t.phases.map((p) => ({ trail: t, phase: p, sticker: p.sticker })));
}
