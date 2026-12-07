import { useEffect, useRef, useState } from 'react';

/**
 * Espelho (opcional, o adulto liga em Configurações → Fala): a câmera da
 * frente aparece na tela, espelhada, para a criança ver a própria boca
 * imitando o rosto do app — o espelho da terapia fonoaudiológica. Nada é
 * gravado, fotografado ou enviado: a imagem só passa pela tela e a câmera
 * desliga quando o exercício termina. Sem câmera ou sem permissão, some.
 */
export function Espelho() {
  const ref = useRef<HTMLVideoElement>(null);
  const [ok, setOk] = useState(false);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let vivo = true;
    void navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: 'user', width: { ideal: 480 }, height: { ideal: 480 } } })
      .then((s) => {
        if (!vivo) return s.getTracks().forEach((t) => t.stop());
        stream = s;
        if (ref.current) {
          ref.current.srcObject = s;
          void ref.current.play?.()?.catch(() => {});
        }
        setOk(true);
      })
      .catch(() => setOk(false));
    return () => {
      vivo = false;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  return (
    <div
      className={ok ? 'flex flex-col items-center gap-1' : 'hidden'}
      data-testid="espelho"
      data-ligado={ok || undefined}
    >
      <video
        ref={ref}
        muted
        playsInline
        autoPlay
        aria-label="Espelho: você na tela"
        className="borda-crianca h-[clamp(8rem,28dvh,14rem)] w-[clamp(8rem,28dvh,14rem)] -scale-x-100 rounded-full bg-cartao object-cover"
      />
      <span className="text-[0.85em] font-semibold text-tinta-suave">
        <span aria-hidden="true">🪞</span> Você
      </span>
    </div>
  );
}
