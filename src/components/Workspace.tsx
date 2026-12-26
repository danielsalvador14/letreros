import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import ControlPanel, { type Filter } from './ControlPanel';
import PanelResizer from './PanelResizer';
import Preview from './Preview';
import Sheet, { Piece } from './Sheet';
import { normalizeSettings } from '../lib/config';
import { layoutSheets, pieceSize, SHEET, SIZE_LABELS, toExportPx } from '../lib/dimensions';
import { slug } from '../lib/download';
import { exportSheetsPdf } from '../lib/exportPdf';
import { exportSheetPng } from '../lib/exportPng';
import { usePhotos } from '../lib/photos';
import { SessionError, type Source } from '../lib/source';
import { readStorage, writeStorage } from '../lib/storage';
import type { Catalog, Settings, Sign } from '../lib/types';

const STORAGE_KEY = 'letreros:v1';
const PANEL_KEY = 'letreros:panelWidth';
/** Ancho mínimo del panel izquierdo (px); el máximo es la mitad de la ventana. */
const PANEL_MIN = 380;

const errorText = (err: unknown): string => (err instanceof Error ? err.message : 'Ocurrió un error inesperado.');
/** Fecha local, no UTC: es la que lleva el nombre del archivo. */
const today = (): string => new Date().toLocaleDateString('sv-SE');

function loadPanelWidth(): number {
  const v = readStorage(PANEL_KEY);
  return typeof v === 'number' && Number.isFinite(v) ? Math.max(PANEL_MIN, Math.round(v)) : PANEL_MIN;
}

interface WorkspaceProps {
  source: Source;
  /** Vuelve a la pantalla de la clave, con el motivo si la sesión terminó sola. */
  onExit: (notice: string) => void;
}

