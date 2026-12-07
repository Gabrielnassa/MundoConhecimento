import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import { gravar, podeGravar, type Gravacao } from '@/audio/gravador';
import { voice } from '@/audio/voice';
import { Button } from '@/components/adult/ui/button';
import { Card, CardDescription, CardTitle } from '@/components/adult/ui/card';
import { Input, Label, Select } from '@/components/adult/ui/field';
import { activitiesOfTrail, getTrail } from '@/content';
import type { Activity } from '@/content/schema';
import { EMOJIS_TREINO, emojiDaPalavra } from '@/content/treinoEmojis';
import { repo } from '@/data/repo';
import type { ChildSettings } from '@/data/types';
import { apagarVozAdulto, carregarVozesDoTreino, MAX_VOZ_BYTES, salvarVozAdulto } from '@/data/vozAdulto';
import {
  arquivoVozAdulto,
  DIAS_SEMANA,
  diasComTreino,
  MAX_PASSOS_TREINO,
  MAX_REPETICOES,
  montarTreino,
  PLANO_VAZIO,
  semanaDoTreino,
  slugPalavra,
  type PalavraTreino,
  type PlanoFala,
} from '@/engine/treino';
import { cn } from '@/lib/cn';
import { useApp } from '@/store/appStore';
import { requestSync } from '@/store/syncStore';

/** Nome curto de um exercício do lugar "Vamos falar", para a lista da fono. */
function rotulo(a: Activity): string {
  if (a.type === 'say-word') return a.say.word;
  return a.prompt.text;
}

/**
 * Treino da fono (inspirado no SofiaFala/USP): a fono escolhe os exercícios,
 * as palavras próprias (com a voz do adulto, gravada só no aparelho), quantas
 * vezes cada um se repete e em que dias. A criança vê "Treino de hoje" no
 * lugar "Vamos falar".
 */
