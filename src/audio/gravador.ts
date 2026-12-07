/**
 * Gravador curto para a VOZ DO ADULTO (treino da fono): grava uma palavra,
 * no máximo `MAX_MS`, e devolve o áudio. Usado só na área dos pais; a
 * gravação fica no aparelho (`data/vozAdulto.ts`). A voz da criança nunca é
 * gravada (ver `mic.ts`).
 */
export const MAX_MS = 4000;

export function podeGravar(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.MediaRecorder !== 'undefined' &&
    !!navigator.mediaDevices?.getUserMedia
  );
}

function tipoPreferido(): string | undefined {
  const tipos = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
  return tipos.find((t) => MediaRecorder.isTypeSupported?.(t));
}

export type Gravacao = { parar: () => void; pronto: Promise<Blob | null> };

/** Começa a gravar. `pronto` resolve com o áudio (ou null se o navegador não deixou). */
export async function gravar(): Promise<Gravacao | null> {
  if (!podeGravar()) return null;
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true },
    });
  } catch {
    return null;
  }
  const tipo = tipoPreferido();
  const rec = new MediaRecorder(stream, tipo ? { mimeType: tipo } : undefined);
  const partes: Blob[] = [];
  rec.ondataavailable = (e) => e.data.size && partes.push(e.data);
  const pronto = new Promise<Blob | null>((resolve) => {
    rec.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      resolve(partes.length ? new Blob(partes, { type: rec.mimeType || tipo || 'audio/webm' }) : null);
    };
    rec.onerror = () => {
      stream.getTracks().forEach((t) => t.stop());
      resolve(null);
    };
  });
  const parar = () => rec.state !== 'inactive' && rec.stop();
  rec.start();
  setTimeout(parar, MAX_MS);
  return { parar, pronto };
}
