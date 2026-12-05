import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Button } from '@/components/adult/ui/button';
import { Card, CardDescription, CardTitle } from '@/components/adult/ui/card';
import { Choice, Hint, Input, Label, Switch } from '@/components/adult/ui/field';
import { Avatar } from '@/components/child/Avatar';
import { TRAILS } from '@/content';
import { PASSOS_ROTINA, ROTINA_PADRAO } from '@/content/rotina';
import type { TrailId } from '@/content/schema';
import { repo } from '@/data/repo';
import { supabaseEnabled } from '@/data/supabase';
import type { Child, ChildSettings } from '@/data/types';
import { useApp } from '@/store/appStore';
import { requestSync } from '@/store/syncStore';
import { ClassroomJoin } from './ClassroomJoin';
import { SpeechSettings } from './SpeechSettings';

/** Configurações da criança (seção 9.2 do SPEC). Tudo pode mudar a qualquer hora. */
export function ChildSettingsPage() {
  const { childId = '' } = useParams();
  const { data, isLoading } = useQuery({
    queryKey: ['childSettings', childId],
    queryFn: async () => {
      const child = await repo.getChild(childId);
      return child ? { child, settings: await repo.getSettings(childId) } : null;
    },
  });
  if (isLoading) return null;
  if (!data)
    return (
      <main className="mx-auto max-w-2xl p-6">
        <p className="text-lg">Criança não encontrada.</p>
        <Link to="/adulto" className="text-azul underline">
          Voltar
        </Link>
      </main>
    );
  return <SettingsForm child={data.child} initial={data.settings} key={childId} />;
}

