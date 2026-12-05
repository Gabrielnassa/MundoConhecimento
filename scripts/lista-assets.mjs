#!/usr/bin/env node
/**
 * Gera ASSETS-PENDENTES.md: tudo o que ainda precisa ser gravado ou desenhado,
 * lido direto do catálogo de frases e do conteúdo (JSON). Rode: npm run assets:lista
 */
import { writeFileSync } from 'node:fs';
import { ROOT, activities, audioStatus, listarFalas, trails } from './falas.mjs';

const { recorded, synthetic } = audioStatus();
// ✅ gravado por pessoa · 🤖 voz sintética provisória · ⏳ falta (usa a voz do aparelho)
const rows = listarFalas().map((r) => ({
  ...r,
  done: recorded.has(r.file),
  synthetic: recorded.has(r.file) && synthetic.has(r.file),
}));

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
const sint = rows.filter((r) => r.synthetic).length;
const human = done - sint;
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
| Áudios | **${done} de ${total}** com arquivo: ${human} gravados por pessoa, ${sint} com voz sintética provisória (\`docs/voz.md\`). O resto usa a voz do aparelho. |
| Ilustrações | ${emojis.size} emojis provisórios para trocar por desenhos próprios (SVG) |
| Mascotes (Leo, Tuca, Lila, Pingo, Nina, Bia) e avatares | SVG próprios feitos no código — podem ser refinados por um ilustrador |
| Efeitos sonoros | Sintetizados no aparelho (Web Audio, \`src/audio/sfx.ts\`) — nenhum arquivo necessário |
| Música de fundo | Sintetizada (\`src/audio/music.ts\`), desligada por padrão |
| Canções da dança | Hoje só uma batida sintetizada (\`src/audio/beat.ts\`). Canções infantis **próprias**, cantadas por pessoa, ficam para a gravação (a voz sintética não canta) |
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
- 🤖 = voz sintética provisória (gerada por \`npm run voz:gerar\`). Para trocar
  por voz humana, grave no mesmo caminho e tire o arquivo de
  \`public/audio/sinteticos.json\`.

`;

for (const g of groups) {
  const list = rows.filter((r) => r.group === g);
  const ok = list.filter((r) => r.done).length;
  md += `## ${g} (${ok}/${list.length})\n\n| | Texto | Arquivo | Obs. |\n|---|---|---|---|\n`;
  for (const r of list)
    md += `| ${r.synthetic ? '🤖' : r.done ? '✅' : '⏳'} | ${esc(r.text)} | \`${r.file}\` | ${esc(r.note)} |\n`;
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
