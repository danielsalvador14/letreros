import { DEFAULT_EXPORT_DPI } from './dimensions';
import type { Settings } from './types';

/** Valores de fábrica. */
export const DEFAULT_SETTINGS: Settings = {
  exportDpi: DEFAULT_EXPORT_DPI,
  veil: 'dark',
  shadeStyle: 'letters',
  shadeLevel: 'medium',
  showLogo: true,
  guides: true,
  background: '#9a3412',
  units: { kg1: '1 kg', g250: '250 g', g125: '125 g', g100: '100 g', g50: '50 g' },
  fonts: { title: 'oswald', subtitle: 'inter', price: 'oswald', unit: 'oswald' },
  orientation: 'vertical',
  paper: 'carta',
  separation: 0.7,
  pouch: { w: 22.9, h: 29.3 },
};
