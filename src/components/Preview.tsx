import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { CM_TO_PX, type Size } from '../lib/dimensions';

interface PreviewProps {
  /** Tamaño real de lo que se muestra, en cm. */
  size: Size;
  label: string;
  onPrev?: () => void;
  onNext?: () => void;
  /** Vuelve a las hojas del PDF. */
  onBack?: () => void;
  children: ReactNode;
}

const btnCls = 'rounded p-2 hover:bg-white/10 disabled:opacity-30';

/** Muestra la hoja o el letrero completo, a la escala que permita la pantalla. */
export default function Preview({ size, label, onPrev, onNext, onBack, children }: PreviewProps) {
  const areaRef = useRef<HTMLDivElement>(null);
  const [area, setArea] = useState<Size>({ w: 600, h: 800 });

  useLayoutEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setArea({ w: entry.contentRect.width, h: entry.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const w = size.w * CM_TO_PX;
  const h = size.h * CM_TO_PX;
  const scale = Math.max(0.05, Math.min(area.w / w, area.h / h));
  return (
    <main className="flex h-[40dvh] flex-none flex-col bg-[#2a2f3a] md:h-auto md:min-w-0 md:flex-1">
      <div className="flex flex-none items-center justify-center gap-1 px-2 text-sm">
        {onBack ? (
          <button type="button" onClick={onBack} title="Ver las hojas del PDF" aria-label="Ver las hojas del PDF" className={btnCls}>
            <X size={18} />
          </button>
        ) : (
          <button type="button" onClick={onPrev} disabled={!onPrev} aria-label="Hoja anterior" className={btnCls}>
            <ChevronLeft size={18} />
          </button>
        )}
        <span className="truncate">{label}</span>
        {!onBack && (
          <button type="button" onClick={onNext} disabled={!onNext} aria-label="Hoja siguiente" className={btnCls}>
            <ChevronRight size={18} />
          </button>
        )}
      </div>
      <div className="min-h-0 flex-1 px-3 pb-3 md:px-8 md:pb-8">
        <div ref={areaRef} className="flex h-full items-center justify-center overflow-hidden">
          <div className="flex-none shadow-2xl" style={{ width: w * scale, height: h * scale }}>
            <div style={{ width: w, height: h, transform: `scale(${scale})`, transformOrigin: 'top left' }}>{children}</div>
          </div>
        </div>
      </div>
    </main>
  );
}
