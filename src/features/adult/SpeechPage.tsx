import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { StatTile } from '@/components/adult/charts/StatTile';
import { Card, CardDescription, CardTitle } from '@/components/adult/ui/card';
import { Avatar } from '@/components/child/Avatar';
import { activitiesOfTrail } from '@/content';
import { GRUPOS_SOM, SONS } from '@/content/sons';
import { repo } from '@/data/repo';
import type { Child, ChildSettings, SpeechTrial } from '@/data/types';
import { speechBySkill, speechBySound, speechSummary } from '@/engine/speechReport';
import { cn } from '@/lib/cn';
import { useApp } from '@/store/appStore';
import { TreinoEditor } from './TreinoEditor';
import { requestSync } from '@/store/syncStore';

const NIVEL_FALA: Record<number, string> = {
  1: '1 · bem curtinho',
  2: '2',
  3: '3',
  4: '4 · mais comprido',
};

const NOTA: Record<string, string> = {
  conseguiu: '😀 Conseguiu',
  com_ajuda: '🙂 Com ajuda',
  ainda_nao: '🌱 Ainda não',
};

const TIPO: Record<string, string> = {
  mouth: 'Boca',
  blow: 'Sopro',
  sound: 'Som comprido',
  syllables: 'Sílabas',
  'say-word': 'Palavra',
  phrase: 'Frase',
  'fale-agora': 'Agora fale!',
};

const dataHora = (iso: string) =>
  iso
    ? new Date(iso).toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '—';
const segundos = (ms: number | null) => (ms === null ? '—' : `${(ms / 1000).toFixed(1).replace('.', ',')} s`);

/** Quantos exercícios do lugar "Falar" treinam cada som. */
const EXERCICIOS_POR_SOM = new Map(
  SONS.map((s) => [s.id, activitiesOfTrail('falar').filter((a) => a.phonemes?.includes(s.id)).length]),
);

/**
 * Área da fono: escolher os sons em foco no lugar "Falar" e ver a evolução
 * por som e por etapa. Sem áudio guardado: só o que foi medido no aparelho e
 * as notas do adulto (modo fono).
 */
