#!/usr/bin/env node
/**
 * Lista os áudios gravados em public/audio/ e grava public/audio/manifest.json.
 * O app só tenta tocar um arquivo se ele estiver nesta lista (senão usa a voz
 * do navegador). Rode depois de colocar gravações novas: npm run audio:manifest
 */
import { readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../public/audio/', import.meta.url));
const EXT = /\.(mp3|m4a|ogg|opus|wav|webm)$/i;

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return walk(p);
    return EXT.test(name) ? [relative(root, p).split(sep).join('/')] : [];
  });
}

const files = walk(root).sort();
writeFileSync(join(root, 'manifest.json'), JSON.stringify(files, null, 2) + '\n');
console.log(`manifest.json: ${files.length} áudio(s) gravado(s).`);
