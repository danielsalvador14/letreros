import { useState } from 'react';
import { Download, FileText, LogOut, RefreshCw, Search, ShoppingBasket, Tag } from 'lucide-react';
import SignList from './SignList';
import { ColorField, FieldLabel, Section, Segmented, Select, Slider, Tabs, Toggle } from './ui';
import { fold } from '../lib/catalog';
import { DEFAULT_SETTINGS } from '../lib/defaults';
import { EXPORT_DPI_OPTIONS, MAX_GAP, MAX_MARGIN, PAPER_IDS, paperLabel } from '../lib/dimensions';
import { FONT_ROLES, FONTS, fontsFor } from '../lib/fonts';
import type { PhotoMap } from '../lib/photos';
import { PACK_INFO } from '../lib/units';
import type { Catalog, Settings, SignSize } from '../lib/types';

/** Secciones del panel. */
const SECTIONS = [
  { value: 'productos', label: 'Productos', icon: <ShoppingBasket size={18} /> },
  { value: 'letrero', label: 'Letrero', icon: <Tag size={18} /> },
  { value: 'papel', label: 'Papel', icon: <FileText size={18} /> },
] as const;
type SectionId = (typeof SECTIONS)[number]['value'];

export type SizeFilter = SignSize | 'todos';

export interface Filter {
  text: string;
  size: SizeFilter;
  /** Vacía = todas. A diferencia de los otros filtros, también decide qué entra al PDF. */
  location: string;
}

interface ControlPanelProps {
  catalog: Catalog | null;
  photos: PhotoMap;
  settings: Settings;
  filter: Filter;
  excluded: ReadonlySet<string>;
  demo: boolean;
  loading: boolean;
  /** Texto del avance mientras se exporta; vacío si no se está exportando. */
  progress: string;
  message: string;
  /** Fotos de los letreros elegidos que siguen cargando. */
  pendingPhotos: number;
  /** Letreros que salen en el PDF, con las copias por ubicación. */
  selectedCount: number;
  /** Cuántos de ellos son copias de un producto que va en varias ubicaciones. */
  copies: number;
  onSettings: (s: Settings) => void;
  onFilter: (f: Filter) => void;
  onExcluded: (ids: ReadonlySet<string>) => void;
  /** Abre un letrero en la galería, con los que se ven en la lista. */
  onOpen: (id: string, visible: readonly string[]) => void;
  onReload: () => void;
  onClose: () => void;
  onPdf: () => void;
}

const D = DEFAULT_SETTINGS;
const iconCls = 'flex items-center gap-1.5 rounded-md border border-slate-700 px-2.5 py-1.5 text-xs hover:bg-slate-800 disabled:opacity-50';
const linkCls = 'py-1 text-xs text-slate-400 underline hover:text-slate-200';
const downloadCls = 'flex w-full items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-semibold disabled:opacity-50';