export function TreinoEditor({ settings }: { settings: ChildSettings }) {
  const qc = useQueryClient();
  const childId = settings.childId;
  const [plano, setPlano] = useState<PlanoFala>(settings.speechPlan ?? PLANO_VAZIO);
  const [status, setStatus] = useState('');
  const { data: extra } = useQuery({
    queryKey: ['treinoExtra', childId],
    queryFn: async () => {
      const [criancas, sessoes] = await Promise.all([repo.listChildren(), repo.listSessions(childId)]);
      const outras = [];
      for (const c of criancas.filter((c) => c.id !== childId)) {
        const s = await repo.getSettings(c.id);
        if (s.speechPlan && s.speechPlan.atividades.length + s.speechPlan.palavras.length)
          outras.push({ id: c.id, nome: c.nickname, plano: s.speechPlan });
      }
      return { outras, feitos: diasComTreino(sessoes) };
    },
    staleTime: 0,
  });

  useEffect(() => {
    void carregarVozesDoTreino(childId, settings.speechPlan);
  }, [childId, settings.speechPlan]);

  const salvar = async (next: PlanoFala, msg = '✓ Treino salvo.') => {
    setPlano(next);
    const saved = await repo.saveSettings({ ...(await repo.getSettings(childId)), speechPlan: next });
    const app = useApp.getState();
    if (app.child?.id === childId) app.setSettings(saved);
    await qc.invalidateQueries({ queryKey: ['childSettings', childId] });
    requestSync();
    setStatus(msg);
  };

  const grupos = useMemo(() => {
    const acts = activitiesOfTrail('falar');
    return (getTrail('falar')?.phases ?? []).map((ph) => ({
      id: ph.id,
      nome: ph.name,
      itens: acts.filter((a) => ph.skills.includes(a.skill)),
    }));
  }, []);

  const passos = montarTreino(plano, activitiesOfTrail('falar'), childId).length;
  const total = plano.atividades.length + plano.palavras.length;
  const semana = semanaDoTreino(plano, extra?.feitos ?? new Set());

  const toggleAtividade = (id: string, on: boolean) =>
    void salvar({
      ...plano,
      atividades: on ? [...plano.atividades, id] : plano.atividades.filter((x) => x !== id),
    });
  const toggleDia = (d: number) =>
    void salvar({
      ...plano,
      dias: plano.dias.includes(d) ? plano.dias.filter((x) => x !== d) : [...plano.dias, d].sort(),
    });

  return (
    <Card className="flex flex-col gap-4" data-testid="treino-fono">
      <CardTitle>Treino da fono</CardTitle>
      <CardDescription>
        Monte o treino de fala desta criança: escolha os exercícios e as palavras, quantas vezes cada um
        repete e em que dias. A criança vê <strong>⭐ Treino de hoje</strong> no lugar "Vamos falar".
      </CardDescription>

      <fieldset>
        <legend className="mb-2 text-base font-bold">Dias da semana</legend>
        <div className="flex flex-wrap gap-2">
          {DIAS_SEMANA.map((nome, d) => {
            const on = plano.dias.includes(d);
            return (
              <button
                key={nome}
                type="button"
                aria-pressed={on}
                data-dia={d}
                onClick={() => toggleDia(d)}
                className={cn(
                  'min-h-11 min-w-14 rounded-xl border-2 px-3 text-base font-bold',
                  on ? 'border-azul bg-azul-claro' : 'border-tinta/20 bg-white text-tinta-suave',
                )}
              >
                {nome}
              </button>
            );
          })}
        </div>
        <p className="mt-1 text-sm text-tinta-suave">Nenhum dia marcado = todo dia.</p>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-base font-bold">Vezes seguidas de cada exercício</legend>
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: MAX_REPETICOES }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={plano.repeticoes === n}
              data-repeticoes={n}
              onClick={() => void salvar({ ...plano, repeticoes: n })}
              className={cn(
                'min-h-11 min-w-11 rounded-xl border-2 px-3 text-base font-bold',
                plano.repeticoes === n ? 'border-azul bg-azul-claro' : 'border-tinta/20 bg-white',
              )}
            >
              {n}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-col gap-2">
        <p className="text-base font-bold">Exercícios</p>
        {grupos.map((g) => {
          const marcados = g.itens.filter((a) => plano.atividades.includes(a.id)).length;
          return (
            <details key={g.id} className="rounded-xl border-2 border-tinta/15 bg-white px-3 py-2">
              <summary className="min-h-9 cursor-pointer text-base font-bold" data-grupo={g.id}>
                {g.nome} {marcados > 0 && <span className="text-azul">· {marcados} no treino</span>}
              </summary>
              <div className="mt-2 flex flex-wrap gap-2">
                {g.itens.map((a) => {
                  const on = plano.atividades.includes(a.id);
                  return (
                    <label
                      key={a.id}
                      className={cn(
                        'flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border-2 px-3 text-base has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-azul',
                        on ? 'border-azul bg-azul-claro font-bold' : 'border-tinta/20 bg-white',
                      )}
                    >
                      <input
                        type="checkbox"
                        className="h-5 w-5 accent-azul"
                        checked={on}
                        data-exercicio={a.id}
                        onChange={(e) => toggleAtividade(a.id, e.target.checked)}
                      />
                      {rotulo(a)}
                    </label>
                  );
                })}
              </div>
            </details>
          );
        })}
      </div>

      <PalavrasProprias
        childId={childId}
        palavras={plano.palavras}
        onChange={(palavras, msg) => void salvar({ ...plano, palavras }, msg)}
      />

      {total > 0 && (
        <p className="text-base" data-testid="treino-resumo">
          {total} item(ns) × {plano.repeticoes} = <strong>{passos} passos</strong> por treino
          {passos >= MAX_PASSOS_TREINO && ` (no máximo ${MAX_PASSOS_TREINO}, para a sessão ficar curta)`}.
        </p>
      )}

      {total > 0 && (
        <div>
          <p className="mb-2 text-base font-bold">Esta semana</p>
          <ol className="flex flex-wrap gap-2" aria-label="Treino nesta semana">
            {semana.map((d) => (
              <li
                key={d.dia}
                data-dia-semana={d.dia}
                data-feito={d.feito || undefined}
                className={cn(
                  'flex min-w-14 flex-col items-center rounded-xl border-2 px-2 py-1 text-sm',
                  d.hoje ? 'border-azul' : 'border-tinta/15',
                  d.planejado ? 'bg-white' : 'bg-[#eef0f4] text-tinta-suave',
                )}
              >
                <span className="font-bold">{d.semana}</span>
                <span aria-label={d.feito ? 'feito' : d.planejado ? 'planejado' : 'sem treino'}>
                  {d.feito ? '✅' : d.planejado ? '⭐' : '·'}
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}

      <div className="flex flex-wrap items-end gap-3">
        {!!extra?.outras.length && (
          <div className="flex flex-col gap-1">
            <Label htmlFor="copiar-treino">Usar o treino de outra criança</Label>
            <Select
              id="copiar-treino"
              value=""
              onChange={(e) => {
                const o = extra.outras.find((x) => x.id === e.target.value);
                // A voz gravada fica com a outra criança: aqui as palavras começam sem gravação.
                if (o)
                  void salvar(
                    { ...o.plano, palavras: o.plano.palavras.map((p) => ({ ...p, temVoz: false })) },
                    `✓ Treino de ${o.nome} copiado.`,
                  );
              }}
            >
              <option value="">Escolha…</option>
              {extra.outras.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.nome}
                </option>
              ))}
            </Select>
          </div>
        )}
        {total > 0 && (
          <Button
            variant="secondary"
            onClick={() => void salvar({ ...PLANO_VAZIO }, '✓ Treino apagado.')}
            data-testid="treino-limpar"
          >
            Limpar o treino
          </Button>
        )}
      </div>
      <p role="status" className="min-h-6 text-base text-tinta-suave">
        {status}
      </p>
    </Card>
  );
}

