import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'motion/react';
import { useNavigate } from 'react-router';
import { EXTRAS } from '@/audio/phrases';
import { rotinaSpeech } from '@/audio/recordings';
import { sfx } from '@/audio/sfx';
import { voice } from '@/audio/voice';
import { BigButton } from '@/components/child/BigButton';
import { TopBar } from '@/components/child/TopBar';
import {
  ROTINA_PADRAO,
  agoraEDepois,
  feitosHoje,
  passosDaRotina,
  type DiaRotina,
  type PassoRotina,
} from '@/content/rotina';
import { repo } from '@/data/repo';
import { soltarConfete } from '@/lib/confetti';
import { cn } from '@/lib/cn';
import { useApp } from '@/store/appStore';
import { hojeLocal, rotinaKey } from './rotinaDia';

/**
 * Minha rotina: agenda visual do dia. Mostra o que é AGORA e o que vem
 * DEPOIS (com figura, texto e voz); a criança toca em "Feito!" e a rotina
 * anda. Embaixo, o dia todo com os passos já feitos marcados. Os passos são
 * escolhidos pelo adulto (Configurações → Minha rotina); o dia recomeça
 * sozinho no dia seguinte. Fica só no aparelho.
 */
export function RotinaPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const child = useApp((s) => s.child);
  const settings = useApp((s) => s.settings);
  const reduced = !!settings?.reducedMotion;
  const hoje = hojeLocal();
  const { data: estado } = useQuery({
    queryKey: ['rotina', child?.id, hoje],
    queryFn: async () => (await repo.getMeta<DiaRotina>(rotinaKey(child!.id))) ?? null,
    enabled: !!child,
  });
  if (!child || !settings || estado === undefined) return null;

  const passos = passosDaRotina(settings.routine?.length ? settings.routine : ROTINA_PADRAO);
  const feitos = feitosHoje(estado ?? undefined, hoje);
  const { agora, depois } = agoraEDepois(passos, feitos);

  const salvar = async (novos: string[]) => {
    await repo.setMeta(rotinaKey(child.id), { dia: hoje, feitos: novos } satisfies DiaRotina);
    await qc.invalidateQueries({ queryKey: ['rotina', child.id] });
  };

  const falarAgora = (a: PassoRotina | null, d: PassoRotina | null) =>
    void voice.sequence(
      a
        ? [EXTRAS.agora, rotinaSpeech(a), ...(d ? [EXTRAS.depois, rotinaSpeech(d)] : [])]
        : [EXTRAS.rotinaPronta],
    );

  const fazer = async () => {
    if (!agora) return;
    const novos = [...feitos, agora.id];
    sfx.musiquinha();
    soltarConfete('pequeno', reduced);
    await salvar(novos);
    const prox = agoraEDepois(passos, novos);
    void voice
      .speak(EXTRAS.feito)
      .then(
        (ok) =>
          ok && (prox.agora ? falarAgora(prox.agora, prox.depois) : void voice.speak(EXTRAS.rotinaPronta)),
      );
    if (!prox.agora) setTimeout(() => soltarConfete('grande', reduced), 400);
  };

  // Tocar num passo do dia: fala o nome; tocar de novo num feito desmarca (correção pelo adulto).
  const tocarPasso = (p: PassoRotina) => {
    sfx.play('pop');
    void voice.speak(rotinaSpeech(p));
    if (feitos.includes(p.id)) void salvar(feitos.filter((f) => f !== p.id));
  };

  return (
    <div
      className="flex h-full flex-col bg-[radial-gradient(circle_at_50%_0%,#e6f1fb_0%,#fff8ec_60%)]"
      data-testid="rotina"
    >
      <TopBar
        onListen={() => falarAgora(agora, depois)}
        onHome={() => navigate('/mundo')}
        homeLabel="Voltar ao mundo"
      >
        <h1 className="text-center text-[1.3em] font-semibold">⏰ Minha rotina</h1>
      </TopBar>

      <main className="flex min-h-0 flex-1 flex-col items-center justify-center-safe gap-4 overflow-y-auto p-3 sm:p-5">
        <AnimatePresence mode="popLayout" initial={false}>
          {agora ? (
            <motion.div
              key={agora.id}
              className="flex w-full max-w-3xl items-stretch justify-center gap-2 sm:gap-5"
              initial={{ x: 60, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -60, opacity: 0 }}
            >
              <Cartao rotulo="Agora" passo={agora} destaque onClick={() => falarAgora(agora, depois)} />
              {depois && (
                <Cartao
                  rotulo="Depois"
                  passo={depois}
                  onClick={() => void voice.speak(rotinaSpeech(depois))}
                />
              )}
            </motion.div>
          ) : (
            <motion.div
              key="pronto"
              className="flex flex-col items-center gap-2"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              data-testid="rotina-pronta"
            >
              <span className="text-[clamp(4rem,14vh,7rem)] leading-none" aria-hidden="true">
                🎉
              </span>
              <p className="text-[1.3em] font-semibold">Tudo feito hoje!</p>
            </motion.div>
          )}
        </AnimatePresence>

        {agora && (
          <BigButton
            tom="verde"
            className="text-[1.2em]"
            onClick={() => void fazer()}
            data-testid="feito"
            semSom
          >
            ✅ Feito!
          </BigButton>
        )}

        <ol
          className="flex max-w-4xl flex-wrap justify-center gap-2 pt-2"
          aria-label="Meu dia"
          data-testid="dia"
        >
          {passos.map((p) => {
            const feito = feitos.includes(p.id);
            const atual = agora?.id === p.id;
            return (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => tocarPasso(p)}
                  aria-label={`${p.texto}${feito ? ' (feito)' : ''}`}
                  data-passo={p.id}
                  data-feito={feito || undefined}
                  className={cn(
                    'borda-crianca relative flex h-20 w-20 items-center justify-center rounded-2xl text-[2.4rem] leading-none',
                    feito ? 'bg-verde-claro' : 'bg-cartao',
                    atual && 'ring-4 ring-estrela',
                  )}
                >
                  <span className={feito ? 'opacity-50' : ''} aria-hidden="true">
                    {p.emoji}
                  </span>
                  {feito && (
                    <span className="absolute -top-2 -right-2 text-[1.4rem]" aria-hidden="true">
                      ✅
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ol>
      </main>
    </div>
  );
}

function Cartao({
  rotulo,
  passo,
  destaque = false,
  onClick,
}: {
  rotulo: string;
  passo: PassoRotina;
  destaque?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-testid={destaque ? 'agora' : 'depois'}
      data-passo={passo.id}
      className={cn(
        'borda-crianca flex flex-col items-center justify-center gap-2 rounded-[2rem] p-4 shadow-[0_6px_0_0_var(--color-borda)]',
        destaque
          ? 'min-h-48 w-[min(16rem,52vw)] bg-estrela-claro sm:min-h-56 sm:w-72'
          : 'min-h-36 w-[min(12rem,36vw)] self-center bg-cartao opacity-80 sm:min-h-44 sm:w-52',
      )}
    >
      <span className="text-[0.85em] font-semibold tracking-wide text-tinta-suave uppercase">{rotulo}</span>
      <span
        className={cn(
          'leading-none',
          destaque ? 'text-[clamp(3.5rem,14vw,5rem)]' : 'text-[clamp(2.6rem,10vw,3.6rem)]',
        )}
        aria-hidden="true"
      >
        {passo.emoji}
      </span>
      <span
        className={cn('text-center leading-tight font-semibold', destaque ? 'text-[1.05em]' : 'text-[0.9em]')}
      >
        {passo.texto}
      </span>
    </button>
  );
}
