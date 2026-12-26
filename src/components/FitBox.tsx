import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';

interface FitBoxProps {
  /** Cambia cuando cambia el contenido: obliga a medir otra vez. */
  fitKey: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

/**
 * Caja que reduce su texto hasta que cabe. El contenido mide sus letras con `calc(… * var(--fit))`.
 * Las fuentes ya están cargadas cuando se dibuja (ver `main.tsx`).
 */
export default function FitBox({ fitKey, className, style, children }: FitBoxProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;
    const fits = (scale: number): boolean => {
      outer.style.setProperty('--fit', String(scale));
      // Alto de la caja y no `scrollHeight`, que suma el espacio vacío que trae la fuente arriba y abajo.
      // 1 px de tolerancia por el redondeo de las medidas.
      return inner.offsetHeight <= outer.clientHeight + 1 && inner.scrollWidth <= outer.clientWidth + 1;
    };
    if (fits(1)) return;
    let low = 0.15;
    let high = 1;
    for (let i = 0; i < 8; i++) {
      const mid = (low + high) / 2;
      if (fits(mid)) low = mid;
      else high = mid;
    }
    fits(low);
  }, [fitKey]);

  return (
    <div ref={outerRef} className={className} style={style}>
      <div ref={innerRef}>{children}</div>
    </div>
  );
}
