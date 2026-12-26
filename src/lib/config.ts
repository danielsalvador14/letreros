import { DEFAULT_SETTINGS } from './defaults';
import { isExportDpi } from './dimensions';
import type { Settings } from './types';

export const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const bool = (v: unknown, def: boolean): boolean => (typeof v === 'boolean' ? v : def);

/** Completa con valores por defecto y corrige datos inválidos (sirve para versiones viejas o futuras). */
export function normalizeSettings(raw: unknown): Settings {
  const D = DEFAULT_SETTINGS;
  const s = isRecord(raw) ? raw : {};
  return {
    exportDpi: isExportDpi(s.exportDpi) ? s.exportDpi : D.exportDpi,
    veil: s.veil === 'dark' || s.veil === 'light' ? s.veil : D.veil,
    showLogo: bool(s.showLogo, D.showLogo),
    guides: bool(s.guides, D.guides),
    background: typeof s.background === 'string' && /^#[0-9a-f]{6}$/i.test(s.background) ? s.background : D.background,
  };
}