function SettingsForm({ child, initial }: { child: Child; initial: ChildSettings }) {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [s, setS] = useState<ChildSettings>(initial);
  const [demo, setDemo] = useState(child.demo ?? false);
  const [salvo, setSalvo] = useState(false);
  const [confirmar, setConfirmar] = useState('');
  const set = <K extends keyof ChildSettings>(k: K, v: ChildSettings[K]) => {
    setSalvo(false);
    setS((cur) => ({ ...cur, [k]: v }));
  };

  const toggleTrail = (id: TrailId, on: boolean) => {
    const next = on ? [...s.trailsEnabled, id] : s.trailsEnabled.filter((t) => t !== id);
    if (next.length)
      set(
        'trailsEnabled',
        TRAILS.map((t) => t.id).filter((t) => next.includes(t)),
      );
  };

  const salvar = async (e: React.FormEvent) => {
    e.preventDefault();
    const saved = await repo.saveSettings(s);
    if (demo !== (child.demo ?? false)) await repo.updateChild({ ...child, demo });
    const app = useApp.getState();
    if (app.child?.id === child.id) app.setSettings(saved);
    await qc.invalidateQueries();
    requestSync();
    setSalvo(true);
  };

  const apagar = async () => {
    await repo.deleteChild(child.id);
    if (useApp.getState().child?.id === child.id) useApp.getState().clearChild();
    await qc.invalidateQueries();
    requestSync();
    navigate('/adulto');
  };

  return (
    <main className="mx-auto max-w-2xl p-4 sm:p-6">
      <form onSubmit={(e) => void salvar(e)} className="flex flex-col gap-5">
        <div className="flex items-center gap-4">
          <Avatar id={child.avatar} className="h-16 w-16" />
          <div>
            <h1 className="text-2xl font-extrabold">Configurações de {child.nickname}</h1>
            <Link to={`/adulto/crianca/${child.id}/editar`} className="text-base text-azul underline">
              Mudar apelido, avatar ou idade
            </Link>
          </div>
        </div>

        <Card className="flex flex-col gap-4">
          <CardTitle>Brincadeiras</CardTitle>
          <Choice
            legend="Atividades por vez"
            name="porSessao"
            value={s.activitiesPerSession}
            onChange={(v) => set('activitiesPerSession', v)}
            options={[3, 4, 5, 6, 7, 8, 10].map((n) => ({ value: n, label: String(n) }))}
          />
          <div>
            <Choice
              legend="Máximo de opções na tela"
              name="opcoes"
              value={s.maxOptions}
              onChange={(v) => set('maxOptions', v)}
              options={[
                { value: 2, label: '2' },
                { value: 3, label: '3' },
                { value: 4, label: '4' },
              ]}
            />
            <Hint>O app começa com 2 e aumenta sozinho quando a criança vai bem, até este limite.</Hint>
          </div>
          <fieldset>
            <legend className="mb-2 text-base font-bold">Lugares liberados</legend>
            {TRAILS.map((t) => (
              <Switch
                key={t.id}
                id={`trilha-${t.id}`}
                label={t.name}
                checked={s.trailsEnabled.includes(t.id)}
                onChange={(on) => toggleTrail(t.id, on)}
              />
            ))}
            <Hint>Pelo menos um lugar fica ligado.</Hint>
          </fieldset>
          <Switch
            id="proxima"
            label='Esperar toque em "Próxima"'
            description="Desligado: depois do acerto, a próxima atividade vem sozinha."
            checked={s.requireNextTap}
            onChange={(v) => set('requireNextTap', v)}
          />
          <Switch
            id="liberarFases"
            label="Liberar todas as fases"
            description="Útil para o professor escolher a fase que quer trabalhar."
            checked={s.unlockAllPhases}
            onChange={(v) => set('unlockAllPhases', v)}
          />
          <Choice
            legend="Tempo por dia"
            name="limite"
            value={s.dailyLimitMin ?? 0}
            onChange={(v) => set('dailyLimitMin', v === 0 ? null : v)}
            options={[
              { value: 0, label: 'Sem limite' },
              { value: 10, label: '10 min' },
              { value: 15, label: '15 min' },
              { value: 20, label: '20 min' },
              { value: 30, label: '30 min' },
            ]}
          />
          <Hint>Quando o tempo acaba, o mascote diz "Hora de descansar!". Sem contagem regressiva.</Hint>
        </Card>

        <Card className="flex flex-col gap-4">
          <CardTitle>Som</CardTitle>
          <Switch id="voz" label="Voz ligada" checked={s.voiceOn} onChange={(v) => set('voiceOn', v)} />
          <Choice
            legend="Velocidade da voz"
            name="velocidade"
            value={s.voiceRate}
            onChange={(v) => set('voiceRate', v)}
            options={[
              { value: 0.8, label: 'Devagar' },
              { value: 1, label: 'Normal' },
              { value: 1.15, label: 'Rápida' },
            ]}
          />
          <div>
            <Label htmlFor="volume">Volume: {Math.round(s.volume * 100)}%</Label>
            <Input
              id="volume"
              type="range"
              min={0}
              max={1}
              step={0.1}
              value={s.volume}
              onChange={(e) => set('volume', Number(e.target.value))}
              className="min-h-11 px-0"
            />
          </div>
          <Switch
            id="musica"
            label="Música de fundo"
            description="Abaixa sozinha quando a voz fala."
            checked={s.musicOn}
            onChange={(v) => set('musicOn', v)}
          />
          <Switch
            id="musiquinha"
            label="Musiquinha a cada acerto"
            description='Desligada, o acerto toca só um "plim" curto.'
            checked={s.jinglesOn ?? true}
            onChange={(v) => set('jinglesOn', v)}
          />
        </Card>

        <Card className="flex flex-col gap-3">
          <CardTitle>⏰ Minha rotina</CardTitle>
          <CardDescription>
            Escolha os passos do dia da criança. No lugar "Minha rotina" ela vê o que é agora e o que vem
            depois, com figura e voz, e toca em "Feito!". Ajuda nas trocas de atividade (muito útil no
            autismo).
          </CardDescription>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Passos da rotina">
            {PASSOS_ROTINA.map((p) => {
              const lista = s.routine?.length ? s.routine : ROTINA_PADRAO;
              const on = lista.includes(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={on}
                  data-rotina={p.id}
                  onClick={() => {
                    const next = on ? lista.filter((x) => x !== p.id) : [...lista, p.id];
                    if (next.length) set('routine', next);
                  }}
                  className={
                    'flex min-h-11 items-center gap-1.5 rounded-full border-2 px-3 text-base font-semibold ' +
                    (on ? 'border-azul bg-azul-claro' : 'border-tinta/20 bg-white text-tinta-suave')
                  }
                >
                  <span aria-hidden="true">{p.emoji}</span>
                  {p.texto}
                </button>
              );
            })}
          </div>
          <Hint>
            A ordem segue o dia (de manhã até a hora de dormir). A rotina recomeça sozinha a cada dia.
          </Hint>
        </Card>

        <SpeechSettings childId={child.id} s={s} set={set} />

        <Card className="flex flex-col gap-4">
          <CardTitle>Tela</CardTitle>
          <Choice
            legend="Tamanho das letras"
            name="fonte"
            value={s.fontScale}
            onChange={(v) => set('fontScale', v)}
            options={[
              { value: 1, label: 'Normal' },
              { value: 1.15, label: 'Grande' },
              { value: 1.3, label: 'Maior' },
            ]}
          />
          <Switch
            id="contraste"
            label="Alto contraste"
            description="Bordas e textos mais fortes."
            checked={s.highContrast}
            onChange={(v) => set('highContrast', v)}
          />
          <Switch
            id="movimento"
            label="Animações reduzidas"
            description="Menos movimento e sem confete."
            checked={s.reducedMotion}
            onChange={(v) => set('reducedMotion', v)}
          />
          <Switch
            id="confete"
            label="Confete na comemoração"
            description="Papel colorido caindo quando a criança acerta."
            checked={s.confettiOn ?? true}
            onChange={(v) => set('confettiOn', v)}
          />
          <div className="flex flex-col gap-1 rounded-xl bg-azul-claro/60 p-3">
            <Button
              variant="secondary"
              onClick={() => {
                setSalvo(false);
                setS((cur) => ({
                  ...cur,
                  musicOn: false,
                  jinglesOn: false,
                  confettiOn: false,
                  reducedMotion: true,
                  volume: Math.min(cur.volume, 0.6),
                }));
              }}
            >
              🌙 Modo calmo
            </Button>
            <Hint>
              Para quem se incomoda com barulho ou muito movimento (comum no autismo): sem música, sem
              confete, festa curta e volume mais baixo. Depois é só tocar em Salvar.
            </Hint>
          </div>
        </Card>

        <Card className="flex flex-col gap-2">
          <CardTitle>Pesquisa</CardTitle>
          <Switch
            id="demo"
            label="Perfil de teste/demonstração"
            description="Os dados deste perfil ficam fora da exportação da pesquisa."
            checked={demo}
            onChange={(v) => {
              setSalvo(false);
              setDemo(v);
            }}
          />
        </Card>

        <div className="sticky bottom-0 flex items-center gap-3 border-t-2 border-tinta/10 bg-[#F7F4EE] py-3">
          <Button type="submit" size="lg">
            Salvar
          </Button>
          <Button variant="secondary" size="lg" onClick={() => navigate('/adulto')}>
            Voltar
          </Button>
          {salvo && (
            <span role="status" className="text-base font-bold text-verde">
              ✓ Salvo
            </span>
          )}
        </div>
      </form>

      <ClassroomJoin child={child} />

      <Card className="mt-6 flex flex-col gap-3 border-[#9b1c1c]/40">
        <CardTitle>Apagar {child.nickname}</CardTitle>
        <CardDescription>
          Apaga a criança e TODOS os dados dela (brincadeiras, estrelas, figurinhas) neste aparelho
          {supabaseEnabled ? ' e na nuvem' : ''}. Não tem como desfazer.
        </CardDescription>
        <div>
          <Label htmlFor="confirmar">Para confirmar, escreva o apelido: {child.nickname}</Label>
          <Input
            id="confirmar"
            value={confirmar}
            onChange={(e) => setConfirmar(e.target.value)}
            autoComplete="off"
          />
        </div>
        <Button
          variant="danger"
          disabled={confirmar.trim().toLowerCase() !== child.nickname.toLowerCase()}
          onClick={() => void apagar()}
        >
          Apagar todos os dados
        </Button>
      </Card>
    </main>
  );
}
