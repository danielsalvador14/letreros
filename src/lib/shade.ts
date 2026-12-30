import type { ShadeLevel, Veil } from './types';

/** Opacidad por intensidad: `edge` marca el borde de la letra, `halo` la separa del fondo y `patch` es la mancha. */
const LEVELS: Record<ShadeLevel, { edge: number; halo: number; patch: number }> = {
  soft: { edge: 0.55, halo: 0.4, patch: 0.4 },
  medium: { edge: 0.8, halo: 0.65, patch: 0.55 },
  strong: { edge: 1, halo: 0.95, patch: 0.7 },
};

const color = (veil: Veil, alpha: number): string => (veil === 'dark' ? `rgba(0,0,0,${alpha})` : `rgba(255,255,255,${alpha})`);

/**
 * Sombra de las letras; sirve para `text-shadow` y `box-shadow`. Crece con la letra (em), y la parte
 * fija (cm) la marca más en los textos chicos, que son los que más se pierden sobre la foto.
 */
export function textShade(veil: Veil, level: ShadeLevel): string {
  const { edge, halo } = LEVELS[level];
  const near = `0 0 calc(0.03em + 0.04cm) ${color(veil, edge)}`;
  // Repetida: difuminada una sola vez, casi no se nota en las letras delgadas
  return `${near}, ${near}, ${near}, ${near}, 0 0 calc(0.12em + 0.15cm) ${color(veil, halo)}, 0 0 calc(0.25em + 0.3cm) ${color(veil, halo)}`;
}

/** Sombra del logo: `drop-shadow` sigue su forma. */
export function logoShade(veil: Veil, level: ShadeLevel): string {
  const { edge, halo } = LEVELS[level];
  return `drop-shadow(0 0 0.04cm ${color(veil, edge)}) drop-shadow(0 0 0.2cm ${color(veil, halo)})`;
}

export const patchColor = (veil: Veil, level: ShadeLevel): string => color(veil, LEVELS[level].patch);
