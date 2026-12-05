import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/adult/ui/button';
import { Card, CardDescription, CardTitle } from '@/components/adult/ui/card';
import { Hint, Input, Label, Switch } from '@/components/adult/ui/field';
import { Avatar } from '@/components/child/Avatar';
import { TRAILS } from '@/content';
import type { TrailId } from '@/content/schema';
import { getGuardianId } from '@/data/guardian';
import { repo } from '@/data/repo';
import type { Child, Classroom } from '@/data/types';
import { buildReport, fmtMinutes } from '@/engine/report';
import { uid } from '@/lib/random';
import { requestSync } from '@/store/syncStore';
import { newInviteCode } from './inviteCode';

type Summary = {
  child: Child;
  week: number;
  unaided: number | null;
  mastered: number;
  lastPlayed: string | null;
};

async function loadClassrooms() {
  const [classrooms, children] = await Promise.all([repo.listClassrooms(), repo.listChildren()]);
  const summaries = new Map<string, Summary>();
  for (const child of children) {
    const [sessions, attempts, progress] = await Promise.all([
      repo.listSessions(child.id),
      repo.listAttempts(child.id),
      repo.getProgressMap(child.id),
    ]);
    const r = buildReport({ sessions, attempts, progress: Object.values(progress) });
    summaries.set(child.id, {
      child,
      week: r.thisWeekMinutes,
      unaided: r.unaided30d,
      mastered: r.mastered.length,
      lastPlayed: sessions.at(-1)?.startedAt ?? null,
    });
  }
  return {
    classrooms: classrooms.sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    children,
    summaries,
  };
}

/** Turmas do professor: criar turma, escolher lugares, acompanhar as crianças. */
export function ClassroomsPage() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ['turmas'], queryFn: loadClassrooms, staleTime: 0 });
  const [nome, setNome] = useState('');

  if (!data) return null;

  const criar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) return;
    const existing = new Set(data.classrooms.map((c) => c.inviteCode));
    let code = newInviteCode();
    while (existing.has(code)) code = newInviteCode();
    await repo.saveClassroom({
      id: uid(),
      name: nome.trim().slice(0, 60),
      teacherId: await getGuardianId(),
      inviteCode: code,
      childIds: [],
      assignedTrails: TRAILS.map((t) => t.id),
      createdAt: new Date().toISOString(),
      synced: 0,
    });
    setNome('');
    requestSync();
    await qc.invalidateQueries({ queryKey: ['turmas'] });
  };

  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-5 p-4 sm:p-6">
      <h1 className="text-2xl font-extrabold">Turmas</h1>
      <Card>
        <form onSubmit={(e) => void criar(e)} className="flex flex-col gap-3">
          <CardTitle>Nova turma</CardTitle>
          <CardDescription>
            Para o professor acompanhar várias crianças. Cada turma tem um código: o responsável usa o código
            nas Configurações da criança para o professor ver a evolução de outro aparelho.
          </CardDescription>
          <div>
            <Label htmlFor="nomeTurma">Nome da turma</Label>
            <Input id="nomeTurma" value={nome} maxLength={60} onChange={(e) => setNome(e.target.value)} />
            <Hint>Ex.: "Turma do Sol – manhã". Não use o nome da escola se não quiser.</Hint>
          </div>
          <div>
            <Button type="submit" disabled={!nome.trim()}>
              Criar turma
            </Button>
          </div>
        </form>
      </Card>
      {data.classrooms.length === 0 && <p className="text-base text-tinta-suave">Nenhuma turma ainda.</p>}
      {data.classrooms.map((c) => (
        <ClassroomCard key={c.id} classroom={c} children={data.children} summaries={data.summaries} />
      ))}
    </main>
  );
}

