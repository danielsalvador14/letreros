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
  // Oficio México, no el «legal» de EE. UU. (35.56 cm)
  oficio: { label: 'Oficio', w: 21.59, h: 34 },
};
export const PAPER_IDS: readonly PaperId[] = ['carta', 'oficio'];
export const isPaper = (v: unknown): v is PaperId => (PAPER_IDS as readonly unknown[]).includes(v);
/** «Carta · 21.6 × 27.9 cm» */
export const paperLabel = (id: PaperId): string => `${PAPERS[id].label} · ${PAPERS[id].w.toFixed(1)} × ${PAPERS[id].h.toFixed(1)} cm`;

/** Máximos de los ajustes, en cm. */
export const MAX_MARGIN = 1.5;
export const MAX_GAP = 3;

export type PageLayout = Pick<Settings, 'paper' | 'margin' | 'gap'>;

/** Orilla de cada cara sin texto ni logo: muchas impresoras no imprimen hasta el borde. */
export const SAFE_MARGIN = 0.8;

export const SIZE_LABELS: Record<SignSize, string> = { mediano: 'Mediano', pequeno: 'Pequeño' };

/** Letreros de cada tipo que caben en una hoja, uno junto al otro. */
export const PER_SHEET: Record<SignSize, number> = { mediano: 1, pequeno: 2 };

/** Pieza sin doblar: las dos caras, una sobre otra. */
export function pieceSize(size: SignSize, { paper, margin, gap }: PageLayout): Size {
  const n = PER_SHEET[size];
  return { w: (PAPERS[paper].w - 2 * margin - gap * (n - 1)) / n, h: PAPERS[paper].h - 2 * margin };
}

/** Una cara ya doblada. */
export function faceSize(size: SignSize, layout: PageLayout): Size {
  const { w, h } = pieceSize(size, layout);
  return { w, h: h / 2 };
}

export const toExportPx = ({ w, h }: Size, dpi: ExportDpi): Size => ({ w: Math.round((w / 2.54) * dpi), h: Math.round((h / 2.54) * dpi) });

/** Reparte los letreros en hojas de un solo tipo: primero los medianos y luego los pequeños, de dos en dos. */
export function layoutSheets(signs: readonly Sign[]): Sign[][] {
  return (['mediano', 'pequeno'] as const).flatMap((size) => {
    const group = signs.filter((s) => s.size === size);
    const n = PER_SHEET[size];
    return Array.from({ length: Math.ceil(group.length / n) }, (_, i) => group.slice(i * n, (i + 1) * n));
  });
}
