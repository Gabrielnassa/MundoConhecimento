import { useRef, useState, type PointerEvent } from 'react';

/**
 * Arrastar uma peça até um lugar (quebra-cabeça, pregadores, roupas).
 * Arrastar é OPCIONAL: tocar no lugar também vale. Soltar em cima de um
 * elemento com `data-drop="<id>"` chama `onDrop(id)`; soltar longe só volta
 * (não conta como tentativa).
 */
export function useDragPiece(onDrop: (targetId: string) => void) {
  const [offset, setOffset] = useState<{ dx: number; dy: number } | null>(null);
  const p = useRef<{ x: number; y: number; moved: boolean } | null>(null);

  const alvoEm = (x: number, y: number): string | null => {
    const els = document.elementsFromPoint?.(x, y) ?? [];
    for (const el of els) {
      const alvo = el.closest<HTMLElement>('[data-drop]');
      if (alvo?.dataset.drop) return alvo.dataset.drop;
    }
    return null;
  };

  const handlers = {
    onPointerDown(e: PointerEvent<HTMLElement>) {
      e.currentTarget.setPointerCapture?.(e.pointerId);
      p.current = { x: e.clientX, y: e.clientY, moved: false };
    },
    onPointerMove(e: PointerEvent<HTMLElement>) {
      const cur = p.current;
      if (!cur) return;
      const dx = e.clientX - cur.x;
      const dy = e.clientY - cur.y;
      if (!cur.moved && Math.hypot(dx, dy) < 12) return;
      cur.moved = true;
      setOffset({ dx, dy });
    },
    onPointerUp(e: PointerEvent<HTMLElement>) {
      const cur = p.current;
      p.current = null;
      setOffset(null);
      if (!cur?.moved) return;
      const alvo = alvoEm(e.clientX, e.clientY);
      if (alvo) onDrop(alvo);
    },
    onPointerCancel() {
      p.current = null;
      setOffset(null);
    },
  };

  return { offset, handlers, dragging: offset !== null };
}
