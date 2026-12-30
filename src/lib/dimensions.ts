import type { ExportDpi, PaperId, Settings, Sign, SignSize } from './types';

// Todas las medidas físicas en centímetros.
export const CSS_DPI = 96; // 1in CSS = 96px
export const CM_TO_PX = CSS_DPI / 2.54;

/** Resoluciones de exportación: 360 DPI y su doble. */
export const EXPORT_DPI_OPTIONS: readonly ExportDpi[] = [360, 720];
export const DEFAULT_EXPORT_DPI: ExportDpi = 360;

export const isExportDpi = (v: unknown): v is ExportDpi => (EXPORT_DPI_OPTIONS as readonly unknown[]).includes(v);

export interface Size {
  w: number;
  h: number;
}

/** Hojas verticales. El doblez va a la mitad del alto en los dos tipos de letrero. */
export const PAPERS: Record<PaperId, Size & { label: string }> = {
  carta: { label: 'Carta', w: 21.59, h: 27.94 },
};
export const PAPER_IDS: readonly PaperId[] = ['carta'];
export const isPaper = (v: unknown): v is PaperId => (PAPER_IDS as readonly unknown[]).includes(v);
/** «Carta · 21.6 × 27.9 cm» */
export const paperLabel = (id: PaperId): string => `${PAPERS[id].label} · ${PAPERS[id].w.toFixed(1)} × ${PAPERS[id].h.toFixed(1)} cm`;

/** Límites de los ajustes, en cm. */
export const MAX_SEPARATION = 2;
export const MIN_POUCH: Size = { w: 20, h: 26 };
export const MAX_POUCH: Size = { w: 25, h: 32 };

export type PageLayout = Pick<Settings, 'paper' | 'separation' | 'pouch' | 'orientation'>;

/** Orilla de cada cara sin texto ni logo: muchas impresoras no imprimen hasta el borde. */
export const SAFE_MARGIN = 0.8;

export const SIZE_LABELS: Record<SignSize, string> = { grande: 'Grande', mediano: 'Mediano', pequeno: 'Pequeño' };

/** Letreros de cada tipo que caben en una hoja, uno junto al otro. Ya doblados, ocupan un renglón de la mica; el grande la ocupa completa. */
export const PER_SHEET: Record<SignSize, number> = { grande: 1, mediano: 1, pequeno: 2 };
/** Renglones de letreros doblados en una mica: cada uno sale de una hoja. */
export const SHEETS_PER_POUCH = 2;

/** Letrero acostado: en la hoja y en la mica va de lado. */
export const isTurned = (size: SignSize, { orientation }: Pick<Settings, 'orientation'>): boolean => size === 'grande' && orientation === 'horizontal';

/** Una cara, al derecho y ya doblada: lo que deja libre la separación en la mica, sin pasar de lo que cabe en la hoja. */
export function faceSize(size: SignSize, layout: PageLayout): Size {
  const { paper, separation, pouch } = layout;
  if (size === 'grande') {
    const w = Math.min(PAPERS[paper].w, pouch.w - 2 * separation);
    const h = Math.min(PAPERS[paper].h, pouch.h - 2 * separation);
    return isTurned(size, layout) ? { w: h, h: w } : { w, h };
  }
  const n = PER_SHEET[size];
  return {
    w: Math.min(PAPERS[paper].w, pouch.w - separation * (n + 1)) / n,
    h: Math.min(PAPERS[paper].h / 2, (pouch.h - separation * (SHEETS_PER_POUCH + 1)) / SHEETS_PER_POUCH),
  };
}

/** Pieza sin doblar, al derecho: las dos caras, una sobre otra. El grande no se dobla y lleva una sola. */
export function pieceSize(size: SignSize, layout: PageLayout): Size {
  const { w, h } = faceSize(size, layout);
  return { w, h: size === 'grande' ? h : h * 2 };
}

export const toExportPx = ({ w, h }: Size, dpi: ExportDpi): Size => ({ w: Math.round((w / 2.54) * dpi), h: Math.round((h / 2.54) * dpi) });

/** Reparte los letreros en hojas de un solo tipo: primero los grandes, luego los medianos y al final los pequeños, de dos en dos. */
export function layoutSheets(signs: readonly Sign[]): Sign[][] {
  return (['grande', 'mediano', 'pequeno'] as const).flatMap((size) => {
    const group = signs.filter((s) => s.size === size);
    const n = PER_SHEET[size];
    return Array.from({ length: Math.ceil(group.length / n) }, (_, i) => group.slice(i * n, (i + 1) * n));
  });
}

export const isLargeSheet = (sheet: readonly Sign[]): boolean => sheet[0]?.size === 'grande';

/** Junta las hojas de cada mica. Cada grande lleva la suya. Como los medianos van primero, el que sobra comparte mica con dos pequeños. */
export function layoutPouches(sheets: readonly Sign[][]): Sign[][][] {
  const folded = sheets.filter((s) => !isLargeSheet(s));
  return [
    ...sheets.filter(isLargeSheet).map((s) => [s]),
    ...Array.from({ length: Math.ceil(folded.length / SHEETS_PER_POUCH) }, (_, i) => folded.slice(i * SHEETS_PER_POUCH, (i + 1) * SHEETS_PER_POUCH)),
  ];
}

/** Qué cabe en los cuartos de mica que quedan libres. */
const FREE_SPACE: Record<number, string> = {
  1: 'sobra 1/4 de la última mica: cabe 1 pequeño más',
  2: 'sobra la mitad de la última mica: caben 2 pequeños o 1 mediano más',
  3: 'sobran 3/4 de la última mica: caben 3 pequeños, o 1 mediano y 1 pequeño más',
};

/** Aviso del espacio sin usar; null si las micas quedan llenas. Solo la última puede quedar incompleta. */
export function freeSpace(sheets: readonly Sign[][]): string | null {
  const quarters = sheets.filter((s) => !isLargeSheet(s)).flat().reduce((sum, s) => sum + 2 / PER_SHEET[s.size], 0);
  return FREE_SPACE[(4 - (quarters % 4)) % 4] ?? null;
}