/** Catálogo, vista previa y exportación. */
export default function Workspace({ source, onExit }: WorkspaceProps) {
  const [settings, setSettings] = useState<Settings>(() => normalizeSettings(readStorage(STORAGE_KEY)));
  const [panelWidth, setPanelWidth] = useState(loadPanelWidth);
  const [windowW, setWindowW] = useState(() => window.innerWidth);
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>({ text: '', size: 'todos' });
  // Se guardan los desmarcados: un producto nuevo entra al PDF sin tener que marcarlo
  const [excluded, setExcluded] = useState<ReadonlySet<string>>(new Set());
  const [activeId, setActiveId] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [exporting, setExporting] = useState<'png' | 'pdf' | null>(null);
  const [progress, setProgress] = useState('');
  const [message, setMessage] = useState('');
  const exportRef = useRef<HTMLDivElement>(null);
  const { photos, srcOf } = usePhotos(source, catalog, onExit);

  useEffect(() => writeStorage(STORAGE_KEY, settings), [settings]);
  useEffect(() => writeStorage(PANEL_KEY, panelWidth), [panelWidth]);
  useEffect(() => {
    const onResize = () => setWindowW(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setMessage('');
    try {
      setCatalog(await source.loadCatalog());
    } catch (err) {
      if (err instanceof SessionError) return onExit(err.message);
      setMessage(`✖ ${errorText(err)}`);
    }
    setLoading(false);
  }, [source, onExit]);
  useEffect(() => void load(), [load]);

  const signs = catalog?.signs ?? [];
  const selected = useMemo(() => (catalog?.signs ?? []).filter((s) => !excluded.has(s.id)), [catalog, excluded]);
  const sheets = useMemo(() => layoutSheets(selected), [selected]);
  const active = signs.find((s) => s.id === activeId) ?? null;
  const current = Math.min(page, Math.max(0, sheets.length - 1));
  const photoOf = (s: Sign): string | null => srcOf(s.photo);
  const pendingPhotos = new Set(selected.map((s) => s.photo).filter((p) => p !== null && !photos.has(p))).size;

  /** Monta fuera de la vista lo que se va a exportar, lo captura y lo desmonta. */
  const runExport = async (kind: 'png' | 'pdf', capture: (nodes: HTMLElement[]) => Promise<string>) => {
    setMessage('');
    setProgress('Generando…');
    flushSync(() => setExporting(kind));
    // Espera a que la interfaz muestre el avance antes de ocupar el navegador
    await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
    try {
      const nodes = [...(exportRef.current?.children ?? [])].filter((n) => n instanceof HTMLElement);
      setMessage(await capture(nodes));
    } catch (err) {
      console.error(err);
      setMessage('✖ No se pudo generar el archivo. Prueba con 360 DPI o con menos letreros.');
    } finally {
      setExporting(null);
      setProgress('');
    }
  };

  const onPdf = () =>
    runExport('pdf', async (nodes) => {
      await exportSheetsPdf(nodes, {
        dpi: settings.exportDpi,
        filename: `letreros-${today()}.pdf`,
        onProgress: (n) => setProgress(`Generando hoja ${n} de ${nodes.length}…`),
      });
      return `✔ PDF descargado: ${nodes.length === 1 ? '1 hoja' : `${nodes.length} hojas`}. Imprímelo al 100 %, sin ajustar a la página.`;
    });

  const onPng = () => {
    if (!active) return;
    void runExport('png', async ([node]) => {
      const exportPx = toExportPx(pieceSize(active.size), settings.exportDpi);
      await exportSheetPng(node, { exportPx, dpi: settings.exportDpi, filename: `${slug([active.name, active.prices[0].unit].join(' '))}.png` });
      return `✔ PNG descargado: ${exportPx.w} × ${exportPx.h} px.`;
    });
  };

  const isDesktop = windowW >= 768;
  const panelMax = Math.max(PANEL_MIN, Math.floor(windowW / 2));
  const panelW = Math.min(panelWidth, panelMax);

  return (
    <div className="flex h-dvh flex-col-reverse overflow-hidden md:flex-row">
      <aside style={isDesktop ? { width: panelW } : undefined} className="flex min-h-0 flex-1 flex-col bg-slate-950 md:flex-none">
        <ControlPanel
          catalog={catalog}
          photos={photos}
          settings={settings}
          filter={filter}
          excluded={excluded}
          active={active}
          demo={source.demo}
          loading={loading}
          progress={progress}
          message={message}
          pendingPhotos={pendingPhotos}
          selectedCount={selected.length}
          onSettings={setSettings}
          onFilter={setFilter}
          onExcluded={setExcluded}
          onOpen={setActiveId}
          onReload={load}
          onClose={() => {
            source.close();
            onExit('');
          }}
          onPdf={onPdf}
          onPng={onPng}
        />
      </aside>
      {isDesktop && <PanelResizer width={panelW} min={PANEL_MIN} max={panelMax} onWidth={setPanelWidth} />}
      {active ? (
        <Preview size={pieceSize(active.size)} label={`${active.name} · ${SIZE_LABELS[active.size]}`} onBack={() => setActiveId(null)}>
          <Piece sign={active} settings={settings} photo={photoOf(active)} />
        </Preview>
      ) : (
        <Preview
          size={SHEET}
          label={sheets.length ? `Hoja ${current + 1} de ${sheets.length}` : loading ? 'Cargando…' : 'Sin letreros elegidos'}
          onPrev={current > 0 ? () => setPage(current - 1) : undefined}
          onNext={current < sheets.length - 1 ? () => setPage(current + 1) : undefined}
        >
          <Sheet signs={sheets[current] ?? []} settings={settings} photoOf={photoOf} />
        </Preview>
      )}
      {exporting && (
        <div ref={exportRef} aria-hidden className="export-area">
          {exporting === 'pdf'
            ? sheets.map((s) => <Sheet key={s[0].id} signs={s} settings={settings} photoOf={photoOf} />)
            : active && <Piece sign={active} settings={settings} photo={photoOf(active)} />}
        </div>
      )}
    </div>
  );
}
