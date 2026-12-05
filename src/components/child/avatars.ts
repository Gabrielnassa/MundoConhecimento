/** Avatares ilustrados (no lugar de foto da criança — coleta mínima de dados). */
export const AVATARES = [
  { id: 'cachorro', emoji: '🐶', fundo: '#FFE6CC', nome: 'cachorro' },
  { id: 'gato', emoji: '🐱', fundo: '#E9E4FB', nome: 'gato' },
  { id: 'coelho', emoji: '🐰', fundo: '#FDE3EE', nome: 'coelho' },
  { id: 'urso', emoji: '🐻', fundo: '#F3E1CF', nome: 'urso' },
  { id: 'panda', emoji: '🐼', fundo: '#E6E9EE', nome: 'panda' },
  { id: 'sapo', emoji: '🐸', fundo: '#DDF3E4', nome: 'sapo' },
  { id: 'leao', emoji: '🦁', fundo: '#FFF1BF', nome: 'leão' },
  { id: 'macaco', emoji: '🐵', fundo: '#F3E1CF', nome: 'macaco' },
  { id: 'raposa', emoji: '🦊', fundo: '#FFE6CC', nome: 'raposa' },
  { id: 'unicornio', emoji: '🦄', fundo: '#E9E4FB', nome: 'unicórnio' },
  { id: 'pinguim', emoji: '🐧', fundo: '#DCEEFB', nome: 'pinguim' },
  { id: 'tartaruga', emoji: '🐢', fundo: '#DDF3E4', nome: 'tartaruga' },
] as const;

export type AvatarId = (typeof AVATARES)[number]['id'];

export function avatarById(id: string) {
  return AVATARES.find((a) => a.id === id) ?? AVATARES[0];
}
