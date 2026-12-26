import type { ExportDpi, Sign, SignSize } from './types';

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

/** Hoja carta vertical. El doblez va a la mitad del alto en los dos tipos de letrero. */
export const SHEET: Size = { w: 21.59, h: 27.94 };

/** Orilla de cada cara sin texto ni logo: muchas impresoras no imprimen hasta el borde. */
export const SAFE_MARGIN = 0.8;

export const SIZE_LABELS: Record<SignSize, string> = { mediano: 'Mediano', pequeno: 'Pequeño' };

/** Letreros de cada tipo que caben en una hoja, uno junto al otro. */
export const PER_SHEET: Record<SignSize, number> = { mediano: 1, pequeno: 2 };

/** Pieza sin doblar: las dos caras, una sobre otra. */
export const pieceSize = (size: SignSize): Size => ({ w: SHEET.w / PER_SHEET[size], h: SHEET.h });

/** Una cara ya doblada. */
export const faceSize = (size: SignSize): Size => ({ w: SHEET.w / PER_SHEET[size], h: SHEET.h / 2 });

export const toExportPx = ({ w, h }: Size, dpi: ExportDpi): Size => ({ w: Math.round((w / 2.54) * dpi), h: Math.round((h / 2.54) * dpi) });

/** Reparte los letreros en hojas de un solo tipo: primero los medianos y luego los pequeños, de dos en dos. */
export function layoutSheets(signs: readonly Sign[]): Sign[][] {
  return (['mediano', 'pequeno'] as const).flatMap((size) => {
    const group = signs.filter((s) => s.size === size);
    const n = PER_SHEET[size];
    return Array.from({ length: Math.ceil(group.length / n) }, (_, i) => group.slice(i * n, (i + 1) * n));
  });
}
