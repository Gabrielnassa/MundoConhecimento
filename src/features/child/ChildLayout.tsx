import { MotionConfig } from 'motion/react';
import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router';
import { unlockAudio } from '@/audio/context';
import { repo } from '@/data/repo';
import { cn } from '@/lib/cn';
import { storedChildId, useApp } from '@/store/appStore';

/**
 * Moldura de todas as telas da criança: aplica as preferências sensoriais
 * (fonte, alto contraste, movimento reduzido) e garante que há uma criança
 * escolhida (senão volta para "Quem vai jogar?").
 */
export function ChildLayout() {
  const child = useApp((s) => s.child);
  const settings = useApp((s) => s.settings);
  const [restoring, setRestoring] = useState(() => !child && !!storedChildId());

  useEffect(() => {
    if (!restoring) return;
    const id = storedChildId();
    void (async () => {
      const c = id ? await repo.getChild(id) : undefined;
      if (c) useApp.getState().selectChild(c, await repo.getSettings(c.id));
      setRestoring(false);
    })();
  }, [restoring]);

  if (restoring) return null;
  if (!child || !settings) return <Navigate to="/" replace />;

  return (
    <ChildArea
      fontScale={settings.fontScale}
      highContrast={settings.highContrast}
      reducedMotion={settings.reducedMotion}
    >
      <Outlet />
    </ChildArea>
  );
}

export function ChildArea({
  children,
  fontScale = 1,
  highContrast = false,
  reducedMotion = false,
}: {
  children: React.ReactNode;
  fontScale?: number;
  highContrast?: boolean;
  reducedMotion?: boolean;
}) {
  return (
    <div
      className={cn(
        'area-crianca h-full overflow-hidden bg-fundo',
        highContrast && 'alto-contraste',
        reducedMotion && 'movimento-reduzido',
      )}
      style={{ '--escala-crianca': fontScale } as React.CSSProperties}
      onPointerDownCapture={() => void unlockAudio()}
    >
      <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>{children}</MotionConfig>
    </div>
  );
}
