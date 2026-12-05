/**
 * Renderiza uma "imagem" do conteúdo a partir de uma string simples, para
 * que o JSON de atividades seja fácil de escrever e revisar com a escola:
 *
 *   emoji:🍎            → emoji grande (placeholder de ilustração)
 *   shape:circulo:azul  → forma geométrica colorida
 *   color:vermelho      → mancha de tinta (aprender cores)
 *   face:feliz          → rosto ilustrado (emoções)
 *   text:A              → letra, número ou palavra em letra grande
 *   dots:3              → pontinhos de dado (quantidade)
 *   money:moeda-1       → dinheiro (moeda-10c, moeda-25c, moeda-50c, moeda-1, nota-2, nota-5, nota-10, nota-20)
 *   mascot:pingo        → mascote
 *   many:🍪:5           → grupo com N objetos (mais/menos)
 *   price:🍭:1          → objeto com etiqueta de preço em reais
 *   pin:azul:3          → pregador de roupa (cor e, opcional, letra/número)
 *   icon:memoria        → ícone próprio de fase (memoria, pregadores)
 *   img:/imagens/x.svg  → arquivo em public/ (ilustração final)
 *
 * Sufixo opcional `@0.5` muda o tamanho (ex.: `emoji:🐘@0.5` = elefante pequeno).
 */
import { FaceSvg } from './Faces';
import { MascotSvg, type MascotMood } from './Mascots';
import { parsePicture } from './parsePicture';
import { ColorBlobSvg, DotsSvg, MoneySvg, ShapeSvg } from './Shapes';
import { ClothespinSvg } from './Clothespin';
import { IconSvg } from './Icons';
import { ManyPicture, PricePicture } from './Groups';
import { asset } from '@/lib/asset';

type Props = {
  src: string;
  className?: string;
  /** Texto alternativo (área do adulto / leitores de tela). */
  alt?: string;
  mood?: MascotMood;
};

export function Picture({ src, className = '', alt, mood }: Props) {
  const { kind, args, scale } = parsePicture(src);
  const a0 = args[0] ?? '';
  const content = (() => {
    switch (kind) {
      case 'emoji':
        // Tamanho relativo ao contêiner (container query units).
        return (
          <span
            className="flex h-full w-full items-center justify-center leading-none"
            style={{ fontSize: `calc(78cqmin * ${scale})` }}
          >
            {a0}
          </span>
        );
      case 'shape':
        return <ShapeSvg forma={a0} cor={args[1] ?? 'cinza'} />;
      case 'color':
        return <ColorBlobSvg cor={a0} />;
      case 'face':
        return <FaceSvg emocao={a0} />;
      case 'dots':
        return <DotsSvg n={Number(a0) || 1} />;
      case 'money':
        return <MoneySvg id={a0} />;
      case 'mascot':
        return <MascotSvg id={a0} mood={mood} />;
      case 'many':
        return <ManyPicture emoji={a0} n={Number(args[1]) || 1} />;
      case 'price':
        return <PricePicture emoji={a0} value={args[1] ?? '1'} />;
      case 'pin':
        return <ClothespinSvg cor={a0} label={args[1]} />;
      case 'icon':
        return <IconSvg nome={a0} />;
      case 'img':
        return <img src={asset(a0)} alt="" className="h-full w-full object-contain" draggable={false} />;
      case 'text':
      default: {
        // Letra grande que cabe no contêiner (palavras longas encolhem).
        const len = Math.max(1, [...a0].length);
        return (
          <span
            className="flex h-full w-full items-center justify-center font-titulo font-semibold leading-none text-tinta"
            style={{ fontSize: `calc(min(72cqh, ${Math.round(150 / len)}cqw) * ${scale})` }}
          >
            {a0}
          </span>
        );
      }
    }
  })();
  return (
    <span
      className={`picture inline-flex items-center justify-center ${className}`}
      role={alt ? 'img' : undefined}
      aria-label={alt}
      aria-hidden={alt ? undefined : true}
      data-picture={src}
      style={
        kind === 'emoji' || kind === 'text'
          ? { containerType: 'size' }
          : scale !== 1
            ? { transform: `scale(${scale})` }
            : undefined
      }
    >
      {content}
    </span>
  );
}
