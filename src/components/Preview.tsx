import type { ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Scaled from './Scaled';
import { Segmented } from './ui';
import type { Size } from '../lib/dimensions';

/** Hojas como salen de la impresora, o letreros ya doblados dentro de la mica. */
export type View = 'impresion' | 'enmicado';
const VIEWS = [
  { value: 'impresion', label: 'Impresión' },
  { value: 'enmicado', label: 'Enmicado' },
] as const;

interface PreviewProps {
  view: View;
  onView: (view: View) => void;
  /** Tamaño real de la hoja o la mica, en cm. */
  size: Size;
  label: string;
  /** Aviso debajo de los botones. */
  note?: string;
  onPrev?: () => void;
  onNext?: () => void;
  children: ReactNode;
}

const btnCls = 'rounded p-2 hover:bg-white/10 disabled:opacity-30';

/** Una hoja o una mica completa y los botones para cambiar de vista y avanzar. */
export default function Preview({ view, onView, size, label, note, onPrev, onNext, children }: PreviewProps) {
  return (
    <main className="flex h-[40dvh] flex-none flex-col bg-[#2a2f3a] md:h-auto md:min-w-0 md:flex-1">
      <div className="flex flex-none flex-wrap items-center justify-center gap-x-4 px-2 pt-1 text-sm">
        <div className="w-44">
          <Segmented<View> options={VIEWS} value={view} onChange={onView} />
        </div>
        <div className="flex min-w-0 items-center gap-1">
          <button type="button" onClick={onPrev} disabled={!onPrev} aria-label={view === 'enmicado' ? 'Mica anterior' : 'Hoja anterior'} className={btnCls}>
            <ChevronLeft size={18} />
          </button>
          <span className="truncate">{label}</span>
          <button type="button" onClick={onNext} disabled={!onNext} aria-label={view === 'enmicado' ? 'Mica siguiente' : 'Hoja siguiente'} className={btnCls}>
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
      {note && <p className="flex-none px-3 pb-1 text-center text-xs text-amber-300">{note}</p>}
      <div className="min-h-0 flex-1 px-3 pb-3 md:px-8 md:pb-8">
        <Scaled size={size}>{children}</Scaled>
      </div>
    </main>
  );
}