function PalavrasProprias({
  childId,
  palavras,
  onChange,
}: {
  childId: string;
  palavras: PalavraTreino[];
  onChange: (p: PalavraTreino[], msg?: string) => void;
}) {
  const [texto, setTexto] = useState('');
  const [emoji, setEmoji] = useState<string>('⭐');
  const [gravando, setGravando] = useState<{ id: string; g: Gravacao } | null>(null);
  const [aviso, setAviso] = useState('');

  const sugestao = emojiDaPalavra(texto);
  const adicionar = () => {
    const palavra = texto.trim().replace(/\s+/g, ' ');
    if (!palavra) return;
    let id = slugPalavra(palavra);
    while (palavras.some((p) => p.id === id)) id = `${id}-2`;
    onChange([...palavras, { id, palavra, emoji: sugestao ?? emoji }]);
    setTexto('');
  };

  const comecar = async (p: PalavraTreino) => {
    setAviso('');
    const g = await gravar();
    if (!g) {
      setAviso('O navegador não deixou usar o microfone. Libere o microfone para este site e tente de novo.');
      return;
    }
    setGravando({ id: p.id, g });
    const blob = await g.pronto;
    setGravando(null);
    if (!blob) return setAviso('Não deu para gravar. Tente de novo.');
    if (blob.size > MAX_VOZ_BYTES) return setAviso('A gravação ficou grande demais. Diga só a palavra.');
    await salvarVozAdulto(childId, p.id, blob);
    onChange(
      palavras.map((x) => (x.id === p.id ? { ...x, temVoz: true } : x)),
      `✓ Sua voz dizendo "${p.palavra}" foi guardada neste aparelho.`,
    );
  };

  const apagarVoz = async (p: PalavraTreino) => {
    await apagarVozAdulto(childId, p.id);
    onChange(palavras.map((x) => (x.id === p.id ? { ...x, temVoz: false } : x)));
  };

  const tirar = async (p: PalavraTreino) => {
    if (p.temVoz) await apagarVozAdulto(childId, p.id);
    onChange(palavras.filter((x) => x.id !== p.id));
  };

  return (
    <div className="flex flex-col gap-2" data-testid="palavras-proprias">
      <p className="text-base font-bold">Palavras do treino</p>
      <p className="text-sm text-tinta-suave">
        Escreva palavras do dia a dia da criança (o brinquedo favorito, o nome do bicho de casa). Você pode
        gravar a sua voz dizendo a palavra: a criança ouve uma voz conhecida. A gravação fica só neste
        aparelho e não vai para a internet.
      </p>
      <div className="flex flex-wrap items-end gap-2">
        <div className="flex flex-col gap-1">
          <Label htmlFor="nova-palavra">Palavra</Label>
          <Input
            id="nova-palavra"
            value={texto}
            maxLength={30}
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && adicionar()}
            className="w-48"
          />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="figura-palavra">Figura</Label>
          <Select
            id="figura-palavra"
            value={sugestao ?? emoji}
            disabled={!!sugestao}
            onChange={(e) => setEmoji(e.target.value)}
            className="w-24 text-2xl"
          >
            {[...new Set([...(sugestao ? [sugestao] : []), ...EMOJIS_TREINO])].map((e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ))}
          </Select>
        </div>
        <Button onClick={adicionar} disabled={!texto.trim()} data-testid="adicionar-palavra">
          Adicionar
        </Button>
      </div>
      {aviso && (
        <p role="alert" className="text-base font-bold text-[#9b1c1c]">
          {aviso}
        </p>
      )}
      {palavras.length > 0 && (
        <ul className="flex flex-col gap-2">
          {palavras.map((p) => {
            const esta = gravando?.id === p.id;
            return (
              <li
                key={p.id}
                data-palavra={p.id}
                className="flex flex-wrap items-center gap-2 rounded-xl border-2 border-tinta/15 bg-white px-3 py-2"
              >
                <span className="text-2xl" aria-hidden="true">
                  {p.emoji}
                </span>
                <span className="min-w-24 flex-1 text-base font-bold">{p.palavra}</span>
                {podeGravar() &&
                  (esta ? (
                    <Button variant="danger" onClick={() => gravando?.g.parar()}>
                      ■ Parar
                    </Button>
                  ) : (
                    <Button
                      variant="secondary"
                      disabled={!!gravando}
                      onClick={() => void comecar(p)}
                      data-testid="gravar-voz"
                    >
                      🎙️ {p.temVoz ? 'Gravar de novo' : 'Gravar minha voz'}
                    </Button>
                  ))}
                {p.temVoz && !esta && (
                  <>
                    <Button
                      variant="secondary"
                      onClick={() =>
                        void voice.speak({ text: p.palavra, file: arquivoVozAdulto(childId, p.id) })
                      }
                    >
                      ▶ Ouvir
                    </Button>
                    <Button variant="ghost" onClick={() => void apagarVoz(p)}>
                      Apagar voz
                    </Button>
                  </>
                )}
                <Button
                  variant="ghost"
                  aria-label={`Tirar ${p.palavra} do treino`}
                  onClick={() => void tirar(p)}
                  disabled={esta}
                >
                  ✕
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
