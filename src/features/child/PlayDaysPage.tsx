import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { COLECAO, FRASES, numeroFalado } from '@/audio/phrases';
import { voice } from '@/audio/voice';
import { Mascot } from '@/components/child/Mascot';
import { TopBar } from '@/components/child/TopBar';
import { localDay, repo } from '@/data/repo';
import { cn } from '@/lib/cn';
import { useApp } from '@/store/appStore';
import { monthsToShow } from './calendar';

const SEMANA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
const SEMANA_NOMES = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

function speakTotal(n: number) {
  if (n === 1) return voice.speak(COLECAO.umDia);
  return voice.sequence([COLECAO.voceBrincouEm, numeroFalado(n), COLECAO.dias]);
}

/**
 * Dias em que eu brinquei: calendário que só acumula (nunca zera, sem
 * "sequência perdida"). Cada dia com brincadeira ganha uma estrela.
 */
export function PlayDaysPage() {
  const navigate = useNavigate();
  const child = useApp((s) => s.child);
  const { data: days } = useQuery({
    queryKey: ['diasBrincados', child?.id],
    queryFn: () => repo.playDays(child!.id),
    enabled: !!child,
    staleTime: 0,
  });
  if (!child || !days) return null;
  const played = new Set(days);
  const today = localDay(new Date().toISOString());
  const months = monthsToShow(days, new Date());

  return (
    <div className="flex h-full flex-col">
      <TopBar
        onListen={() => void voice.sequence([FRASES.diasQueBrinquei]).then(() => speakTotal(days.length))}
        onHome={() => navigate('/mundo')}
      />
      <main
        className="flex min-h-0 flex-1 flex-col items-center gap-5 overflow-y-auto px-4 pb-8"
        data-testid="dias"
      >
        <div className="flex items-center gap-4">
          <Mascot id="leo" mood="feliz" className="h-24 w-24" />
          <button
            type="button"
            className="borda-crianca min-h-20 rounded-[2rem] bg-estrela-claro px-6 py-3 text-[1.3em] font-semibold"
            onClick={() => void speakTotal(days.length)}
            data-testid="total-dias"
          >
            {days.length === 1 ? 'Você brincou 1 dia!' : `Você brincou em ${days.length} dias!`}
          </button>
        </div>
        {months.map(({ year, month }) => {
          const first = new Date(year, month, 1);
          const nDays = new Date(year, month + 1, 0).getDate();
          const raw = first.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
          const title = raw.charAt(0).toUpperCase() + raw.slice(1);
          const cells = [
            ...Array<null>(first.getDay()).fill(null),
            ...Array.from({ length: nDays }, (_, i) => i + 1),
          ];
          return (
            <section
              key={`${year}-${month}`}
              className="borda-crianca w-full max-w-xl rounded-[2rem] bg-cartao p-4"
              aria-label={title}
            >
              <h2 className="mb-2 text-center text-[1em] font-semibold">{title}</h2>
              <div
                className="grid grid-cols-7 gap-1 text-center text-[0.7em] text-tinta-suave"
                aria-hidden="true"
              >
                {SEMANA.map((d, i) => (
                  <span key={i}>{d}</span>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {cells.map((d, i) => {
                  if (d === null) return <span key={`v${i}`} />;
                  const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                  const yes = played.has(key);
                  const weekday = SEMANA_NOMES[new Date(year, month, d).getDay()];
                  return (
                    <span
                      key={key}
                      data-dia={key}
                      data-brincou={yes || undefined}
                      aria-label={`${d}, ${weekday}${yes ? ': brincou' : ''}`}
                      className={cn(
                        'relative flex aspect-square items-center justify-center rounded-2xl text-[0.7em]',
                        yes ? 'bg-estrela-claro font-semibold' : 'text-tinta-suave',
                        key === today && 'ring-4 ring-azul',
                      )}
                    >
                      {yes ? (
                        <>
                          <span className="text-[1.6em]" aria-hidden="true">
                            ⭐
                          </span>
                          <span className="absolute right-1 bottom-0 text-[0.75em]">{d}</span>
                        </>
                      ) : (
                        d
                      )}
                    </span>
                  );
                })}
              </div>
            </section>
          );
        })}
      </main>
    </div>
  );
}
