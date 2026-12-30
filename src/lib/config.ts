import { DEFAULT_SETTINGS } from './defaults';
import { isExportDpi, isPaper, MAX_POUCH, MAX_SEPARATION, MIN_POUCH } from './dimensions';
import { FONT_ROLES, fontsFor } from './fonts';
import { PACK_INFO } from './units';
import type { Settings } from './types';

export const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const bool = (v: unknown, def: boolean): boolean => (typeof v === 'boolean' ? v : def);
const num = (v: unknown, min: number, max: number, def: number): number => (typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : def);

/** Completa con valores por defecto y corrige datos inválidos (sirve para versiones viejas o futuras). */
export function normalizeSettings(raw: unknown): Settings {
  const D = DEFAULT_SETTINGS;
  const s = isRecord(raw) ? raw : {};
  const units = isRecord(s.units) ? s.units : {};
  const fonts = isRecord(s.fonts) ? s.fonts : {};
  const pouch = isRecord(s.pouch) ? s.pouch : {};
  return {
    exportDpi: isExportDpi(s.exportDpi) ? s.exportDpi : D.exportDpi,
    veil: s.veil === 'dark' || s.veil === 'light' ? s.veil : D.veil,
    shadeStyle: s.shadeStyle === 'letters' || s.shadeStyle === 'patch' ? s.shadeStyle : D.shadeStyle,
    shadeLevel: s.shadeLevel === 'soft' || s.shadeLevel === 'medium' || s.shadeLevel === 'strong' ? s.shadeLevel : D.shadeLevel,
    showLogo: bool(s.showLogo, D.showLogo),
    guides: bool(s.guides, D.guides),
    background: typeof s.background === 'string' && /^#[0-9a-f]{6}$/i.test(s.background) ? s.background : D.background,
    units: PACK_INFO.reduce((all, { id, options }) => ({ ...all, [id]: options.find((o) => o === units[id]) ?? D.units[id] }), D.units),
    fonts: FONT_ROLES.reduce((all, { id }) => ({ ...all, [id]: fontsFor(id).find((f) => f === fonts[id]) ?? D.fonts[id] }), D.fonts),
    orientation: s.orientation === 'vertical' || s.orientation === 'horizontal' ? s.orientation : D.orientation,
    paper: isPaper(s.paper) ? s.paper : D.paper,
    separation: num(s.separation, 0, MAX_SEPARATION, D.separation),
    pouch: {
      w: num(pouch.w, MIN_POUCH.w, MAX_POUCH.w, D.pouch.w),
      h: num(pouch.h, MIN_POUCH.h, MAX_POUCH.h, D.pouch.h),
    },
  };
}