function ClassroomCard({
  classroom,
  children,
  summaries,
}: {
  classroom: Classroom;
  children: Child[];
  summaries: Map<string, Summary>;
}) {
  const qc = useQueryClient();
  const [editando, setEditando] = useState(false);
  const [apagando, setApagando] = useState(false);
  const members = classroom.childIds.map((id) => summaries.get(id)).filter((s): s is Summary => !!s);

  const salvar = async (c: Classroom) => {
    await repo.saveClassroom(c);
    requestSync();
    await qc.invalidateQueries({ queryKey: ['turmas'] });
  };

  const toggleChild = (id: string, on: boolean) =>
    void salvar({
      ...classroom,
      childIds: on ? [...classroom.childIds, id] : classroom.childIds.filter((x) => x !== id),
    });

  const toggleTrail = (id: TrailId, on: boolean) => {
    const next = on ? [...classroom.assignedTrails, id] : classroom.assignedTrails.filter((t) => t !== id);
    if (next.length)
      void salvar({ ...classroom, assignedTrails: TRAILS.map((t) => t.id).filter((t) => next.includes(t)) });
  };

  /** Aplica os lugares da turma nas crianças deste aparelho. */
  const aplicarLugares = async () => {
    for (const id of classroom.childIds) {
      const s = await repo.getSettings(id);
      await repo.saveSettings({ ...s, trailsEnabled: classroom.assignedTrails });
    }
    requestSync();
    await qc.invalidateQueries();
  };

  return (
    <Card className="flex flex-col gap-4" data-turma={classroom.name}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <CardTitle>{classroom.name}</CardTitle>
          <p className="text-base">
            Código da turma:{' '}
            <strong className="font-mono text-lg tracking-widest">{classroom.inviteCode}</strong>
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => setEditando((v) => !v)}>
            {editando ? 'Pronto' : 'Editar turma'}
          </Button>
        </div>
      </div>

      {editando && (
        <div className="flex flex-col gap-4 rounded-xl bg-[#F7F4EE] p-4">
          <fieldset>
            <legend className="mb-1 text-base font-bold">Crianças deste aparelho na turma</legend>
            {children.length === 0 && <Hint>Cadastre crianças em "Crianças".</Hint>}
            {children.map((ch) => (
              <Switch
                key={ch.id}
                id={`turma-${classroom.id}-${ch.id}`}
                label={ch.nickname}
                checked={classroom.childIds.includes(ch.id)}
                onChange={(on) => toggleChild(ch.id, on)}
              />
            ))}
          </fieldset>
          <fieldset>
            <legend className="mb-1 text-base font-bold">Lugares que a turma trabalha</legend>
            {TRAILS.map((t) => (
              <Switch
                key={t.id}
                id={`turma-${classroom.id}-${t.id}`}
                label={t.name}
                checked={classroom.assignedTrails.includes(t.id)}
                onChange={(on) => toggleTrail(t.id, on)}
              />
            ))}
            <Button variant="secondary" size="sm" className="mt-2" onClick={() => void aplicarLugares()}>
              Aplicar estes lugares às crianças da turma
            </Button>
            <Hint>Só muda as crianças cadastradas neste aparelho.</Hint>
          </fieldset>
          {apagando ? (
            <div className="flex flex-col gap-2" role="group" aria-label="Confirmar apagar turma">
              <p className="text-base font-bold">
                Apagar a turma "{classroom.name}"? As crianças continuam cadastradas.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="danger"
                  size="sm"
                  onClick={async () => {
                    await repo.deleteClassroom(classroom.id);
                    requestSync();
                    await qc.invalidateQueries({ queryKey: ['turmas'] });
                  }}
                >
                  Sim, apagar
                </Button>
                <Button variant="secondary" size="sm" onClick={() => setApagando(false)}>
                  Não apagar
                </Button>
              </div>
            </div>
          ) : (
            <div>
              <Button variant="danger" size="sm" onClick={() => setApagando(true)}>
                Apagar turma
              </Button>
            </div>
          )}
        </div>
      )}

      {members.length === 0 ? (
        <CardDescription>Nenhuma criança na turma ainda.</CardDescription>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] text-left text-base">
            <thead className="text-sm text-tinta-suave">
              <tr>
                <th className="py-2 pr-3">Criança</th>
                <th className="py-2 pr-3 text-right">Nesta semana</th>
                <th className="py-2 pr-3 text-right">Sem ajuda (30 dias)</th>
                <th className="py-2 pr-3 text-right">Já sabe</th>
                <th className="py-2" />
              </tr>
            </thead>
            <tbody style={{ fontVariantNumeric: 'tabular-nums' }}>
              {members.map((m) => (
                <tr key={m.child.id} className="border-t border-tinta/10">
                  <td className="py-2 pr-3">
                    <span className="flex items-center gap-2 font-bold">
                      <Avatar id={m.child.avatar} className="h-9 w-9" />
                      {m.child.nickname}
                    </span>
                  </td>
                  <td className="py-2 pr-3 text-right">{fmtMinutes(m.week)}</td>
                  <td className="py-2 pr-3 text-right">{m.unaided === null ? '—' : `${m.unaided}%`}</td>
                  <td className="py-2 pr-3 text-right">
                    {m.mastered} habilidade{m.mastered === 1 ? '' : 's'}
                  </td>
                  <td className="py-2 text-right">
                    <Link to={`/adulto/crianca/${m.child.id}`} className="font-bold text-azul underline">
                      Ver evolução
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
