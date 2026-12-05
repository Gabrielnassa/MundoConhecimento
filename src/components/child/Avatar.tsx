import { cn } from '@/lib/cn';
import { avatarById } from './avatars';

export function Avatar({ id, className }: { id: string; className?: string }) {
  const a = avatarById(id);
  return (
    <span
      className={cn(
        'borda-crianca inline-flex aspect-square items-center justify-center rounded-full',
        className,
      )}
      style={{ background: a.fundo, containerType: 'size' }}
      aria-hidden="true"
    >
      <span style={{ fontSize: '62cqmin', lineHeight: 1 }}>{a.emoji}</span>
    </span>
  );
}
