import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router';
import { Button } from '@/components/adult/ui/button';
import { getGuardianId } from '@/data/guardian';
import { repo } from '@/data/repo';
import { cn } from '@/lib/cn';
import { useApp } from '@/store/appStore';
import { CONSENT_VERSION } from './consentText';
import { ConsentPage } from './ConsentPage';
import { ParentGate } from './ParentGate';

const LINKS = [
  { to: '/adulto', label: 'Crianças', end: true },
  { to: '/adulto/turmas', label: 'Turmas' },
  { to: '/adulto/pesquisa', label: 'Pesquisa' },
  { to: '/adulto/conta', label: 'Conta e nuvem' },
  { to: '/adulto/privacidade', label: 'Privacidade' },
];

/** Área do adulto: portão parental → termo de consentimento → conteúdo. Expira em 15 min sem uso. */
export function AdultLayout() {
  const adultUntil = useApp((s) => s.adultUntil);
  const navigate = useNavigate();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(t);
  }, []);
  const guardian = useQuery({ queryKey: ['guardian'], queryFn: getGuardianId });
  const consent = useQuery({
    queryKey: ['consent'],
    queryFn: async () =>
      (await repo.listConsents()).filter((c) => c.version === CONSENT_VERSION).at(-1) ?? null,
  });

  const unlocked = adultUntil > now;
  if (!unlocked)
    return (
      <AdultShell>
        <ParentGate />
      </AdultShell>
    );
  if (guardian.isLoading || consent.isLoading || !guardian.data) return null;
  if (!consent.data)
    return (
      <AdultShell>
        <ConsentPage guardianId={guardian.data} />
      </AdultShell>
    );

  return (
    <AdultShell>
      <div onPointerDown={() => useApp.getState().touchAdult()} className="min-h-full">
        <header className="sticky top-0 z-10 border-b-2 border-tinta/10 bg-cartao/95 backdrop-blur">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-2 px-4 py-3">
            <span className="mr-2 text-lg font-extrabold">Área do adulto</span>
            <nav aria-label="Seções" className="flex flex-1 flex-wrap gap-1">
              {LINKS.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.end}
                  className={({ isActive }) =>
                    cn(
                      'rounded-lg px-3 py-2 text-base font-bold',
                      isActive ? 'bg-azul-claro text-tinta' : 'text-tinta-suave hover:bg-azul-claro/60',
                    )
                  }
                >
                  {l.label}
                </NavLink>
              ))}
            </nav>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                useApp.getState().lockAdult();
                navigate('/');
              }}
            >
              🔒 Sair
            </Button>
          </div>
        </header>
        <Outlet />
      </div>
    </AdultShell>
  );
}

function AdultShell({ children }: { children: React.ReactNode }) {
  return <div className="min-h-full overflow-y-auto bg-[#F7F4EE] font-sans text-tinta">{children}</div>;
}
