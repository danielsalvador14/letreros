import type { Catalog, Price, RowIssue, Sign, SignSize } from './types';

const LIMITS = { name: 80, description: 120, unit: 30, location: 40, rows: 1000 };

/** Minúsculas, sin acentos ni espacios a los lados: para comparar lo que se escribe a mano. */
export const fold = (s: string): string => s.normalize('NFD').replace(/\p{M}/gu, '').trim().toLowerCase();

const toText = (v: unknown, max = 200): string =>
  (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '').replace(/\s+/g, ' ').trim().slice(0, max);

/** Acepta 45, «45.5», «$1,250.00»; null si no es un precio mayor que cero. */
export function parsePrice(v: unknown): number | null {
  let n: number;
  if (typeof v === 'number') n = v;
  else {
    const s = toText(v).replace(/^\$\s*/, '');
    if (!/^(\d+|\d{1,3}(,\d{3})+)(\.\d+)?$/.test(s)) return null;
    n = Number(s.replaceAll(',', ''));
  }
  n = Math.round(n * 100) / 100;
  return Number.isFinite(n) && n > 0 && n < 1_000_000 ? n : null;
}

/** 45 → «45»; 45.5 → «45.50»; 1250 → «1,250». */
export const formatPrice = (n: number): string =>
  n.toLocaleString('es-MX', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });

/** Pesos y centavos por separado: 45 → [«45», «00»]; 1250.5 → [«1,250», «50»]. */
export function splitPrice(n: number): [string, string] {
  const [whole, cents] = n.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).split('.');
  return [whole, cents];
}

const SIZES: Record<string, SignSize> = { grande: 'grande', mediano: 'mediano', pequeno: 'pequeno' };
const INACTIVE = ['no', 'false', 'falso', '0'];
const stem = (file: string): string => fold(file).replace(/\.[a-z]+$/, '');

/**
 * Convierte la hoja de cálculo (la primera fila son los encabezados) en letreros.
 * Las filas con errores se informan y no detienen a las demás.
 */
export function parseCatalog(
  rows: readonly (readonly unknown[])[],
  photoVersions: ReadonlyMap<string, string>,
  locationNames: readonly unknown[] = [],
): Catalog {
  const headers = (rows[0] ?? []).map((h) => fold(toText(h)));
  const missing = ['nombre', 'precio', 'tipo'].filter((h) => !headers.includes(h));
  if (missing.length) throw new Error(`Falta en la hoja de cálculo: ${missing.map((h) => `«${h}»`).join(', ')}. Los encabezados van en la fila 1.`);

  const files = [...photoVersions.keys()];
  const findPhoto = (wanted: string): string | null =>
    files.find((f) => fold(f) === fold(wanted)) ?? files.find((f) => stem(f) === fold(wanted)) ?? null;

  // Por su forma simplificada: «botanas» y «Botanas» son la misma ubicación
  const known = new Map<string, string>();
  const findLocation = (v: unknown): string | null => {
    const name = toText(v, LIMITS.location);
    if (!name) return null;
    if (!known.has(fold(name))) known.set(fold(name), name);
    return known.get(fold(name)) ?? null;
  };
  locationNames.forEach(findLocation);

  const signs: Sign[] = [];
  const issues: RowIssue[] = [];
  const seen = new Map<string, number>();

  rows.slice(1, LIMITS.rows + 1).forEach((cells, i) => {
    const row = i + 2;
    const get = (header: string): unknown => cells[headers.indexOf(header)];
    const warn = (message: string) => issues.push({ row, message, skipped: false });
    const skip = (message: string) => issues.push({ row, message, skipped: true });

    // Las casillas de «activo» sin marcar no cuentan como contenido
    const hasContent = cells.some((c, col) => headers[col] !== 'activo' && toText(c) !== '');
    if (!hasContent || INACTIVE.includes(fold(toText(get('activo'))))) return;

    const name = toText(get('nombre'), LIMITS.name);
    if (!name) {
      const product = toText(get('producto'));
      return skip(product ? `«${product}» no está en la pestaña «Productos».` : 'Falta el nombre.');
    }
    const size = SIZES[fold(toText(get('tipo')))];
    if (!size) return skip(`${name}: el tipo debe ser «grande», «mediano» o «pequeño».`);
    const main = parsePrice(get('precio'));
    if (main === null) return skip(`${name}: el precio falta o no es válido.`);

    const prices: [Price, ...Price[]] = [{ value: main, unit: toText(get('cantidad'), LIMITS.unit) }];
    for (const n of [2, 3]) {
      if (toText(get(`precio${n}`)) === '') continue;
      const value = parsePrice(get(`precio${n}`));
      if (value === null) warn(`${name}: «precio${n}» no es válido y no se muestra.`);
      else prices.push({ value, unit: toText(get(`cantidad${n}`), LIMITS.unit) });
    }

    const description = toText(get('descripcion'), LIMITS.description);
    const wanted = toText(get('foto'));
    const photo = wanted ? findPhoto(wanted) : null;
    if (!wanted) warn(`${name}: no tiene foto.`);
    else if (!photo) warn(`${name}: no se encontró la foto «${wanted}».`);

    const locations = ['ubicacion', 'ubicacion2', 'ubicacion3'].map((h) => findLocation(get(h))).filter((l) => l !== null);

    const key = [name, description, size, prices[0].unit].map(fold).join('|');
    const repeated = seen.get(key) ?? 0;
    seen.set(key, repeated + 1);
    signs.push({ id: repeated ? `${key}|${repeated}` : key, name, description, prices, size, photo, locations: [...new Set(locations)] });
  });
  if (rows.length - 1 > LIMITS.rows) issues.push({ row: LIMITS.rows + 2, message: `Solo se leen las primeras ${LIMITS.rows} filas.`, skipped: true });

  const locations = [...known.values()].filter((l) => signs.some((s) => s.locations.includes(l)));
  return { signs, issues, photoVersions, locations };
}

/**
 * Letreros por imprimir. Con una ubicación, solo los suyos; con todas, en el orden de las ubicaciones y
 * con una copia para cada lugar donde va el producto. Al final, los que no tienen ubicación.
 */
export function printList(signs: readonly Sign[], locations: readonly string[], only: string): readonly Sign[] {
  const at = (location: string) => signs.filter((s) => s.locations.includes(location));
  return only ? at(only) : [...locations.flatMap(at), ...signs.filter((s) => !s.locations.length)];
}
