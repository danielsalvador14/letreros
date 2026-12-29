import { FieldLabel, Section, Segmented, Select, Slider, Toggle } from './ui';
import { DEFAULT_SETTINGS } from '../lib/defaults';
import { EXPORT_DPI_OPTIONS, MAX_GAP, MAX_MARGIN, PAPER_IDS, paperLabel } from '../lib/dimensions';
import type { Settings } from '../lib/types';

interface PaperSectionProps {
  settings: Settings;
  /** Cambia solo los ajustes indicados. */
  onChange: (patch: Partial<Settings>) => void;
}

const D = DEFAULT_SETTINGS;

/** Sección «Papel»: hoja, separación, margen, calidad y guías. */
export default function PaperSection({ settings, onChange }: PaperSectionProps) {
  return (
    <Section>
      <Select
        label="Tamaño de hoja"
        options={PAPER_IDS.map((id) => ({ value: id, label: paperLabel(id) }))}
        value={settings.paper}
        def={D.paper}
        onChange={(paper) => onChange({ paper })}
      />
      <Slider
        label="Separación entre letreros pequeños"
        min={0}
        max={MAX_GAP}
        step={0.1}
        value={settings.gap}
        def={D.gap}
        display={`${settings.gap.toFixed(1)} cm`}
        onChange={(gap) => onChange({ gap })}
      />
      <Slider
        label="Margen de la hoja"
        min={0}
        max={MAX_MARGIN}
        step={0.1}
        value={settings.margin}
        def={D.margin}
        display={`${settings.margin.toFixed(1)} cm`}
        onChange={(margin) => onChange({ margin })}
      />
      <FieldLabel>Calidad</FieldLabel>
      <Segmented
        options={EXPORT_DPI_OPTIONS.map((value) => ({ value, label: `${value} DPI` }))}
        value={settings.exportDpi}
        def={D.exportDpi}
        onChange={(exportDpi) => onChange({ exportDpi })}
      />
      <Toggle label="Guías de doblez y corte" checked={settings.guides} def={D.guides} onChange={(guides) => onChange({ guides })} />
    </Section>
  );
}
