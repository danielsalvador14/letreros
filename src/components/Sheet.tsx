import type { Ref } from 'react';
import SignFace from './SignFace';
import { isTurned, PAPERS, PER_SHEET, pieceSize } from '../lib/dimensions';
import type { Settings, Sign } from '../lib/types';

const cm = (v: number): string => `${v}cm`;
// Dos líneas de distinto tono: se distinguen sobre cualquier foto
const GUIDE = 'repeating-linear-gradient(var(--dir), rgba(255,255,255,.75) 0 0.15cm, rgba(0,0,0,.45) 0.15cm 0.3cm, transparent 0.3cm 0.5cm)';
/** Grosor de las guías, en cm. */
const LINE = 0.02;

interface PieceProps {
  sign: Sign;
  settings: Settings;
  photo: string | null;
  ref?: Ref<HTMLDivElement>;
}

/** Letrero sin doblar, al derecho: la cara de arriba va de cabeza para que ambas se lean bien al doblarlo. El grande lleva una sola cara. */
export function Piece({ sign, settings, photo, ref }: PieceProps) {
  const { w, h } = pieceSize(sign.size, settings);
  const folded = sign.size !== 'grande';
  return (
    <div ref={ref} className="sheet relative flex-none overflow-hidden bg-white" style={{ width: cm(w), height: cm(h) }}>
      {folded && (
        <div style={{ transform: 'rotate(180deg)' }}>
          <SignFace sign={sign} settings={settings} photo={photo} />
        </div>
      )}
      <SignFace sign={sign} settings={settings} photo={photo} />
      {settings.guides && folded && <div className="absolute inset-x-0 top-1/2" style={{ height: cm(LINE), background: GUIDE, ['--dir' as string]: 'to right' }} />}
    </div>
  );
}

interface SheetProps {
  signs: readonly Sign[];
  settings: Settings;
  photoOf: (sign: Sign) => string | null;
}

/** Hoja a tamaño real en cm: un grande, un mediano o dos pequeños. Es el nodo que se exporta a PDF. */
export default function Sheet({ signs, settings, photoOf }: SheetProps) {
  const { w: W, h: H } = PAPERS[settings.paper];
  const size = signs[0]?.size ?? 'mediano';
  const n = PER_SHEET[size];
  const piece = pieceSize(size, settings);
  // El grande horizontal va de lado, para que todas las hojas salgan verticales
  const turned = isTurned(size, settings);
  const [w, h] = turned ? [piece.h, piece.w] : [piece.w, piece.h];
  // El sobrante se reparte parejo: el doblez queda a la mitad de la hoja
  const gapX = (W - n * w) / (n + 1);
  const gapY = (H - h) / 2;
  // Cortes por fuera de cada letrero; si quedan pegados, una sola línea entre los dos
  const lefts = signs.map((_, i) => gapX + i * (w + gapX));
  const cutsX = lefts.flatMap((x, i) => (i > 0 && gapX < 2 * LINE ? [x + w] : [x - LINE, x + w]));
  const cutsY = [gapY - LINE, gapY + h];
  return (
    <div
      className="sheet relative flex overflow-hidden bg-white"
      style={{ width: cm(W), height: cm(H), padding: `${cm(gapY)} ${cm(gapX)}`, gap: cm(gapX) }}
    >
      {signs.map((s, i) => (
        <div key={i} className="flex-none" style={{ width: cm(w), height: cm(h) }}>
          <div style={turned ? { transform: `translateX(${cm(w)}) rotate(90deg)`, transformOrigin: 'top left' } : undefined}>
            <Piece sign={s} settings={settings} photo={photoOf(s)} />
          </div>
        </div>
      ))}
      {settings.guides && signs.length > 0 && (
        <>
          {cutsX.map((x) => (
            <div key={`x${x}`} className="absolute inset-y-0" style={{ left: cm(x), width: cm(LINE), background: GUIDE, ['--dir' as string]: 'to bottom' }} />
          ))}
          {cutsY.map((y) => (
            <div key={`y${y}`} className="absolute inset-x-0" style={{ top: cm(y), height: cm(LINE), background: GUIDE, ['--dir' as string]: 'to right' }} />
          ))}
        </>
      )}
    </div>
  );
}
