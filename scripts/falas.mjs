#!/usr/bin/env node
/**
 * Lista de TODAS as falas do app (texto + arquivo em public/audio/), lida do
 * catálogo de frases e do conteúdo. Usada por lista-assets.mjs e pelo gerador
 * de voz (scripts/voz/gerar_voz.py). Rodar direto imprime a lista em JSON:
 *   node scripts/falas.mjs > /tmp/falas.json
 */
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('../', import.meta.url));
export const read = (p) => JSON.parse(readFileSync(ROOT + p, 'utf8'));

const phrases = await import(ROOT + 'src/audio/phrases.ts');
const rec = await import(ROOT + 'src/audio/recordings.ts');
const { gerarNomes } = await import(ROOT + 'src/content/nomes.ts');
const { ROUPAS } = await import(ROOT + 'src/content/roupas.ts');
const { alvoFala } = await import(ROOT + 'src/content/falaAlvo.ts');
const { AMIGOS } = await import(ROOT + 'src/content/amigos.ts');
const { CONTORNOS, CORES_DESENHO } = await import(ROOT + 'src/content/desenhos.ts');
const { CANTIGAS } = await import(ROOT + 'src/content/cantigas.ts');
const { PRANCHA } = await import(ROOT + 'src/content/prancha.ts');
const { PASSOS_ROTINA } = await import(ROOT + 'src/content/rotina.ts');

/** Arquivos que existem em public/audio/ (manifest) e quais deles são voz sintética. */
export function audioStatus() {
  const manifestPath = ROOT + 'public/audio/manifest.json';
  const sintPath = ROOT + 'public/audio/sinteticos.json';
  return {
    recorded: new Set(existsSync(manifestPath) ? read('public/audio/manifest.json') : []),
    synthetic: new Set(existsSync(sintPath) ? read('public/audio/sinteticos.json').arquivos : []),
  };
}

/** A trilha "nomes" é montada do banco de palavras (como no app). */
const nomes = gerarNomes(read('src/content/vocabulario.json'));
export const trails = read('src/content/trilhas.json').map((t) =>
  t.id === 'nomes' ? { ...t, phases: nomes.fases } : t,
);
export const activities = trails
  .map((t) => t.id)
  .flatMap((t) => (t === 'nomes' ? nomes.atividades : read(`src/content/atividades/${t}.json`)));

/** [{ group, text, file, note }] na ordem do ASSETS-PENDENTES.md, sem arquivos repetidos. */
export function listarFalas() {
  const rows = [];
  const seen = new Set();
  const add = (group, text, file, note = '') => {
    if (seen.has(file)) return;
    seen.add(file);
    rows.push({ group, text, file, note });
  };
  const semNome = (t) => phrases.fillName(t);

  for (const p of phrases.ACERTO)
    add('Frases de acerto', semNome(p.text), p.file, p.text.includes('{nome}') ? 'gravar SEM o nome' : '');
  for (const p of phrases.ERRO_1) add('Frases de acolhimento (1º erro)', p.text, p.file);
  for (const p of Object.values(phrases.FRASES))
    add('Frases do app', semNome(p.text), p.file, p.text.includes('{nome}') ? 'gravar SEM o nome' : '');
  for (const p of Object.values(phrases.FALA)) add('Fala (exercícios de fala)', p.text, p.file);
  for (const p of Object.values(phrases.BOCA)) add('Fala (boca esperta)', p.text, p.file);
  for (const p of Object.values(phrases.DANCA)) add('Música e dança (movimentos)', p.text, p.file);
  for (const p of Object.values(phrases.CONQUISTAS)) add('Conquistas', p.text, p.file);
  for (const p of Object.values(phrases.EXTRAS))
    add('Lugares extras (baú, desenho, músicas, prancha)', p.text, p.file);
  for (const c of CORES_DESENHO) {
    const f = rec.nameSpeech(c.nome);
    add('Lugares extras (baú, desenho, músicas, prancha)', f.text, f.file);
  }
  for (const c of CONTORNOS) {
    const f = rec.nameSpeech(c.nome);
    add('Lugares extras (baú, desenho, músicas, prancha)', f.text, f.file);
  }
  for (const a of AMIGOS) {
    const f = rec.amigoSpeech(a);
    add('Meus amigos (bichos da fazendinha)', f.text, f.file);
  }
  for (const c of CANTIGAS) {
    const f = rec.cantigaSpeech(c);
    add('Cantigas (nome da música)', f.text, f.file);
  }
  for (const cat of PRANCHA)
    for (const f of [cat.nome, ...cat.cartoes.flatMap((c) => [c.texto, ...(c.fem ? [c.fem] : [])])].map(
      rec.pranchaSpeech,
    ))
      add('Prancha de comunicação', f.text, f.file);
  for (const p of PASSOS_ROTINA) {
    const f = rec.rotinaSpeech(p);
    add('Minha rotina (passos do dia)', f.text, f.file);
  }
  for (const p of Object.values(phrases.COLECAO)) add('Coleção e calendário', p.text, p.file);
  for (let n = 0; n <= 20; n++) {
    const p = phrases.numeroFalado(n);
    add('Números falados (contagem)', p.text, p.file);
  }
  for (const t of trails) {
    const s = rec.trailSpeech(t);
    add('Nomes dos lugares', s.text, s.file);
    for (const ph of t.phases) {
      const f = rec.phaseSpeech(t.id, ph);
      add('Nomes das fases', f.text, f.file);
      const st = rec.stickerSpeech(ph.sticker);
      add('Nomes das figurinhas', st.text, st.file);
    }
  }
  for (const a of activities) {
    // Nomes do vocabulário (compartilhados por comemoração, "Fale comigo", memória e separar).
    const nomes = [
      a.say?.word,
      a.puzzle?.name,
      a.hide?.name,
      ...(a.sort?.items ?? []).map((i) => i.text),
      ...(a.memory?.cards ?? []).map((c) => c.text),
      ...(a.clip?.pairs ?? []).map((p) => p.name),
      ...(a.dress?.pieces ?? []).map((r) => ROUPAS[r].nome),
    ].filter(Boolean);
    if (a.celebrateAudio && a.celebrate) add('Palavras (vocabulário)', a.celebrate, a.celebrateAudio);
    for (const n of nomes) {
      const w = rec.nameSpeech(n);
      add('Palavras (vocabulário)', w.text, w.file);
    }
    add(`Enunciados — ${a.trail}`, a.prompt.text, a.prompt.audio ?? `atividades/${a.id}.mp3`, a.id);
    if (a.scene) {
      const h = rec.storySpeech(a);
      add('Livrinho (frases das páginas)', h.text, h.file, a.id);
    }
    if (a.celebrate) {
      const c = rec.celebrateSpeech(a);
      add(`Comemorações — ${a.trail}`, c.text, c.file, a.id);
    }
    // "Agora fale!": a palavra do acerto, dita sozinha ("Nariz!").
    const alvo = alvoFala(a);
    if (alvo) {
      const w = rec.nameSpeech(alvo.texto);
      add('Palavras (Agora fale!)', w.text, w.file);
    }
    if (a.type === 'sequence')
      for (const o of a.options) {
        const w = rec.wordSpeech(o.speak ?? o.text ?? o.id);
        add('Palavras (sequências)', w.text, w.file);
      }
  }
  return rows;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  process.stdout.write(JSON.stringify(listarFalas(), null, 1) + '\n');
}
