import { toCanvas } from 'html-to-image';
import { CSS_DPI, type Size } from './dimensions';
import type { ExportDpi } from './types';

interface CaptureOptions {
  /** Tamaño final en píxeles a la resolución de exportación. */
  exportPx: Size;
  dpi: ExportDpi;
  /** Fuentes ya incrustadas, para no repetir el trabajo en cada hoja. */
  fontEmbedCSS?: string;
}

/** Dibuja un nodo de tamaño real en un lienzo a la resolución elegida. */
export async function captureNode(node: HTMLElement, { exportPx, dpi, fontEmbedCSS }: CaptureOptions): Promise<HTMLCanvasElement> {
  const options = {
    cacheBust: true,
    fontEmbedCSS,
    backgroundColor: '#ffffff',
    width: node.offsetWidth,
    height: node.offsetHeight,
    // Tamaño exacto del lienzo final: ancho x alto a la resolución elegida
    // (+0.001 evita que el redondeo de coma flotante trunque un píxel: 4015.999 -> 4015)
    canvasWidth: ((exportPx.w + 0.001) * CSS_DPI) / dpi,
    canvasHeight: ((exportPx.h + 0.001) * CSS_DPI) / dpi,
    pixelRatio: dpi / CSS_DPI,
  };
  // Primera pasada de "calentamiento": html-to-image a veces omite imágenes/fuentes en la primera captura.
  await toCanvas(node, { ...options, pixelRatio: 0.25 });
  return toCanvas(node, options);
}
