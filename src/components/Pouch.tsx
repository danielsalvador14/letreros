import SignFace from './SignFace';
import { faceSize, isTurned, PER_SHEET, SHEETS_PER_POUCH } from '../lib/dimensions';
import type { Settings, Sign } from '../lib/types';

const cm = (v: number): string => `${v}cm`;
const CUT = '0.06cm dashed #dc2626';

interface PouchProps {
  /** Hojas cuyos letreros van en esta mica: un grande, o renglones de letreros doblados. */
  sheets: readonly (readonly Sign[])[];
  settings: Settings;
  photoOf: (sign: Sign) => string | null;
}

/** Mica a tamaño real en cm, con los letreros ya doblados y por dónde cortarla; con un grande horizontal se muestra acostada. Solo es una guía: no se exporta. */
export default function Pouch({ sheets, settings, photoOf }: PouchProps) {
  const { w, h } = settings.pouch;
  const first = sheets[0]?.[0];
  if (first?.size === 'grande') {
    const turned = isTurned('grande', settings);
    return (
      <div className="sheet flex items-center justify-center overflow-hidden bg-sky-100" style={{ width: cm(turned ? h : w), height: cm(turned ? w : h), borderRadius: '0.4cm' }}>
        <SignFace sign={first} settings={settings} photo={photoOf(first)} />
      </div>
    );
  }
  return (
    <div className="sheet relative flex flex-col justify-evenly overflow-hidden bg-sky-100" style={{ width: cm(w), height: cm(h), borderRadius: '0.4cm' }}>
      {Array.from({ length: SHEETS_PER_POUCH }, (_, row) => {
        const signs = sheets[row] ?? [];
        const size = signs[0]?.size ?? 'pequeno';
        const face = faceSize(size, settings);
        return (
          <div key={row} className="flex flex-none justify-evenly">
            {Array.from({ length: PER_SHEET[size] }, (_, i) =>
              signs[i] ? (
                <SignFace key={i} sign={signs[i]} settings={settings} photo={photoOf(signs[i])} />
              ) : (
                <div
                  key={i}
                  className="flex flex-none items-center justify-center text-sky-700"
                  style={{ width: cm(face.w), height: cm(face.h), border: '0.06cm dashed currentColor', fontSize: '1cm' }}
                >
                  Libre
                </div>
              ),
            )}
            {PER_SHEET[size] > 1 && (
              <div className="absolute left-1/2" style={{ top: `${(row * 100) / SHEETS_PER_POUCH}%`, height: `${100 / SHEETS_PER_POUCH}%`, borderLeft: CUT }} />
            )}
          </div>
        );
      })}
      <div className="absolute inset-x-0 top-1/2" style={{ borderTop: CUT }} />
    </div>
  );
}
