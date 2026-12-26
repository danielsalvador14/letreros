import type { Ref } from 'react';
import SignFace from './SignFace';
import { pieceSize, SHEET } from '../lib/dimensions';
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
  const { w, h } = pieceSize(sign.size);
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

/** Hoja carta a tamaño real en cm: un mediano o dos pequeños. Es el nodo que se exporta a PDF. */
export default function Sheet({ signs, settings, photoOf }: SheetProps) {
  return (
    <div className="sheet relative flex overflow-hidden bg-white" style={{ width: cm(SHEET.w), height: cm(SHEET.h) }}>
      {signs.map((s) => (
        <Piece key={s.id} sign={s} settings={settings} photo={photoOf(s)} />
      ))}
      {settings.guides && signs[0]?.size === 'pequeno' && (
        <div className="absolute inset-y-0 left-1/2" style={{ width: '0.02cm', background: GUIDE, ['--dir' as string]: 'to bottom' }} />
      )}
    </div>
  );
}
