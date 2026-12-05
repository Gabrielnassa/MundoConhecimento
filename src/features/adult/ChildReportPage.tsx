import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router';
import { MeterList } from '@/components/adult/charts/MeterList';
import { StatTile } from '@/components/adult/charts/StatTile';
import { WeeklyColumns } from '@/components/adult/charts/WeeklyColumns';
import { Button } from '@/components/adult/ui/button';
import { Card, CardDescription, CardTitle } from '@/components/adult/ui/card';
import { Avatar } from '@/components/child/Avatar';
import { getPhase, getTrail, skillName } from '@/content';
import { repo } from '@/data/repo';
import { buildReport, fmtMinutes } from '@/engine/report';
import { useApp } from '@/store/appStore';
import { FAIXAS } from './labels';

const NIVEL: Record<number, string> = {
  1: '2 opções + dica',
  2: '2 opções',
  3: '3 opções',
  4: '4 opções',
};

const dataHora = (iso: string) =>
  new Date(iso).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

/** Painel do responsável: evolução da criança em linguagem simples (seção 9.3). */
export function ChildReportPage() {
  const { childId = '' } = useParams();
  const navigate = useNavigate();
  const { data } = useQuery({
    queryKey: ['report', childId],
    queryFn: async () => {
      const child = await repo.getChild(childId);
      if (!child) return null;
      const [sessions, attempts, progress] = await Promise.all([
        repo.listSessions(childId),
        repo.listAttempts(childId),
        repo.getProgressMap(childId),
      ]);
      return { child, report: buildReport({ sessions, attempts, progress: Object.values(progress) }) };
    },
    staleTime: 0,
  });
  if (data === undefined) return null;
  if (data === null)
    return (
      <main className="mx-auto max-w-2xl p-6">
        <p className="text-lg">Criança não encontrada.</p>
        <Link to="/adulto" className="text-azul underline">
          Voltar
        </Link>
      </main>
    );

  const { child, report: r } = data;
  const diff = Math.round(r.thisWeekMinutes - r.lastWeekMinutes);

  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-5 p-4 sm:p-6" data-testid="relatorio">
      <div className="flex flex-wrap items-center gap-4">
        <Avatar id={child.avatar} className="h-16 w-16" />
        <div className="flex-1">
          <h1 className="text-2xl font-extrabold">Evolução de {child.nickname}</h1>
          <p className="text-base text-tinta-suave">{FAIXAS[child.ageBand]}</p>
        </div>
        <Button variant="secondary" onClick={() => navigate(`/adulto/crianca/${child.id}/fala`)}>
          🗣️ Fala
        </Button>
        <Button variant="secondary" onClick={() => navigate(`/adulto/crianca/${child.id}/config`)}>
          ⚙️ Configurações
        </Button>
        <Button
          onClick={async () => {
            useApp.getState().selectChild(child, await repo.getSettings(child.id));
            useApp.getState().lockAdult();
            navigate('/mundo');
          }}
        >
          ▶️ Jogar agora
        </Button>
      </div>

      <Card className="flex flex-col gap-2" data-testid="ja-sabe">
        <CardTitle>Já sabe</CardTitle>
        {r.mastered.length ? (
          <ul className="flex flex-wrap gap-2">
            {r.mastered.map((s) => (
              <li
                key={s.skill}
                className="rounded-full bg-verde-claro px-3 py-1 text-base font-bold text-tinta"
              >
                ✓ {skillName(s.skill)}
              </li>
            ))}
          </ul>
        ) : (
          <CardDescription>
            Ainda praticando. "Já sabe" aparece quando acerta sem ajuda 80% ou mais em 3 dias de brincadeira.
            Isso leva tempo, e tudo bem.
          </CardDescription>
        )}
      </Card>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4" aria-label="Resumo">
        <StatTile
          label="Tempo nesta semana"
          value={fmtMinutes(r.thisWeekMinutes)}
          note={
            r.lastWeekMinutes || r.thisWeekMinutes
              ? `semana passada: ${fmtMinutes(r.lastWeekMinutes)}`
              : undefined
          }
        />
        <StatTile label="Atividades feitas" value={r.totalActivities} note="desde o começo" />
        <StatTile
          label="Acertos sem ajuda"
          value={r.unaided30d === null ? '—' : `${r.unaided30d}%`}
          note="nos últimos 30 dias"
        />
        <StatTile label="Dias que brincou" value={r.playDays} note="no total" />
      </section>

      <Card className="flex flex-col gap-3">
        <div>
          <CardTitle>Minutos por semana</CardTitle>
          <CardDescription>
            Últimas 8 semanas.
            {diff !== 0 &&
              r.lastWeekMinutes >= 1 &&
              ` ${diff > 0 ? '+' : '−'}${Math.abs(diff)} min em relação à semana passada.`}
          </CardDescription>
        </div>
        <WeeklyColumns weeks={r.weeks} />
      </Card>

      {r.byTrail.length > 0 && (
        <Card className="flex flex-col gap-3">
          <div>
            <CardTitle>Acertos sem ajuda por lugar</CardTitle>
            <CardDescription>Desde o começo. Acertar com ajuda também é aprender.</CardDescription>
          </div>
          <MeterList
            label="Acertos sem ajuda por lugar"
            rows={r.byTrail.map((t) => ({
              id: t.trail,
              name: getTrail(t.trail)?.name ?? t.trail,
              detail: `${t.attempts} atividade${t.attempts === 1 ? '' : 's'}`,
              value: t.unaided,
            }))}
          />
        </Card>
      )}

      {r.skills.length > 0 && (
        <Card className="flex flex-col gap-3 overflow-x-auto">
          <CardTitle>Habilidades</CardTitle>
          <table className="w-full min-w-[36rem] text-left text-base">
            <thead className="text-sm text-tinta-suave">
              <tr>
                <th className="py-2 pr-3">Habilidade</th>
                <th className="py-2 pr-3">Lugar</th>
                <th className="py-2 pr-3">Agora com</th>
                <th className="py-2 pr-3 text-right">Sem ajuda*</th>
                <th className="py-2">Situação</th>
              </tr>
            </thead>
            <tbody style={{ fontVariantNumeric: 'tabular-nums' }}>
              {r.skills.map((s) => (
                <tr key={s.skill} className="border-t border-tinta/10">
                  <td className="py-2 pr-3 font-bold">{skillName(s.skill)}</td>
                  <td className="py-2 pr-3">{getTrail(s.trail)?.name ?? '—'}</td>
                  <td className="py-2 pr-3">{NIVEL[s.level]}</td>
                  <td className="py-2 pr-3 text-right">
                    {s.recentUnaided === null ? '—' : `${s.recentUnaided}%`}
                  </td>
                  <td className="py-2">
                    {s.mastered ? '✓ Já sabe' : s.attempts < 5 ? 'Começando' : 'Praticando'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-sm text-tinta-suave">
            * nas 10 últimas vezes. "Agora com" é quantas opções o app mostra: ele aumenta sozinho quando a
            criança vai bem e diminui quando precisa de mais apoio.
          </p>
        </Card>
      )}

      <Card className="flex flex-col gap-3 overflow-x-auto">
        <CardTitle>Últimas sessões</CardTitle>
        {r.recentSessions.length === 0 ? (
          <CardDescription>Ainda não brincou. Toque em "Jogar agora".</CardDescription>
        ) : (
          <table className="w-full min-w-[36rem] text-left text-base" data-testid="sessoes-recentes">
            <thead className="text-sm text-tinta-suave">
              <tr>
                <th className="py-2 pr-3">Quando</th>
                <th className="py-2 pr-3">O quê</th>
                <th className="py-2 pr-3 text-right">Atividades</th>
                <th className="py-2 pr-3 text-right">Sem ajuda</th>
                <th className="py-2">Como foi</th>
              </tr>
            </thead>
            <tbody style={{ fontVariantNumeric: 'tabular-nums' }}>
              {r.recentSessions.map((s) => (
                <tr key={s.id} className="border-t border-tinta/10">
                  <td className="py-2 pr-3">{dataHora(s.startedAt)}</td>
                  <td className="py-2 pr-3">
                    {getTrail(s.trail)?.name} · {getPhase(s.trail, s.phaseId)?.name ?? s.phaseId}
                  </td>
                  <td className="py-2 pr-3 text-right">
                    {s.completedCount}/{s.plannedCount}
                  </td>
                  <td className="py-2 pr-3 text-right">{s.unaided === null ? '—' : `${s.unaided}%`}</td>
                  <td className="py-2">
                    {s.status === 'concluida'
                      ? `Terminou (${fmtMinutes(s.minutes)})`
                      : s.status === 'abandonada'
                        ? `Parou na ${(s.abandonedAtIndex ?? s.completedCount) + 1}ª`
                        : 'Em andamento'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </main>
  );
}
