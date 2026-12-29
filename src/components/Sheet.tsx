import type { Ref } from 'react';
import SignFace from './SignFace';
import { PAPERS, pieceSize } from '../lib/dimensions';
import type { Settings, Sign } from '../lib/types';

const cm = (v: number): string => `${v}cm`;
// Dos líneas de distinto tono: se distinguen sobre cualquier foto
const GUIDE = 'repeating-linear-gradient(var(--dir), rgba(255,255,255,.75) 0 0.15cm, rgba(0,0,0,.45) 0.15cm 0.3cm, transparent 0.3cm 0.5cm)';

interface PieceProps {
  sign: Sign;
  settings: Settings;
  photo: string | null;
  ref?: Ref<HTMLDivElement>;
}

/** Letrero sin doblar: la cara de arriba va de cabeza para que ambas se lean bien al doblarlo. */
export function Piece({ sign, settings, photo, ref }: PieceProps) {
  const { w, h } = pieceSize(sign.size, settings);
  return (
    <div ref={ref} className="sheet relative flex-none overflow-hidden bg-white" style={{ width: cm(w), height: cm(h) }}>
      <div style={{ transform: 'rotate(180deg)' }}>
        <SignFace sign={sign} settings={settings} photo={photo} />
      </div>
      <SignFace sign={sign} settings={settings} photo={photo} />
      {settings.guides && <div className="absolute inset-x-0 top-1/2" style={{ height: '0.02cm', background: GUIDE, ['--dir' as string]: 'to right' }} />}
    </div>
  );
}

interface SheetProps {
  signs: readonly Sign[];
  settings: Settings;
  photoOf: (sign: Sign) => string | null;
}

/** Hoja a tamaño real en cm: un mediano o dos pequeños. Es el nodo que se exporta a PDF. */
export default function Sheet({ signs, settings, photoOf }: SheetProps) {
  const { margin, gap, paper } = settings;
  // Corte entre los pequeños: una línea, o una junto a cada letrero si hay separación
  const edge = margin + pieceSize('pequeno', settings).w;
  const cuts = gap > 0 ? [edge, edge + gap] : [edge];
  return (
    <div
      className="sheet relative flex overflow-hidden bg-white"
      style={{ width: cm(PAPERS[paper].w), height: cm(PAPERS[paper].h), padding: cm(margin), gap: cm(gap) }}
    >
      {signs.map((s, i) => (
        <Piece key={i} sign={s} settings={settings} photo={photoOf(s)} />
      ))}
      {settings.guides &&
        signs[0]?.size === 'pequeno' &&
        cuts.map((x) => (
          <div key={x} className="absolute inset-y-0" style={{ left: cm(x), width: '0.02cm', background: GUIDE, ['--dir' as string]: 'to bottom' }} />
        ))}
    </div>
  );
}
