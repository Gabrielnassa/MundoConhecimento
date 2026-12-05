/**
 * Separação em sílabas do português (pt-BR), para mostrar a palavra em
 * bolinhas ("pei · xe") na hora de a criança falar. Regras da escola:
 *  - dígrafos não se separam (ch, lh, nh, qu, gu + vogal);
 *  - consoante + r/l (pr, bl, tr…) começa a sílaba seguinte;
 *  - rr, ss, sc, sç, xc se separam (car-ro, pás-sa-ro, nas-cer);
 *  - ditongo fica junto (pei-xe, cou-ve, mãe), hiato se separa (di-a, sa-ú-de).
 * É só para mostrar: a fono pode ajustar a palavra no conteúdo.
 * Sem imports (o script de áudio usa no Node).
 */

const VOGAIS = 'aeiouáéíóúâêôãõàüy';
const ACENTUADAS = 'áéíóúâêô';
const ENCONTROS = new Set([
  'pr',
  'br',
  'tr',
  'dr',
  'cr',
  'gr',
  'fr',
  'vr',
  'pl',
  'bl',
  'cl',
  'gl',
  'fl',
  'tl',
  'vl',
]);
const DIGRAFOS = ['ch', 'lh', 'nh'];

const ehVogal = (c: string | undefined) => !!c && VOGAIS.includes(c);

type Peca = { t: string; vogal: boolean };

/** Quebra a palavra em pedaços: vogais e consoantes (dígrafo = uma consoante). */
function pecas(palavra: string): Peca[] {
  const p = palavra.toLowerCase();
  const out: Peca[] = [];
  for (let i = 0; i < p.length; i++) {
    const c = p[i]!;
    const par = p.slice(i, i + 2);
    if (DIGRAFOS.includes(par)) {
      out.push({ t: palavra.slice(i, i + 2), vogal: false });
      i++;
    } else if ((c === 'q' || c === 'g') && p[i + 1] === 'u' && ehVogal(p[i + 2]) && p[i + 2] !== 'u') {
      // "qu" e "gu" antes de vogal: o u vai junto da consoante (que-ijo não; quei-jo).
      out.push({ t: palavra.slice(i, i + 2), vogal: false });
      i++;
    } else {
      // "y" antes de vogal soa como consoante (ya-ki-so-ba).
      const vogal = c === 'y' ? !ehVogal(p[i + 1]) : ehVogal(c);
      out.push({ t: palavra.slice(i, i + 1), vogal });
    }
  }
  return out;
}

/** Duas vogais seguidas ficam na mesma sílaba (ditongo)? */
function ditongo(a: string, b: string, depois: string, depois2: string): boolean {
  const x = a.toLowerCase();
  const y = b.toLowerCase();
  // Nasais: mãe, mão, põe.
  if ((x === 'ã' || x === 'õ') && (y === 'e' || y === 'o' || y === 'i')) return true;
  // Ditongo decrescente: a/e/o/u + i/u sem acento (pai, céu, couve, muito).
  if ((y === 'i' || y === 'u' || y === 'y') && x !== y && !'iy'.includes(x) === true) {
    if (ACENTUADAS.includes(y)) return false;
    // ra-i-nha, ca-ir, a-in-da, ju-iz: i/u antes de nh ou de consoante que fecha a sílaba.
    if (depois === 'nh') return false;
    if ('rlzmn'.includes(depois) && depois !== '' && !ehVogal(depois2)) return false;
    return true;
  }
  if (x === 'i' && y === 'u') return true; // viu, partiu
  return false;
}

/** Sílabas de UMA palavra ("peixe" → ["pei", "xe"]). Mantém maiúsculas e acentos. */
export function silabar(palavra: string): string[] {
  if (palavra.includes('-')) return palavra.split('-').filter(Boolean).flatMap(silabar);
  const ps = pecas(palavra);
  const acentoAntes = (i: number) =>
    ps.slice(0, i).some((p) => ACENTUADAS.includes(p.t.toLowerCase()) || /[ãõ]/.test(p.t));
  if (!ps.some((p) => p.vogal)) return [palavra];
  // Núcleos: índices das vogais; junta ditongos.
  const nucleos: [number, number][] = [];
  for (let i = 0; i < ps.length; i++) {
    if (!ps[i]!.vogal) continue;
    const ult = nucleos[nucleos.length - 1];
    if (ult && ult[1] === i - 1) {
      const a = ps[i - 1]!.t;
      const depois = ps[i + 1]?.t.toLowerCase() ?? '';
      const depois2 = ps[i + 2]?.t.toLowerCase() ?? '';
      // Só junta duas vogais por núcleo (Paraguai fica de fora; é raro aqui).
      // Fim de palavra sem acento depois da tônica: re-ló-gio, his-tó-ria, am-bu-lân-cia.
      const fimAtono =
        'iu'.includes(a.toLowerCase()) &&
        'aeo'.includes(ps[i]!.t.toLowerCase()) &&
        (i === ps.length - 1 || (i === ps.length - 2 && ps[i + 1]!.t.toLowerCase() === 's')) &&
        acentoAntes(i - 1);
      if (ult[1] === ult[0] && (fimAtono || ditongo(a, ps[i]!.t, depois, depois2))) {
        ult[1] = i;
        continue;
      }
    }
    nucleos.push([i, i]);
  }
  // Onde cortar entre um núcleo e o próximo.
  const cortes: number[] = [];
  for (let k = 0; k < nucleos.length - 1; k++) {
    const fim = nucleos[k]![1];
    const ini = nucleos[k + 1]![0];
    const cons = ini - fim - 1;
    if (cons <= 1) {
      cortes.push(fim + 1);
      continue;
    }
    const ultimas = (ps[ini - 2]!.t + ps[ini - 1]!.t).toLowerCase();
    cortes.push(ENCONTROS.has(ultimas) ? ini - 2 : ini - 1);
  }
  const out: string[] = [];
  let de = 0;
  for (const c of [...cortes, ps.length]) {
    out.push(
      ps
        .slice(de, c)
        .map((p) => p.t)
        .join(''),
    );
    de = c;
  }
  return out;
}

/** Texto curto ("Dois peixes", "Q de queijo") em palavras, cada uma com suas sílabas. */
export function silabasDoTexto(texto: string): { palavra: string; silabas: string[] }[] {
  return texto
    .replace(/[!?.,;:]/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .map((palavra) => ({ palavra, silabas: silabar(palavra) }));
}
