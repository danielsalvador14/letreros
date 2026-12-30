import { ColorField, FieldLabel, Section, Segmented, Select, Toggle } from './ui';
import { DEFAULT_SETTINGS } from '../lib/defaults';
import { FONT_ROLES, FONTS, fontsFor } from '../lib/fonts';
import type { Settings } from '../lib/types';
import { PACK_INFO } from '../lib/units';

interface SignSectionProps {
  settings: Settings;
  /** Cambia solo los ajustes indicados. */
  onChange: (patch: Partial<Settings>) => void;
}

const D = DEFAULT_SETTINGS;

/** Sección «Letrero»: orientación, velo, logo, fondo, fuentes y texto de las cantidades. */
export default function SignSection({ settings, onChange }: SignSectionProps) {
  return (
    <Section>
      <FieldLabel>Letreros grandes</FieldLabel>
      <Segmented
        options={[
          { value: 'vertical', label: 'Vertical' },
          { value: 'horizontal', label: 'Horizontal' },
        ]}
        value={settings.orientation}
        def={D.orientation}
        onChange={(orientation) => onChange({ orientation })}
      />
      <FieldLabel value={settings.veil} def={D.veil} onReset={(veil) => onChange({ veil })}>
        Velo sobre la foto
      </FieldLabel>
      <Segmented
        options={[
          { value: 'dark', label: 'Oscuro' },
          { value: 'light', label: 'Claro' },
        ]}
        value={settings.veil}
        onChange={(veil) => onChange({ veil })}
      />
      <Toggle label="Logo" checked={settings.showLogo} def={D.showLogo} onChange={(showLogo) => onChange({ showLogo })} />
      <ColorField label="Fondo sin foto" value={settings.background} def={D.background} onChange={(background) => onChange({ background })} />
      <FieldLabel>Fuentes</FieldLabel>
      {FONT_ROLES.map(({ id, label }) => (
        <Select
          key={id}
          label={label}
          options={fontsFor(id).map((f) => ({ value: f, label: FONTS[f].label }))}
          value={settings.fonts[id]}
          def={D.fonts[id]}
          onChange={(font) => onChange({ fonts: { ...settings.fonts, [id]: font } })}
        />
      ))}
      <FieldLabel>Cómo se escriben las cantidades</FieldLabel>
      {PACK_INFO.map(({ id, label, options }) => (
        <Select
          key={id}
          label={label}
          options={options.map((o) => ({ value: o, label: o }))}
          value={settings.units[id]}
          def={D.units[id]}
          onChange={(text) => onChange({ units: { ...settings.units, [id]: text } })}
        />
      ))}
    </Section>
  );
}
