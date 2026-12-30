import { FieldLabel, NumberField, Section, Segmented, Select, Slider, Toggle } from './ui';
import { DEFAULT_SETTINGS } from '../lib/defaults';
import { EXPORT_DPI_OPTIONS, faceSize, MAX_POUCH, MAX_SEPARATION, MIN_POUCH, PAPER_IDS, paperLabel, SHEETS_PER_POUCH, SIZE_LABELS } from '../lib/dimensions';
import type { Settings } from '../lib/types';

interface PaperSectionProps {
  settings: Settings;
  /** Cambia solo los ajustes indicados. */
  onChange: (patch: Partial<Settings>) => void;
}

const D = DEFAULT_SETTINGS;

/** Sección «Papel»: hoja, mica, separación, calidad y guías. */
export default function PaperSection({ settings, onChange }: PaperSectionProps) {
  const { separation, pouch } = settings;
  // El letrero no puede ser más grande que la hoja: en una mica holgada siempre sobra algo
  const spare = (pouch.h - SHEETS_PER_POUCH * faceSize('mediano', settings).h) / (SHEETS_PER_POUCH + 1);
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
        label="Separación para enmicar"
        min={0}
        max={MAX_SEPARATION}
        step={0.1}
        value={separation}
        def={D.separation}
        display={`${separation.toFixed(1)} cm`}
        onChange={(v) => onChange({ separation: v })}
      />
      <p className="text-xs text-slate-500">
        Espacio en la orilla de la mica y entre letreros. Al cortar en medio, a cada uno le quedan {(Math.max(separation, spare) / 2).toFixed(2)} cm.
        {spare > separation + 0.05 && ` Con esta mica quedan al menos ${spare.toFixed(1)} cm, porque el letrero no puede ser más grande que la hoja.`}
      </p>
      <FieldLabel>Medida de la mica</FieldLabel>
      <div className="grid grid-cols-2 gap-3">
        <NumberField label="Ancho (cm)" min={MIN_POUCH.w} max={MAX_POUCH.w} value={pouch.w} def={D.pouch.w} onChange={(w) => onChange({ pouch: { ...pouch, w } })} />
        <NumberField label="Alto (cm)" min={MIN_POUCH.h} max={MAX_POUCH.h} value={pouch.h} def={D.pouch.h} onChange={(h) => onChange({ pouch: { ...pouch, h } })} />
      </div>
      <FieldLabel>Cada cara del letrero</FieldLabel>
      <ul className="space-y-1 text-xs text-slate-300">
        {(['grande', 'mediano', 'pequeno'] as const).map((size) => {
          const { w, h } = faceSize(size, settings);
          return (
            <li key={size} className="flex justify-between">
              {SIZE_LABELS[size]} <span className="font-mono text-[11px]">{`${w.toFixed(1)} × ${h.toFixed(1)} cm`}</span>
            </li>
          );
        })}
      </ul>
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
