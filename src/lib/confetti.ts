import confetti from 'canvas-confetti';

const CORES = ['#F2B705', '#1F6FB2', '#1E7A4C', '#5A44C2', '#EC6FA8', '#F57C00'];

let ligado = true;

/** O adulto pode desligar o confete (configurações da criança → Tela). */
export function configurarConfete(on: boolean) {
  ligado = on;
}

/** Confete curto (≤ 1,5 s). Não roda com movimento reduzido nem desligado. */
export function soltarConfete(tamanho: 'pequeno' | 'grande', reduzido: boolean) {
  if (reduzido || !ligado) return;
  try {
    if (tamanho === 'pequeno') {
      void confetti({
        particleCount: 50,
        spread: 70,
        startVelocity: 35,
        ticks: 120,
        origin: { y: 0.65 },
        colors: CORES,
        disableForReducedMotion: true,
      });
    } else {
      void confetti({
        particleCount: 90,
        spread: 100,
        startVelocity: 45,
        ticks: 160,
        origin: { x: 0.3, y: 0.6 },
        colors: CORES,
        disableForReducedMotion: true,
      });
      void confetti({
        particleCount: 90,
        spread: 100,
        startVelocity: 45,
        ticks: 160,
        origin: { x: 0.7, y: 0.6 },
        colors: CORES,
        disableForReducedMotion: true,
      });
    }
  } catch {
    /* sem canvas (ex.: testes): ignora */
  }
}
