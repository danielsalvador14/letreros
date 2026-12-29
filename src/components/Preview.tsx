import type { ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Scaled from './Scaled';
import type { Size } from '../lib/dimensions';

interface PreviewProps {
  /** Tamaño real de la hoja, en cm. */
  size: Size;
  label: string;
  onPrev?: () => void;
  onNext?: () => void;
  children: ReactNode;
}

const btnCls = 'rounded p-2 hover:bg-white/10 disabled:opacity-30';

/** Vista de impresión: una hoja completa y los botones para cambiar de hoja. */
export default function Preview({ size, label, onPrev, onNext, children }: PreviewProps) {
  return (
    <main className="flex h-[40dvh] flex-none flex-col bg-[#2a2f3a] md:h-auto md:min-w-0 md:flex-1">
      <div className="flex flex-none items-center justify-center gap-1 px-2 text-sm">
        <button type="button" onClick={onPrev} disabled={!onPrev} aria-label="Hoja anterior" className={btnCls}>
          <ChevronLeft size={18} />
        </button>
        <span className="truncate">{label}</span>
        <button type="button" onClick={onNext} disabled={!onNext} aria-label="Hoja siguiente" className={btnCls}>
          <ChevronRight size={18} />
        </button>
      </div>
      <div className="min-h-0 flex-1 px-3 pb-3 md:px-8 md:pb-8">
        <Scaled size={size}>{children}</Scaled>
      </div>
    </main>
  );
}
