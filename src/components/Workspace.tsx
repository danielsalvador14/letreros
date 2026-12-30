import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import ControlPanel, { type SectionId } from './ControlPanel';
import DownloadDialog, { type LargeCopies } from './DownloadDialog';
import Gallery from './Gallery';
import PanelResizer from './PanelResizer';
import Pouch from './Pouch';
import Preview, { type View } from './Preview';
import type { Filter } from './ProductsSection';
import Sheet, { Piece } from './Sheet';
import { printList } from '../lib/catalog';
import { normalizeSettings } from '../lib/config';
import { DEFAULT_SETTINGS } from '../lib/defaults';
import { freeSpace, isLargeSheet, isTurned, layoutPouches, layoutSheets, paperLabel, PAPERS, pieceSize, toExportPx } from '../lib/dimensions';
import { slug } from '../lib/download';
import { exportSheetsPdf } from '../lib/exportPdf';
import { exportSheetPng } from '../lib/exportPng';
import { loadFonts } from '../lib/fonts';
import { usePhotos } from '../lib/photos';
import type { Source } from '../lib/source';
import { readStorage, writeStorage } from '../lib/storage';
import { labelUnits } from '../lib/units';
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
  /** Vuelve a la pantalla inicial. */
  onExit: () => void;
}

/** Catálogo, vista previa y exportación. */
export default function Workspace({ source, onExit }: WorkspaceProps) {
  const [chosen, setChosen] = useState<Settings>(() => normalizeSettings(readStorage(STORAGE_KEY)));
  // Los letreros usan las fuentes ya cargadas; las recién elegidas entran cuando terminan de cargar
  const [fonts, setFonts] = useState(DEFAULT_SETTINGS.fonts);
  const settings = useMemo<Settings>(() => ({ ...chosen, fonts }), [chosen, fonts]);
  const [panelWidth, setPanelWidth] = useState(loadPanelWidth);
  const [windowW, setWindowW] = useState(() => window.innerWidth);
  const [loaded, setLoaded] = useState<Catalog | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>({ text: '', size: 'todos', location: '' });
  // Se guardan los desmarcados: un producto nuevo entra al PDF sin tener que marcarlo
  const [excluded, setExcluded] = useState<ReadonlySet<string>>(new Set());
  /** Galería abierta: el letrero que muestra y los que se pueden recorrer. */
  const [gallery, setGallery] = useState<{ id: string; ids: readonly string[] } | null>(null);
  /** Hoja actual; en la vista «Enmicado» se muestra la mica donde va. */
  const [page, setPage] = useState(0);
  const [view, setView] = useState<View>('impresion');
  const [section, setSection] = useState<SectionId>('productos');
  /** Falta decidir las copias de los grandes o si se descarga con espacio libre. */
  const [confirming, setConfirming] = useState(false);
  const [exporting, setExporting] = useState<'png' | 'pdf' | null>(null);
  const [progress, setProgress] = useState('');
  const [message, setMessage] = useState('');
  const exportRef = useRef<HTMLDivElement>(null);
  /** El catálogo se pidió con «Actualizar»: hay que revisar si cambiaron las fotos. */
  const [checkPhotos, setCheckPhotos] = useState(false);
  const { photos, srcOf, isPending, refresh } = usePhotos(source, loaded, checkPhotos);
  const catalog = useMemo(() => loaded && { ...loaded, signs: loaded.signs.map((s) => labelUnits(s, settings.units)) }, [loaded, settings.units]);

  useEffect(() => writeStorage(STORAGE_KEY, chosen), [chosen]);
  useEffect(() => {
    let cancelled = false;
    loadFonts(chosen.fonts).then(
      () => !cancelled && setFonts(chosen.fonts),
      (err) => {
        console.warn('No se pudieron cargar las fuentes.', err);
        if (!cancelled) setMessage('✖ No se pudo cargar la fuente. Revisa tu conexión.');
      },
    );
    return () => {
      cancelled = true;
    };
  }, [chosen.fonts]);
  useEffect(() => writeStorage(PANEL_KEY, panelWidth), [panelWidth]);
  useEffect(() => {
    const onResize = () => setWindowW(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const load = useCallback(async (check: boolean) => {
    setLoading(true);
    setMessage('');
    try {
      const next = await source.loadCatalog();
      setCheckPhotos(check);
      setLoaded(next);
    } catch (err) {
      setMessage(`✖ ${errorText(err)}`);
    }
    setLoading(false);
  }, [source]);
  useEffect(() => void load(false), [load]);

  const signs = catalog?.signs ?? [];
  // Al recargar, la ubicación elegida pudo desaparecer de la hoja
  const location = catalog?.locations.includes(filter.location) ? filter.location : '';
  const selected = useMemo(
    () => (catalog ? printList(catalog.signs.filter((s) => !excluded.has(s.id)), catalog.locations, location) : []),
    [catalog, excluded, location],
  );
  const sheets = useMemo(() => layoutSheets(selected), [selected]);
  const pouches = useMemo(() => layoutPouches(sheets), [sheets]);
  const free = freeSpace(sheets);
  const largeCount = sheets.filter(isLargeSheet).length;
  const active = signs.find((s) => s.id === gallery?.id) ?? null;
  const current = Math.min(page, Math.max(0, sheets.length - 1));
  const laminated = view === 'enmicado';
  /** Mica u hoja a la vista, contando desde 0. */
  const shown = laminated ? Math.max(0, pouches.findIndex((p) => p.includes(sheets[current]))) : current;
  const total = laminated ? pouches.length : sheets.length;
  /** Muestra otra mica, en su primera hoja, u otra hoja. */
  const show = (index: number) => setPage(laminated ? sheets.indexOf(pouches[index][0]) : index);
  const { w: pouchW, h: pouchH } = settings.pouch;
  const pouchSize = pouches[shown]?.some(isLargeSheet) && isTurned('grande', settings) ? { w: pouchH, h: pouchW } : settings.pouch;
  const viewLabel = laminated
    ? `Mica ${shown + 1} de ${total} · ${settings.pouch.w} × ${settings.pouch.h} cm`
    : `Hoja ${shown + 1} de ${total} · ${paperLabel(settings.paper)}`;
  const photoOf = (s: Sign): string | null => srcOf(s.photo);
  const pendingPhotos = new Set(selected.map((s) => s.photo).filter(isPending)).size;

  const onRefreshPhoto = async (name: string) => {
    setMessage('');
    try {
      await refresh(name);
      setMessage(`✔ Foto actualizada: ${name}`);
    } catch (err) {
      setMessage(`✖ ${errorText(err)}`);
    }
  };

  /** Cierra la galería en la hoja del último letrero visto; si no va al PDF, se queda en la que estaba. */
  const closeGallery = () => {
    const index = sheets.findIndex((sheet) => sheet.some((s) => s.id === gallery?.id));
    if (index >= 0) setPage(index);
    setGallery(null);
    setMessage('');
  };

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

  const onPdf = (copies: LargeCopies = 2) =>
    runExport('pdf', async (nodes) => {
      await exportSheetsPdf(nodes, {
        dpi: settings.exportDpi,
        sheet: PAPERS[settings.paper],
        filename: `letreros-${today()}.pdf`,
        copiesOf: (i) => (isLargeSheet(sheets[i]) ? copies : 1),
        onProgress: (n) => setProgress(`Generando hoja ${n} de ${nodes.length}…`),
      });
      const pages = nodes.length + largeCount * (copies - 1);
      const twice = largeCount && copies === 1 ? ` Imprime dos veces ${largeCount === 1 ? 'la hoja 1' : `las hojas 1 a ${largeCount}`}.` : '';
      return `✔ PDF descargado: ${pages === 1 ? '1 hoja' : `${pages} hojas`}. Imprímelo en papel ${PAPERS[settings.paper].label.toLowerCase()} al 100 %, sin ajustar a la página.${twice}`;
    });

  /** Cierra las preguntas; si sobra espacio, vuelve a los productos con la mica incompleta a la vista, para ver cómo se llena. */
  const onBackToChoose = () => {
    setConfirming(false);
    if (!free) return;
    setSection('productos');
    setView('enmicado');
    setPage(sheets.length - 1);
  };

  const onPng = () => {
    if (!active) return;
    void runExport('png', async ([node]) => {
      const exportPx = toExportPx(pieceSize(active.size, settings), settings.exportDpi);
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
          section={section}
          onSection={(next) => {
            setSection(next);
            if (next === 'papel') setView('enmicado');
          }}
          catalog={catalog}
          photos={photos}
          settings={chosen}
          filter={{ ...filter, location }}
          excluded={excluded}
          demo={source.demo}
          loading={loading}
          progress={progress}
          message={message}
          pendingPhotos={pendingPhotos}
          selectedCount={selected.length}
          copies={selected.length - new Set(selected).size}
          onSettings={setChosen}
          onFilter={setFilter}
          onExcluded={setExcluded}
          onOpen={(id, ids) => {
            setMessage('');
            setGallery({ id, ids });
          }}
          isPhotoPending={isPending}
          onRefreshPhoto={source.demo ? undefined : onRefreshPhoto}
          onReload={() => load(true)}
          onClose={onExit}
          onPdf={() => (free || largeCount ? setConfirming(true) : void onPdf())}
        />
      </aside>
      {isDesktop && <PanelResizer width={panelW} min={PANEL_MIN} max={panelMax} onWidth={setPanelWidth} />}
      <Preview
        view={view}
        onView={setView}
        size={laminated ? pouchSize : PAPERS[settings.paper]}
        note={laminated && free ? `Aviso: ${free}.` : undefined}
        label={sheets.length ? viewLabel : loading ? 'Cargando…' : 'Sin letreros elegidos'}
        onPrev={shown > 0 ? () => show(shown - 1) : undefined}
        onNext={shown < total - 1 ? () => show(shown + 1) : undefined}
      >
        {laminated ? (
          <Pouch sheets={pouches[shown] ?? []} settings={settings} photoOf={photoOf} />
        ) : (
          <Sheet signs={sheets[current] ?? []} settings={settings} photoOf={photoOf} />
        )}
      </Preview>
      {confirming && (
        <DownloadDialog
          free={free}
          large={largeCount}
          onBack={onBackToChoose}
          onDownload={(copies) => {
            setConfirming(false);
            void onPdf(copies);
          }}
        />
      )}
      {active && gallery && (
        <Gallery
          signs={signs.filter((s) => gallery.ids.includes(s.id))}
          sign={active}
          settings={settings}
          photo={photoOf(active)}
          loading={isPending(active.photo)}
          busy={progress !== ''}
          status={progress || message}
          onSign={(id) => {
            setMessage('');
            setGallery({ ...gallery, id });
          }}
          onPng={onPng}
          onClose={closeGallery}
        />
      )}
      {exporting && (
        <div ref={exportRef} aria-hidden className="export-area">
          {exporting === 'pdf'
            ? sheets.map((s, i) => <Sheet key={i} signs={s} settings={settings} photoOf={photoOf} />)
            : active && <Piece sign={active} settings={settings} photo={photoOf(active)} />}
        </div>
      )}
    </div>
  );
}