export function SpeechPage() {
  const { childId = '' } = useParams();
  const { data } = useQuery({
    queryKey: ['fala', childId],
    queryFn: async () => {
      const child = await repo.getChild(childId);
      if (!child) return null;
      const [settings, trials] = await Promise.all([
        repo.getSettings(childId),
        repo.listSpeechTrials(childId),
      ]);
      return { child, settings, trials };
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
  return <SpeechView key={childId} {...data} />;
}

function SpeechView({
  child,
  settings,
  trials,
}: {
  child: Child;
  settings: ChildSettings;
  trials: SpeechTrial[];
}) {
  const resumo = speechSummary(trials);
  const porSom = speechBySound(trials);
  const porEtapa = speechBySkill(trials);
  const ultimas = [...trials].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 15);

  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-5 p-4 sm:p-6" data-testid="fala-fono">
      <div className="flex flex-wrap items-center gap-4">
        <Avatar id={child.avatar} className="h-16 w-16" />
        <div className="min-w-48 flex-1">
          <h1 className="text-2xl font-extrabold">Fala de {child.nickname}</h1>
          <p className="text-base text-tinta-suave">
            Treino de fala no lugar "Vamos falar" e o "Agora fale!" depois dos acertos.
          </p>
        </div>
        <Link to={`/adulto/crianca/${child.id}/config`} className="text-base font-bold text-azul underline">
          ⚙️ Microfone e modo fono
        </Link>
      </div>

      <TreinoEditor settings={settings} />
      <SonsDoTreino settings={settings} />

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4" aria-label="Resumo da fala">
        <StatTile label="Tentativas de fala" value={resumo.tentativas} note="desde o começo" />
        <StatTile
          label="Percebidas pelo microfone"
          value={resumo.tentativas ? `${resumo.microfonePct}%` : '—'}
          note="o resto foi pelo toque"
        />
        <StatTile label="Notas do adulto" value={resumo.notas} note="no modo fono" />
        <StatTile
          label="Conseguiu"
          value={resumo.notas ? `${resumo.conseguiuPct}%` : '—'}
          note="das notas do adulto"
        />
      </section>

      {trials.length === 0 ? (
        <Card>
          <CardDescription data-testid="fala-vazia">
            Ainda não há tentativas de fala. Elas aparecem aqui depois de brincar no lugar "Vamos falar" ou de
            responder um "Agora fale!".
          </CardDescription>
        </Card>
      ) : (
        <>
          <Card className="flex flex-col gap-3 overflow-x-auto">
            <CardTitle>Por etapa</CardTitle>
            <table className="w-full min-w-[36rem] text-left text-base" data-testid="fala-etapas">
              <thead className="text-sm text-tinta-suave">
                <tr>
                  <th className="py-2 pr-3">Etapa</th>
                  <th className="py-2 pr-3 text-right">Tentativas</th>
                  <th className="py-2 pr-3">Nível agora*</th>
                  <th className="py-2 pr-3 text-right">Som mais comprido</th>
                  <th className="py-2">Última vez</th>
                </tr>
              </thead>
              <tbody style={{ fontVariantNumeric: 'tabular-nums' }}>
                {porEtapa.map((e) => (
                  <tr key={e.id} className="border-t border-tinta/10">
                    <td className="py-2 pr-3 font-bold">{e.nome}</td>
                    <td className="py-2 pr-3 text-right">{e.tentativas}</td>
                    <td className="py-2 pr-3">{e.nivel === null ? '—' : NIVEL_FALA[e.nivel]}</td>
                    <td className="py-2 pr-3 text-right">{segundos(e.maiorSomMs)}</td>
                    <td className="py-2">{dataHora(e.ultima)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-sm text-tinta-suave">
              * O nível sobe com a prática (a cada 3 tentativas nas 9 últimas): som mais comprido, mais
              sílabas, mais movimentos. "Ainda não" do modo fono não conta, e o nível volta a ficar mais
              fácil.
            </p>
          </Card>

          <Card className="flex flex-col gap-3 overflow-x-auto">
            <CardTitle>Por som</CardTitle>
            {porSom.length ? (
              <table className="w-full min-w-[36rem] text-left text-base" data-testid="fala-sons">
                <thead className="text-sm text-tinta-suave">
                  <tr>
                    <th className="py-2 pr-3">Som</th>
                    <th className="py-2 pr-3 text-right">Tentativas</th>
                    <th className="py-2 pr-3 text-right">Pelo microfone</th>
                    <th className="py-2 pr-3 text-right">😀</th>
                    <th className="py-2 pr-3 text-right">🙂</th>
                    <th className="py-2 pr-3 text-right">🌱</th>
                    <th className="py-2">Última vez</th>
                  </tr>
                </thead>
                <tbody style={{ fontVariantNumeric: 'tabular-nums' }}>
                  {porSom.map((s) => (
                    <tr key={s.id} className="border-t border-tinta/10" data-som={s.id}>
                      <td className="py-2 pr-3">
                        <span className="font-bold">{s.label}</span>{' '}
                        <span className="text-tinta-suave">({s.exemplo})</span>
                      </td>
                      <td className="py-2 pr-3 text-right">{s.tentativas}</td>
                      <td className="py-2 pr-3 text-right">{s.microfonePct}%</td>
                      <td className="py-2 pr-3 text-right">{s.conseguiu}</td>
                      <td className="py-2 pr-3 text-right">{s.comAjuda}</td>
                      <td className="py-2 pr-3 text-right">{s.aindaNao}</td>
                      <td className="py-2">{dataHora(s.ultima)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <CardDescription>Ainda sem tentativas de um som específico.</CardDescription>
            )}
            <p className="text-sm text-tinta-suave">
              😀 Conseguiu · 🙂 Com ajuda · 🌱 Ainda não: notas do adulto no modo fono. No "Agora fale!", o
              som é o primeiro da palavra. O app não reconhece palavras: o microfone só percebe que houve
              fala.
            </p>
          </Card>

          <Card className="flex flex-col gap-3 overflow-x-auto">
            <CardTitle>Últimas tentativas</CardTitle>
            <table className="w-full min-w-[36rem] text-left text-base" data-testid="fala-ultimas">
              <thead className="text-sm text-tinta-suave">
                <tr>
                  <th className="py-2 pr-3">Quando</th>
                  <th className="py-2 pr-3">Exercício</th>
                  <th className="py-2 pr-3">Alvo</th>
                  <th className="py-2 pr-3">Percebido por</th>
                  <th className="py-2 pr-3 text-right">Duração</th>
                  <th className="py-2">Nota</th>
                </tr>
              </thead>
              <tbody style={{ fontVariantNumeric: 'tabular-nums' }}>
                {ultimas.map((t) => (
                  <tr key={t.id} className="border-t border-tinta/10">
                    <td className="py-2 pr-3">{dataHora(t.createdAt)}</td>
                    <td className="py-2 pr-3">{TIPO[t.kind] ?? t.kind}</td>
                    <td className="py-2 pr-3 font-bold">{t.target}</td>
                    <td className="py-2 pr-3">{t.source === 'microfone' ? '🎙️ microfone' : '👆 toque'}</td>
                    <td className="py-2 pr-3 text-right">{segundos(t.soundMs)}</td>
                    <td className="py-2">{t.rating ? NOTA[t.rating] : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </>
      )}
    </main>
  );
}

/** Sons em foco: no lugar "Falar", as fases mostram primeiro os exercícios desses sons. */
function SonsDoTreino({ settings }: { settings: ChildSettings }) {
  const qc = useQueryClient();
  const [alvos, setAlvos] = useState<string[]>(settings.speechTargets ?? []);
  const [salvo, setSalvo] = useState(false);

  const salvar = async (next: string[]) => {
    setAlvos(next);
    setSalvo(false);
    const saved = await repo.saveSettings({
      ...(await repo.getSettings(settings.childId)),
      speechTargets: next,
    });
    const app = useApp.getState();
    if (app.child?.id === settings.childId) app.setSettings(saved);
    await qc.invalidateQueries({ queryKey: ['childSettings', settings.childId] });
    requestSync();
    setSalvo(true);
  };
  const toggle = (id: string, on: boolean) =>
    void salvar(
      on ? SONS.map((s) => s.id).filter((s) => s === id || alvos.includes(s)) : alvos.filter((s) => s !== id),
    );

  const grupos = Object.entries(GRUPOS_SOM) as [keyof typeof GRUPOS_SOM, string][];
  return (
    <Card className="flex flex-col gap-3" data-testid="sons-treino">
      <CardTitle>Sons em foco</CardTitle>
      <CardDescription>
        Marque os sons que a fono quer treinar agora. No lugar "Vamos falar", cada fase mostra primeiro os
        exercícios desses sons. Sem nenhum marcado, o treino segue a ordem padrão: boca, sopro, sons, sílabas,
        palavras e frases.
      </CardDescription>
      {grupos.map(([g, nome]) => (
        <fieldset key={g}>
          <legend className="mb-2 text-base font-bold">{nome}</legend>
          <div className="flex flex-wrap gap-2">
            {SONS.filter((s) => s.grupo === g).map((s) => {
              const on = alvos.includes(s.id);
              const n = EXERCICIOS_POR_SOM.get(s.id) ?? 0;
              return (
                <label
                  key={s.id}
                  className={cn(
                    'flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border-2 px-3 py-1 text-base has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-azul',
                    on ? 'border-azul bg-azul-claro font-bold' : 'border-tinta/20 bg-white',
                  )}
                >
                  <input
                    type="checkbox"
                    className="h-5 w-5 accent-azul"
                    checked={on}
                    onChange={(e) => toggle(s.id, e.target.checked)}
                    data-som-alvo={s.id}
                  />
                  <span>
                    {s.label} <span className="text-tinta-suave">· {s.exemplo}</span>
                    {n === 0 && <span className="block text-sm text-tinta-suave">só no "Agora fale!"</span>}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}
      <p role="status" className="min-h-6 text-base text-tinta-suave">
        {salvo && (alvos.length ? `✓ Salvo: ${alvos.length} som(ns) em foco.` : '✓ Salvo: ordem padrão.')}
      </p>
    </Card>
  );
}
