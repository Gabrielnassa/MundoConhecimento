#!/usr/bin/env node
/**
 * Gera ASSETS-PENDENTES.md: tudo o que ainda precisa ser gravado ou desenhado,
 * lido direto do catálogo de frases e do conteúdo (JSON). Rode: npm run assets:lista
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const read = (p) => JSON.parse(readFileSync(ROOT + p, 'utf8'));

const phrases = await import(ROOT + 'src/audio/phrases.ts');
const rec = await import(ROOT + 'src/audio/recordings.ts');

const manifestPath = ROOT + 'public/audio/manifest.json';
const recorded = new Set(existsSync(manifestPath) ? read('public/audio/manifest.json') : []);
const trails = read('src/content/trilhas.json');
const TRAIL_ORDER = trails.map((t) => t.id);
const activities = TRAIL_ORDER.flatMap((t) => read(`src/content/atividades/${t}.json`));

const rows = [];
const seen = new Set();
const add = (group, text, file, note = '') => {
  if (seen.has(file)) return;
  seen.add(file);
  rows.push({ group, text, file, note, done: recorded.has(file) });
};
const semNome = (t) => phrases.fillName(t);

for (const p of phrases.ACERTO)
  add('Frases de acerto', semNome(p.text), p.file, p.text.includes('{nome}') ? 'gravar SEM o nome' : '');
for (const p of phrases.ERRO_1) add('Frases de acolhimento (1º erro)', p.text, p.file);
for (const p of Object.values(phrases.FRASES))
  add('Frases do app', semNome(p.text), p.file, p.text.includes('{nome}') ? 'gravar SEM o nome' : '');
for (const p of Object.values(phrases.CONQUISTAS)) add('Conquistas', p.text, p.file);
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
  add(`Enunciados — ${a.trail}`, a.prompt.text, a.prompt.audio ?? `atividades/${a.id}.mp3`, a.id);
  if (a.celebrate) {
    const c = rec.celebrateSpeech(a);
    add(`Comemorações — ${a.trail}`, c.text, c.file, a.id);
  }
  if (a.type === 'sequence')
    for (const o of a.options) {
      const w = rec.wordSpeech(o.speak ?? o.text ?? o.id);
      add('Palavras (sequências)', w.text, w.file);
    }
}

// Ilustrações: emojis usados como imagem provisória.
const emojis = new Map();
const collect = (src, where) => {
  if (typeof src !== 'string') return;
  const m = /^(?:emoji|many|price):([^:@]+)/.exec(src);
  if (!m) return;
  const e = m[1];
  if (!emojis.has(e)) emojis.set(e, new Set());
  emojis.get(e).add(where);
};
for (const a of activities) {
  const where = a.trail;
  collect(a.prompt.image, where);
  for (const o of a.options ?? []) collect(o.image, where);
  collect(a.target?.image, where);
  collect(a.trace?.image, where);
  for (const i of a.freeTap?.images ?? []) collect(i, where);
}
for (const t of trails)
  for (const ph of t.phases) {
    collect(ph.icon, t.id);
    collect(ph.sticker.image, `${t.id} (figurinha)`);
  }

const total = rows.length;
const done = rows.filter((r) => r.done).length;
const groups = [...new Set(rows.map((r) => r.group))];
const esc = (s) => String(s).replaceAll('|', '\\|');

let md = `# Assets pendentes

> Gerado por \`npm run assets:lista\` — não edite à mão. Atualize depois de gravar
> (\`npm run audio:manifest\`) ou de mudar o conteúdo.

**Regra do projeto:** nada de baixar imagens, sons ou fontes de sites aleatórios.
Tudo o que está aqui deve ser **produzido** (gravado/desenhado) pela equipe ou
com licença clara e registrada.

## Resumo

| Item | Situação |
|---|---|
| Áudios gravados | **${done} de ${total}** (o resto usa a voz do navegador, pt-BR) |
| Ilustrações | ${emojis.size} emojis provisórios para trocar por desenhos próprios (SVG) |
| Mascotes (Leo, Tuca, Lila, Pingo, Nina) e avatares | SVG próprios feitos no código — podem ser refinados por um ilustrador |
| Efeitos sonoros | Sintetizados no aparelho (Web Audio, \`src/audio/sfx.ts\`) — nenhum arquivo necessário |
| Música de fundo | Sintetizada (\`src/audio/music.ts\`), desligada por padrão |
| Fontes | Fredoka e Nunito, empacotadas via npm (@fontsource) — nada a baixar |

## Como gravar as vozes

- **Voz:** adulta, calorosa, animada sem exagero, fala um pouco mais devagar que
  o normal. Uma única pessoa para o app todo (consistência ajuda a criança).
- **Formato:** MP3 mono, 44,1 kHz, 96–128 kbps, volume normalizado (−16 LUFS),
  sem silêncio longo no começo/fim (máx. 150 ms), sem música de fundo.
- **Onde salvar:** em \`public/audio/\` no caminho da coluna *Arquivo*
  (ex.: \`public/audio/feedback/acerto_01.mp3\`). Depois rode
  \`npm run audio:manifest\` e \`npm run assets:lista\`.
- Frases com \`{nome}\`: grave **sem** o nome ("Muito bem!"). O nome só é dito
  pela voz do navegador.
- Variantes "esperto"/"esperta": grave as duas.

`;

for (const g of groups) {
  const list = rows.filter((r) => r.group === g);
  const ok = list.filter((r) => r.done).length;
  md += `## ${g} (${ok}/${list.length})\n\n| | Texto | Arquivo | Obs. |\n|---|---|---|---|\n`;
  for (const r of list)
    md += `| ${r.done ? '✅' : '⏳'} | ${esc(r.text)} | \`${r.file}\` | ${esc(r.note)} |\n`;
  md += '\n';
}

md += `## Ilustrações (trocar emoji por SVG próprio)

Estilo: traço grosso escuro (#1F2A44), cores chapadas da paleta, fundo
transparente, um objeto por imagem, sem texto dentro, reconhecível em 120 px.
Salvar em \`public/img/\` e trocar no JSON \`emoji:🍎\` por \`img:/img/maca.svg\`.

| Emoji | Usado em |
|---|---|
`;
for (const [e, where] of [...emojis].sort((a, b) => [...b[1]].length - [...a[1]].length))
  md += `| ${e} | ${[...where].sort().join(', ')} |\n`;

writeFileSync(ROOT + 'ASSETS-PENDENTES.md', md);
console.log(`ASSETS-PENDENTES.md: ${done}/${total} áudios gravados, ${emojis.size} ilustrações provisórias.`);
