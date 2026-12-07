/**
 * Voz do adulto no treino da fono: a mamãe, o papai ou a fono gravam a
 * palavra própria do treino ("boneca") e a criança ouve essa voz conhecida.
 * Fica **só no aparelho** (store `meta` da IndexedDB, não vai à nuvem) e é
 * apagada junto com a criança (a chave termina com `:<childId>`).
 */
import { usarGravacaoLocal } from '@/audio/voice';
import { arquivoVozAdulto, type PlanoFala } from '@/engine/treino';
import { repo } from './repo';

const chave = (childId: string, id: string) => `vozAdulto:${id}:${childId}`;

/** Maior gravação aceita (uma palavra curta cabe com folga). */
export const MAX_VOZ_BYTES = 400_000;

export async function salvarVozAdulto(childId: string, id: string, blob: Blob): Promise<void> {
  await repo.setMeta(chave(childId, id), blob);
  usarGravacaoLocal(arquivoVozAdulto(childId, id), blob);
}

export async function apagarVozAdulto(childId: string, id: string): Promise<void> {
  await repo.deleteMeta(chave(childId, id));
  usarGravacaoLocal(arquivoVozAdulto(childId, id), null);
}

export async function lerVozAdulto(childId: string, id: string): Promise<Blob | undefined> {
  const v = await repo.getMeta<unknown>(chave(childId, id));
  return v instanceof Blob ? v : undefined;
}

/** Deixa as gravações do treino prontas para tocar (antes da sessão). */
export async function carregarVozesDoTreino(childId: string, plano: PlanoFala | undefined): Promise<void> {
  for (const p of plano?.palavras ?? []) {
    if (!p.temVoz) continue;
    const blob = await lerVozAdulto(childId, p.id);
    usarGravacaoLocal(arquivoVozAdulto(childId, p.id), blob ?? null);
  }
}
