export type ParsedPicture = { kind: string; args: string[]; scale: number };

export function parsePicture(src: string): ParsedPicture {
  let body = src;
  let scale = 1;
  const at = src.lastIndexOf('@');
  if (at > 0 && /^@\d*\.?\d+$/.test(src.slice(at))) {
    scale = Number(src.slice(at + 1)) || 1;
    body = src.slice(0, at);
  }
  const idx = body.indexOf(':');
  if (idx < 0) return { kind: 'text', args: [body], scale };
  const kind = body.slice(0, idx);
  const rest = body.slice(idx + 1);
  // emoji, text e img podem conter ':'; só shape/money/etc. usam vários argumentos.
  const args = kind === 'emoji' || kind === 'text' || kind === 'img' ? [rest] : rest.split(':');
  return { kind, args, scale };
}