export default function ControlPanel(props: ControlPanelProps) {
  const { catalog, photos, settings, filter, excluded, demo, loading, progress, message, pendingPhotos, selectedCount, copies } = props;
  const [section, setSection] = useState<SectionId>('productos');
  const set = (patch: Partial<Settings>) => props.onSettings({ ...settings, ...patch });
  const text = fold(filter.text);
  const visible = (catalog?.signs ?? []).filter(
    (s) =>
      (!filter.location || s.locations.includes(filter.location)) &&
      (filter.size === 'todos' || s.size === filter.size) &&
      fold(`${s.name} ${s.description}`).includes(text),
  );

  /** Marca o desmarca solo lo que se ve con el filtro actual. */
  const setVisible = (selected: boolean) => {
    const next = new Set(excluded);
    visible.forEach((s) => (selected ? next.delete(s.id) : next.add(s.id)));
    props.onExcluded(next);
  };
  const toggle = (id: string) => {
    const next = new Set(excluded);
    if (!next.delete(id)) next.add(id);
    props.onExcluded(next);
  };

  return (
    <>
      <header className="flex-none space-y-3 border-b border-slate-800 px-5 py-3">
        <div className="flex items-center gap-2">
          <h1 className="flex-1 font-display text-lg font-bold">Letreros</h1>
          <button type="button" onClick={props.onReload} disabled={loading || progress !== ''} className={iconCls}>
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> {loading ? 'Cargando…' : 'Actualizar'}
          </button>
          <button type="button" onClick={props.onClose} disabled={progress !== ''} className={iconCls}>
            <LogOut size={14} /> Salir
          </button>
        </div>
        {demo && <p className="text-xs text-amber-300">Catálogo de ejemplo: estos precios no son reales.</p>}
        <Tabs<SectionId> label="Secciones del panel" options={SECTIONS} value={section} onChange={setSection} />
      </header>
      <div key={section} className="panel-scroll min-h-0 flex-1 overflow-y-auto">
        {section === 'productos' && (
          <Section>
            <label className="flex items-center gap-2 rounded-md border border-slate-700 bg-slate-900 px-2 focus-within:border-amber-500">
              <Search size={14} className="flex-none text-slate-500" />
              <input
                type="search"
                value={filter.text}
                onChange={(e) => props.onFilter({ ...filter, text: e.target.value })}
                placeholder="Buscar producto"
                aria-label="Buscar producto"
                className="w-full min-w-0 bg-transparent py-2 text-sm focus:outline-none"
              />
            </label>
            <Segmented<SizeFilter>
              options={[
                { value: 'todos', label: 'Todos' },
                { value: 'mediano', label: 'Medianos' },
                { value: 'pequeno', label: 'Pequeños' },
              ]}
              value={filter.size}
              onChange={(size) => props.onFilter({ ...filter, size })}
            />
            {catalog && catalog.locations.length > 0 && (
              <Select
                label="Ubicación"
                options={[{ value: '', label: 'Todas' }, ...catalog.locations.map((l) => ({ value: l, label: l }))]}
                value={filter.location}
                onChange={(location) => props.onFilter({ ...filter, location })}
              />
            )}
            <div className="flex items-center gap-3">
              <span className="flex-1 text-xs text-slate-400">
                {selectedCount} para el PDF
                {copies > 0 && ` (${copies === 1 ? '1 repetido' : `${copies} repetidos`} por ubicación)`}
              </span>
              <button type="button" className={linkCls} onClick={() => setVisible(true)}>
                Marcar
              </button>
              <button type="button" className={linkCls} onClick={() => setVisible(false)}>
                Desmarcar
              </button>
            </div>
            <SignList signs={visible} photos={photos} excluded={excluded} onToggle={toggle} onOpen={(id) => props.onOpen(id, visible.map((s) => s.id))} />
            {catalog && !visible.length && <p className="text-sm text-slate-400">{catalog.signs.length ? 'Ningún producto coincide.' : 'La hoja no tiene productos activos.'}</p>}
            {catalog && catalog.issues.length > 0 && (
              <details className="rounded-md border border-amber-500/40 px-3 py-2 text-xs text-amber-200" open={catalog.issues.some((i) => i.skipped)}>
                <summary className="cursor-pointer">
                  {catalog.issues.length === 1 ? '1 aviso' : `${catalog.issues.length} avisos`} de la hoja de cálculo
                </summary>
                <ul className="mt-2 space-y-1">
                  {catalog.issues.map(({ row, message: text, skipped }, i) => (
                    <li key={i}>
                      Fila {row}: {text}
                      {skipped && ' No se incluyó.'}
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </Section>
        )}
        {section === 'letrero' && (
          <Section>
            <FieldLabel value={settings.veil} def={D.veil} onReset={(veil) => set({ veil })}>
              Velo sobre la foto
            </FieldLabel>
            <Segmented
              options={[
                { value: 'dark', label: 'Oscuro' },
                { value: 'light', label: 'Claro' },
              ]}
              value={settings.veil}
              onChange={(veil) => set({ veil })}
            />
            <Toggle label="Logo" checked={settings.showLogo} def={D.showLogo} onChange={(showLogo) => set({ showLogo })} />
            <ColorField label="Fondo sin foto" value={settings.background} def={D.background} onChange={(background) => set({ background })} />
            <FieldLabel>Fuentes</FieldLabel>
            {FONT_ROLES.map(({ id, label }) => (
              <Select
                key={id}
                label={label}
                options={fontsFor(id).map((f) => ({ value: f, label: FONTS[f].label }))}
                value={settings.fonts[id]}
                def={D.fonts[id]}
                onChange={(font) => set({ fonts: { ...settings.fonts, [id]: font } })}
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
                onChange={(text) => set({ units: { ...settings.units, [id]: text } })}
              />
            ))}
          </Section>
        )}
        {section === 'papel' && (
          <Section>
            <Select
              label="Tamaño de hoja"
              options={PAPER_IDS.map((id) => ({ value: id, label: paperLabel(id) }))}
              value={settings.paper}
              def={D.paper}
              onChange={(paper) => set({ paper })}
            />
            <Slider
              label="Separación entre letreros pequeños"
              min={0}
              max={MAX_GAP}
              step={0.1}
              value={settings.gap}
              def={D.gap}
              display={`${settings.gap.toFixed(1)} cm`}
              onChange={(gap) => set({ gap })}
            />
            <Slider
              label="Margen de la hoja"
              min={0}
              max={MAX_MARGIN}
              step={0.1}
              value={settings.margin}
              def={D.margin}
              display={`${settings.margin.toFixed(1)} cm`}
              onChange={(margin) => set({ margin })}
            />
            <FieldLabel>Calidad</FieldLabel>
            <Segmented
              options={EXPORT_DPI_OPTIONS.map((value) => ({ value, label: `${value} DPI` }))}
              value={settings.exportDpi}
              def={D.exportDpi}
              onChange={(exportDpi) => set({ exportDpi })}
            />
            <Toggle label="Guías de doblez y corte" checked={settings.guides} def={D.guides} onChange={(guides) => set({ guides })} />
          </Section>
        )}
      </div>
      <footer className="flex-none space-y-2 border-t border-slate-800 px-5 py-3">
        <button
          type="button"
          disabled={!selectedCount || progress !== '' || pendingPhotos > 0}
          onClick={props.onPdf}
          className={`${downloadCls} bg-amber-500 text-slate-950 hover:bg-amber-400`}
        >
          <Download size={16} /> PDF ({selectedCount})
        </button>
        <p role="status" className="min-h-4 text-xs text-slate-400">
          {progress || (pendingPhotos > 0 ? `Cargando fotos: faltan ${pendingPhotos}…` : message || 'Abre un producto para verlo en grande o descargarlo en PNG.')}
        </p>
      </footer>
    </>
  );
}
