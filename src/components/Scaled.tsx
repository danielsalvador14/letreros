import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { CM_TO_PX, type Size } from '../lib/dimensions';

interface ScaledProps {
  /** Tamaño real del contenido, en cm. */
  size: Size;
  children: ReactNode;
}

/** Muestra algo de tamaño real completo y centrado, a la escala que permita el espacio disponible. */
export default function Scaled({ size, children }: ScaledProps) {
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
    <div ref={areaRef} className="flex h-full items-center justify-center overflow-hidden">
      <div className="flex-none shadow-2xl" style={{ width: w * scale, height: h * scale }}>
        <div style={{ width: w, height: h, transform: `scale(${scale})`, transformOrigin: 'top left' }}>{children}</div>
      </div>
    </div>
  );
}
