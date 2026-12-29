import { useState } from 'react';
import { Download, FileText, LogOut, RefreshCw, ShoppingBasket, Tag } from 'lucide-react';
import PaperSection from './PaperSection';
import ProductsSection, { type ProductsSectionProps } from './ProductsSection';
import SignSection from './SignSection';
import { Tabs } from './ui';
import type { Settings } from '../lib/types';

/** Secciones del panel. */
const SECTIONS = [
  { value: 'productos', label: 'Productos', icon: <ShoppingBasket size={18} /> },
  { value: 'letrero', label: 'Letrero', icon: <Tag size={18} /> },
  { value: 'papel', label: 'Papel', icon: <FileText size={18} /> },
] as const;
type SectionId = (typeof SECTIONS)[number]['value'];

interface ControlPanelProps extends Omit<ProductsSectionProps, 'busy'> {
  settings: Settings;
  demo: boolean;
  loading: boolean;
  /** Texto del avance mientras se exporta; vacío si no se está exportando. */
  progress: string;
  message: string;
  /** Fotos de los letreros elegidos que siguen cargando. */
  pendingPhotos: number;
  onSettings: (s: Settings) => void;
  onReload: () => void;
  onClose: () => void;
  onPdf: () => void;
}

const iconCls = 'flex items-center gap-1.5 rounded-md border border-slate-700 px-2.5 py-1.5 text-xs hover:bg-slate-800 disabled:opacity-50';
const downloadCls = 'flex w-full items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-semibold disabled:opacity-50';

/** Panel: secciones, con su contenido en un componente cada una, y descarga del PDF. */
export default function ControlPanel(props: ControlPanelProps) {
  const { settings, demo, loading, progress, message, pendingPhotos, selectedCount } = props;
  const [section, setSection] = useState<SectionId>('productos');
  const onChange = (patch: Partial<Settings>) => props.onSettings({ ...settings, ...patch });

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
        {section === 'productos' && <ProductsSection {...props} busy={loading || progress !== ''} />}
        {section === 'letrero' && <SignSection settings={settings} onChange={onChange} />}
        {section === 'papel' && <PaperSection settings={settings} onChange={onChange} />}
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
