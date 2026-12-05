import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { EXTRAS } from '@/audio/phrases';
import { pranchaSpeech } from '@/audio/recordings';
import { sfx } from '@/audio/sfx';
import { voice } from '@/audio/voice';
import { TopBar } from '@/components/child/TopBar';
import { MAX_FRASE, PRANCHA, textoDoCartao, type Cartao } from '@/content/prancha';
import { cn } from '@/lib/cn';
import { useApp } from '@/store/appStore';

type Escolhido = { id: number; cartao: Cartao };

/**
 * Falar com figuras (prancha de comunicação): toque numa figura e o app
 * fala por você; as figuras vão para a faixa de cima e viram uma frase.
 * Sempre disponível, sem pontos nem acertos: é para a criança se comunicar.
 */
export function PranchaPage() {
  const navigate = useNavigate();
  const tratamento = useApp((s) => s.child?.tratamento);
  const [categoria, setCategoria] = useState(PRANCHA[0]!.id);
  const [frase, setFrase] = useState<Escolhido[]>([]);
  const [n, setN] = useState(0);
  const cat = PRANCHA.find((c) => c.id === categoria) ?? PRANCHA[0]!;
  const texto = (c: Cartao) => textoDoCartao(c, tratamento);

  const tocarCartao = (c: Cartao) => {
    sfx.play('pop');
    void voice.speak(pranchaSpeech(texto(c)));
    setFrase((f) => [...f, { id: n, cartao: c }].slice(-MAX_FRASE));
    setN((x) => x + 1);
  };

  const falarFrase = () => {
    if (!frase.length) return;
    void voice.sequence(frase.map((e) => pranchaSpeech(texto(e.cartao))));
  };

  const botaoTira =
    'borda-crianca flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-[1.9rem] leading-none shadow-[0_4px_0_0_var(--color-borda)] active:translate-y-1 active:shadow-none disabled:opacity-40';

  return (
    <div className="flex h-full flex-col" data-testid="prancha">
      <TopBar
        onListen={() => void voice.speak(EXTRAS.toqueFigura)}
        onHome={() => navigate('/mundo')}
        homeLabel="Voltar ao mundo"
      >
        <h1 className="text-center text-[1.3em] font-semibold">🗣️ Falar com figuras</h1>
      </TopBar>

      {/* Faixa da frase: as figuras tocadas, o botão de falar tudo, apagar. */}
      <div className="mx-3 mt-2 flex items-center gap-2 rounded-[1.5rem] border-4 border-borda bg-cartao p-2 sm:mx-5">
        <ol
          className="flex min-h-20 min-w-0 flex-1 items-center gap-2 overflow-x-auto"
          aria-label="Minha frase"
          data-testid="frase"
        >
          <AnimatePresence initial={false}>
            {frase.map((e) => (
              <motion.li
                key={e.id}
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.4, opacity: 0 }}
                className="flex shrink-0 flex-col items-center rounded-2xl bg-azul-claro px-2 py-1"
              >
                <span className="text-[2.2rem] leading-none" aria-hidden="true">
                  {e.cartao.emoji}
                </span>
                <span className="text-[0.7em] font-semibold whitespace-nowrap">{texto(e.cartao)}</span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ol>
        <button
          type="button"
          aria-label="Falar a frase"
          data-testid="falar-frase"
          disabled={!frase.length}
          onClick={falarFrase}
          className={cn(botaoTira, 'h-20 w-20 bg-verde-claro text-[2.4rem]')}
        >
          <span aria-hidden="true">▶️</span>
        </button>
        <button
          type="button"
          aria-label="Apagar a última figura"
          disabled={!frase.length}
          onClick={() => setFrase((f) => f.slice(0, -1))}
          className={cn(botaoTira, 'bg-cartao')}
        >
          <span aria-hidden="true">⌫</span>
        </button>
      </div>

      <nav className="flex flex-wrap justify-center gap-2 px-3 pt-3" aria-label="Grupos de figuras">
        {PRANCHA.map((c) => (
          <button
            key={c.id}
            type="button"
            data-categoria={c.id}
            aria-pressed={c.id === categoria}
            onClick={() => {
              sfx.play('pop');
              setCategoria(c.id);
              void voice.speak(pranchaSpeech(c.nome));
            }}
            className={cn(
              'borda-crianca flex min-h-16 items-center gap-2 rounded-full px-4 text-[0.9em] font-semibold',
              c.id === categoria ? 'bg-estrela-claro ring-4 ring-estrela' : 'bg-cartao',
            )}
          >
            <span className="text-[1.6rem] leading-none" aria-hidden="true">
              {c.emoji}
            </span>
            {c.nome}
          </button>
        ))}
      </nav>

      <main className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-5">
        <ul className="mx-auto grid max-w-4xl grid-cols-3 gap-3 sm:gap-4" aria-label={cat.nome}>
          {cat.cartoes.map((c) => (
            <li key={c.texto}>
              <button
                type="button"
                data-cartao={c.texto}
                onClick={() => tocarCartao(c)}
                className="borda-crianca flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-[1.5rem] bg-cartao p-1 shadow-[0_5px_0_0_var(--color-borda)] active:translate-y-1 active:shadow-[0_2px_0_0_var(--color-borda)]"
              >
                <span className="text-[clamp(2.4rem,9vw,4rem)] leading-none" aria-hidden="true">
                  {c.emoji}
                </span>
                <span className="text-center text-[0.85em] leading-tight font-semibold">{texto(c)}</span>
              </button>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
