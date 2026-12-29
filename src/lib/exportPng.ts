import { captureNode } from './capture';
import type { Size } from './dimensions';
import { download } from './download';
import type { ExportDpi } from './types';

// ---- CRC32 para escribir el chunk pHYs (resolución física) en el PNG ----
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** Inserta pHYs tras IHDR para que el software de imprenta lea la resolución elegida (tamaño físico real). */
function pngWithDpi(dataUrl: string, dpi: number): Blob {
  const bin = atob(dataUrl.split(',')[1]);
  const src = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) src[i] = bin.charCodeAt(i);

  const ppm = Math.round(dpi / 0.0254); // píxeles por metro
  const chunk = new Uint8Array(21);
  const dv = new DataView(chunk.buffer);
  dv.setUint32(0, 9);
  chunk.set([0x70, 0x48, 0x59, 0x73], 4); // "pHYs"
  dv.setUint32(8, ppm);
  dv.setUint32(12, ppm);
  chunk[16] = 1; // unidad: metro
  dv.setUint32(17, crc32(chunk.subarray(4, 17)));

  const at = 8 + 25; // firma + IHDR completo
  const out = new Uint8Array(src.length + chunk.length);
  out.set(src.subarray(0, at), 0);
  out.set(chunk, at);
  out.set(src.subarray(at), at + chunk.length);
  return new Blob([out], { type: 'image/png' });
}

interface ExportOptions {
  /** Tamaño final en píxeles a la resolución de exportación. */
  exportPx: Size;
  dpi: ExportDpi;
  filename: string;
}

/** Descarga un nodo de tamaño real como PNG, con sus DPI guardados en el archivo. */
export async function exportSheetPng(node: HTMLElement, { exportPx, dpi, filename }: ExportOptions): Promise<void> {
  await document.fonts.ready;
  const canvas = await captureNode(node, { exportPx, dpi });
  download(pngWithDpi(canvas.toDataURL(), dpi), filename);
}
