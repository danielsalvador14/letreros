import type { CSSProperties, ReactNode } from 'react';

interface ShadedTextProps {
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

/**
 * Texto con la sombra de `--shade`. La sombra va en una copia por debajo de todas las letras: si fuera en el
 * mismo texto, la de los centavos mancharía el precio. Necesita un contenedor con `isolate`.
 */
export function ShadedText({ className = '', style, children }: ShadedTextProps) {
  return (
    <div className={`relative ${className}`} style={style}>
      <div aria-hidden className="absolute inset-0" style={{ zIndex: -1, color: 'transparent', textShadow: 'var(--shade, none)' }}>
        {children}
      </div>
      {children}
    </div>
  );
}

interface PatchProps {
  color: string;
  round?: boolean;
}

/**
 * Mancha difuminada detrás de su contenedor. Es solo la sombra de una caja que queda fuera de la cara:
 * así no se nota la orilla de la caja, y `FitBox` no la cuenta al medir.
 */
export function Patch({ color, round }: PatchProps) {
  return (
    <div
      className="absolute inset-y-0 w-full"
      style={{ zIndex: -1, left: '-100cm', borderRadius: round ? '50%' : '0.5cm', boxShadow: `100cm 0 0.9cm 0.3cm ${color}` }}
    />
  );
}
