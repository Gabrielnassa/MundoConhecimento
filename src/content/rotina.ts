/**
 * "Minha rotina": agenda visual do dia (primeiro → depois), muito usada com
 * crianças autistas e com síndrome de Down para dar previsibilidade e
 * diminuir a ansiedade nas trocas de atividade. O adulto escolhe os passos
 * (em Configurações da criança); a ordem é a do dia, igual à deste catálogo.
 * Sem imports (o script de áudio usa no Node).
 */
export type PassoRotina = { id: string; texto: string; emoji: string };

export const PASSOS_ROTINA: PassoRotina[] = [
  { id: 'acordar', texto: 'Acordar', emoji: '☀️' },
  { id: 'banheiro', texto: 'Ir ao banheiro', emoji: '🚽' },
  { id: 'escovar', texto: 'Escovar os dentes', emoji: '🪥' },
  { id: 'cafe', texto: 'Tomar café', emoji: '🥣' },
  { id: 'vestir', texto: 'Vestir a roupa', emoji: '👕' },
  { id: 'remedio', texto: 'Tomar o remédio', emoji: '💊' },
  { id: 'escola', texto: 'Ir para a escola', emoji: '🏫' },
  { id: 'terapia', texto: 'Ir para a terapia', emoji: '🧑‍⚕️' },
  { id: 'almoco', texto: 'Almoçar', emoji: '🍽️' },
  { id: 'descansar', texto: 'Descansar', emoji: '😌' },
  { id: 'licao', texto: 'Fazer a lição', emoji: '📚' },
  { id: 'brincar', texto: 'Brincar', emoji: '🧸' },
  { id: 'lanche', texto: 'Lanchar', emoji: '🍎' },
  { id: 'tablet', texto: 'Jogar no tablet', emoji: '📱' },
  { id: 'banho', texto: 'Tomar banho', emoji: '🛁' },
  { id: 'jantar', texto: 'Jantar', emoji: '🍲' },
  { id: 'pijama', texto: 'Pôr o pijama', emoji: '🌙' },
  { id: 'historia', texto: 'Ouvir uma história', emoji: '📖' },
  { id: 'dormir', texto: 'Dormir', emoji: '🛏️' },
];

/** Rotina inicial (o adulto muda quando quiser). */
export const ROTINA_PADRAO = [
  'acordar',
  'escovar',
  'cafe',
  'vestir',
  'escola',
  'almoco',
  'brincar',
  'banho',
  'jantar',
  'dormir',
];

/** Os passos escolhidos, na ordem do dia; ids desconhecidos são ignorados. */
export function passosDaRotina(ids: readonly string[]): PassoRotina[] {
  const set = new Set(ids);
  return PASSOS_ROTINA.filter((p) => set.has(p.id));
}

/** Estado do dia: o que já foi feito hoje. Muda de dia → começa de novo. */
export type DiaRotina = { dia: string; feitos: string[] };

export function feitosHoje(estado: DiaRotina | undefined, hoje: string): string[] {
  return estado && estado.dia === hoje ? estado.feitos : [];
}

/** Agora = o primeiro passo ainda não feito; depois = o seguinte. */
export function agoraEDepois(passos: PassoRotina[], feitos: readonly string[]) {
  const faltam = passos.filter((p) => !feitos.includes(p.id));
  return { agora: faltam[0] ?? null, depois: faltam[1] ?? null };
}
