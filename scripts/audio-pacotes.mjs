#!/usr/bin/env node
/**
 * Junta os áudios da demonstração em poucos pacotes (`npm run build:demo`).
 *
 * A página hospedada aceita no máximo 512 arquivos; o app tem mais de mil
 * falas. Aqui cada pasta de `audio/` vira um ou mais pacotes `.mp3` de até
 * ~1 MB (os MP3 colados um depois do outro, o que ainda é um MP3 válido) e `audio/pacotes.json` diz onde
 * cada fala começa e quantos bytes tem. `src/audio/voice.ts` lê o índice no
 * modo demo e toca o pedaço certo. Os MP3 soltos saem de `dist-demo/`.
 *
 * Uso: node scripts/audio-pacotes.mjs dist-demo
 */
import {
  readFileSync,
  readdirSync,
  rmdirSync,
  statSync,
  unlinkSync,
  writeFileSync,
  mkdirSync,
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const LIMITE_PACOTE = 1_000_000;

/**
 * Agrupa os arquivos (já na ordem desejada) em pacotes: uma pasta nunca
 * divide pacote com outra, e um pacote passa a outro ao chegar no limite.
 * @param {{ path: string; size: number }[]} arquivos
 * @returns {{ nome: string; arquivos: { path: string; inicio: number; tamanho: number }[] }[]}
 */
export function montarPacotes(arquivos, limite = LIMITE_PACOTE) {
  const saida = [];
  let atual = null;
  let pastaAtual = '';
  for (const a of arquivos) {
    const pasta = a.path.split('/')[0];
    if (!atual || pasta !== pastaAtual || (atual.total > 0 && atual.total + a.size > limite)) {
      const n = saida.filter((p) => p.pasta === pasta).length;
      atual = { pasta, nome: `pacotes/${pasta}-${n}.mp3`, arquivos: [], total: 0 };
      saida.push(atual);
      pastaAtual = pasta;
    }
    atual.arquivos.push({ path: a.path, inicio: atual.total, tamanho: a.size });
    atual.total += a.size;
  }
  return saida.map(({ nome, arquivos: lista }) => ({ nome, arquivos: lista }));
}

function main() {
  const raiz = process.argv[2];
  if (!raiz) {
    console.error('uso: node scripts/audio-pacotes.mjs <pasta do build>');
    process.exit(1);
  }
  const audio = join(raiz, 'audio');
  const lista = JSON.parse(readFileSync(join(audio, 'manifest.json'), 'utf8'));
  const arquivos = [...lista].sort().map((path) => ({ path, size: statSync(join(audio, path)).size }));
  const pacotes = montarPacotes(arquivos);
  mkdirSync(join(audio, 'pacotes'), { recursive: true });
  const indice = { pacotes: [], arquivos: {} };
  pacotes.forEach((p, i) => {
    const partes = p.arquivos.map((a) => readFileSync(join(audio, a.path)));
    writeFileSync(join(audio, p.nome), Buffer.concat(partes));
    indice.pacotes.push(p.nome);
    for (const a of p.arquivos) indice.arquivos[a.path] = [i, a.inicio, a.tamanho];
  });
  writeFileSync(join(audio, 'pacotes.json'), JSON.stringify(indice));
  // Tira os MP3 soltos (agora estão nos pacotes) e as pastas que ficaram vazias.
  const apagar = (dir) => {
    for (const nome of readdirSync(dir)) {
      const p = join(dir, nome);
      if (statSync(p).isDirectory()) {
        if (nome !== 'pacotes') apagar(p);
      } else if (nome.endsWith('.mp3')) unlinkSync(p);
    }
    if (dir !== audio && readdirSync(dir).length === 0) rmdirSync(dir);
  };
  apagar(audio);
  const kb = pacotes.reduce((s, p) => s + p.arquivos.reduce((t, a) => t + a.tamanho, 0), 0) / 1024;
  console.log(
    `pacotes de áudio: ${arquivos.length} falas em ${pacotes.length} pacotes (${Math.round(kb)} KB)`,
  );
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
