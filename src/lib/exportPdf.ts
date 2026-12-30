import { getFontEmbedCSS } from 'html-to-image';
import { captureNode } from './capture';
import { toExportPx, type Size } from './dimensions';
import { download } from './download';
import { buildPdf, type PdfPage } from './pdf';
import type { ExportDpi } from './types';

/** Calidad del JPEG de cada hoja: sin defectos visibles y mucho más ligero que un PNG. */
const JPEG_QUALITY = 0.95;

const toJpegBlob = (canvas: HTMLCanvasElement): Promise<Blob> =>
  new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No se pudo generar la imagen de la hoja.'))), 'image/jpeg', JPEG_QUALITY),
  );

interface ExportOptions {
  dpi: ExportDpi;
  /** Tamaño de la hoja en cm. */
  sheet: Size;
  filename: string;
  /** Veces que se repite cada hoja, una tras otra; 1 si no se indica. */
  copiesOf?: (page: number) => number;
  /** Avisa qué hoja se está generando, contando desde 1. */
  onProgress?: (page: number) => void;
}

/** Descarga un PDF con una página a tamaño real por cada hoja, en el orden recibido. */
export async function exportSheetsPdf(nodes: readonly HTMLElement[], { dpi, sheet, filename, copiesOf = () => 1, onProgress }: ExportOptions): Promise<void> {
  if (!nodes.length) throw new Error('No hay hojas para exportar.');
  await document.fonts.ready;
  const exportPx = toExportPx(sheet, dpi);
  // Todas las hojas usan las mismas fuentes: se incrustan una sola vez
  const fontEmbedCSS = await getFontEmbedCSS(nodes[0]);
  const pages: PdfPage[] = [];

  // Una por una: a esta resolución, varios lienzos a la vez agotarían la memoria
  for (const [i, node] of nodes.entries()) {
    onProgress?.(i + 1);
    const canvas = await captureNode(node, { exportPx, dpi, fontEmbedCSS });
    const page: PdfPage = { jpeg: await toJpegBlob(canvas), px: { w: canvas.width, h: canvas.height }, cm: sheet };
    pages.push(...Array.from({ length: copiesOf(i) }, () => page));
    canvas.width = canvas.height = 0; // libera la memoria del lienzo sin esperar al recolector
  }
  download(buildPdf(pages), filename);
}
