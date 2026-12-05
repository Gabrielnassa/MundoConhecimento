import { useQuery } from '@tanstack/react-query';
import { NavLink, Outlet, useNavigate } from 'react-router';
import { Button } from '@/components/adult/ui/button';
import { getGuardianId } from '@/data/guardian';
import { repo } from '@/data/repo';
import { cn } from '@/lib/cn';
import { CONSENT_VERSION } from './consentText';
import { ConsentPage } from './ConsentPage';

const LINKS = [
  { to: '/adulto', label: 'Crianças', end: true },
  { to: '/adulto/relatorio', label: '📊 Relatório' },
  { to: '/adulto/turmas', label: 'Turmas' },
  { to: '/adulto/pesquisa', label: 'Pesquisa' },
  { to: '/adulto/conta', label: 'Conta e nuvem' },
  { to: '/adulto/privacidade', label: 'Privacidade' },
];

/**
 * Área dos pais: termo de consentimento → conteúdo. Livre, sem portão nem
 * conta (pedido do usuário: o app fica livre para a criança e para a família).
 */
export function AdultLayout() {
  const navigate = useNavigate();
  const guardian = useQuery({ queryKey: ['guardian'], queryFn: getGuardianId });
  const consent = useQuery({
    queryKey: ['consent'],
    queryFn: () => repo.currentConsent(CONSENT_VERSION),
  });

  if (guardian.isLoading || consent.isLoading || !guardian.data) return null;
  if (!consent.data)
    return (
      <AdultShell>
        <ConsentPage guardianId={guardian.data} />
      </AdultShell>
    );

  return (
    <AdultShell>
      <div className="min-h-full">
        <header className="sticky top-0 z-10 border-b-2 border-tinta/10 bg-cartao/95 backdrop-blur">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-2 px-4 py-3">
            <span className="mr-2 text-lg font-extrabold max-sm:mr-auto">Área dos pais</span>
            {/* Celular: título e "Voltar ao jogo" em cima, o menu inteiro na linha de baixo. */}
            <nav
              aria-label="Seções"
              className="flex flex-1 flex-wrap gap-1 max-sm:order-last max-sm:basis-full"
            >
              {LINKS.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.end}
                  className={({ isActive }) =>
                    cn(
                      'rounded-lg px-3 py-2 text-base font-bold whitespace-nowrap',
                      isActive ? 'bg-azul-claro text-tinta' : 'text-tinta-suave hover:bg-azul-claro/60',
                    )
                  }
                >
                  {l.label}
                </NavLink>
              ))}
            </nav>
            <Button variant="secondary" size="sm" onClick={() => navigate('/')}>
              ◀ Voltar ao jogo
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
