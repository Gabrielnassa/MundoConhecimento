import { useQuery } from '@tanstack/react-query';
import { repo } from '@/data/repo';
import { useApp } from '@/store/appStore';

/** Limite diário opcional definido pelo adulto: quando acaba, hora de descansar. */
export function useDailyLimitReached(): boolean {
  const child = useApp((s) => s.child);
  const limit = useApp((s) => s.settings?.dailyLimitMin ?? null);
  const { data } = useQuery({
    queryKey: ['todayPlay', child?.id],
    queryFn: () => repo.todayPlayMs(child!.id),
    enabled: !!child && !!limit,
    staleTime: 0,
  });
  return !!limit && (data ?? 0) >= limit * 60_000;
}
