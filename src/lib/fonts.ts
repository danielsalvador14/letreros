import type { FontId, FontRole, SignFonts } from './types';

interface FontInfo {
  label: string;
  family: string;
  /** Grosor para nombre, precios y cantidades. */
  bold: number;
  /** Grosor para la descripción. */
  semibold: number;
  /** Solo tiene mayúsculas: no sirve para cantidades («kg» saldría «KG»). */
  capsOnly?: boolean;
}

/** Fuentes que se pueden elegir. Cada una se importa en `main.tsx`; el navegador solo baja las que se usan. */
export const FONTS: Record<FontId, FontInfo> = {
  oswald: { label: 'Oswald', family: 'Oswald', bold: 700, semibold: 600 },
  inter: { label: 'Inter', family: 'Inter', bold: 700, semibold: 600 },
  bebas: { label: 'Bebas Neue', family: 'Bebas Neue', bold: 400, semibold: 400, capsOnly: true },
  anton: { label: 'Anton', family: 'Anton', bold: 400, semibold: 400 },
  montserrat: { label: 'Montserrat', family: 'Montserrat', bold: 700, semibold: 600 },
  poppins: { label: 'Poppins', family: 'Poppins', bold: 700, semibold: 600 },
  roboto: { label: 'Roboto Condensed', family: 'Roboto Condensed', bold: 700, semibold: 600 },
  archivo: { label: 'Archivo Black', family: 'Archivo Black', bold: 400, semibold: 400 },
};

export const FONT_ROLES: readonly { id: FontRole; label: string }[] = [
  { id: 'title', label: 'Título' },
  { id: 'subtitle', label: 'Subtítulo' },
  { id: 'price', label: 'Precio' },
  { id: 'unit', label: 'Cantidad' },
];

const FONT_IDS = Object.keys(FONTS) as FontId[];
export const fontsFor = (role: FontRole): readonly FontId[] => FONT_IDS.filter((id) => role !== 'unit' || !FONTS[id].capsOnly);

/** Estilo CSS de una fuente. */
export const fontStyle = (id: FontId, weight: 'bold' | 'semibold' = 'bold') => ({ fontFamily: `"${FONTS[id].family}"`, fontWeight: FONTS[id][weight] });

/** Carga las fuentes elegidas: el texto se mide, así que deben estar listas antes de dibujar. */
export async function loadFonts(fonts: SignFonts): Promise<void> {
  const load = (id: FontId, weight: 'bold' | 'semibold') => document.fonts.load(`${FONTS[id][weight]} 16px "${FONTS[id].family}"`);
  await Promise.all([load(fonts.title, 'bold'), load(fonts.subtitle, 'semibold'), load(fonts.price, 'bold'), load(fonts.unit, 'bold')]);
}

/** Medidas de una fuente, como fracción del tamaño de letra. */
export interface FontMetrics {
  /** Renglón: de la línea base hacia arriba y hacia abajo. */
  ascent: number;
  descent: number;
  /** Alto de los números. */
  digit: number;
  /** Lo que el signo $ sube y baja de la línea base. */
  signUp: number;
  signDown: number;
}

const cache = new Map<FontId, FontMetrics>();

/** Mide una fuente ya cargada. Cada una deja espacios distintos, y así los precios quedan alineados con cualquiera. */
export function fontMetrics(id: FontId): FontMetrics {
  const known = cache.get(id);
  if (known) return known;
  const ctx = document.createElement('canvas').getContext('2d');
  if (!ctx) throw new Error('El navegador no permite medir las fuentes.');
  const SIZE = 1000;
  ctx.font = `${FONTS[id].bold} ${SIZE}px "${FONTS[id].family}"`;
  const one = ctx.measureText('1');
  const sign = ctx.measureText('$');
  const metrics = {
    ascent: one.fontBoundingBoxAscent / SIZE,
    descent: one.fontBoundingBoxDescent / SIZE,
    digit: one.actualBoundingBoxAscent / SIZE,
    signUp: sign.actualBoundingBoxAscent / SIZE,
    signDown: sign.actualBoundingBoxDescent / SIZE,
  };
  cache.set(id, metrics);
  return metrics;
}
