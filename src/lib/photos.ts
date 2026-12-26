import { useCallback, useEffect, useState } from 'react';
import type { Source } from './source';
import type { Catalog } from './types';

/** Lado máximo de una foto: a lo ancho del mediano son unos 300 DPI. */
const MAX_SIDE = 2600;
/** Fotos que se piden a la vez, para no saturar la conexión ni la memoria. */
const PARALLEL = 4;

/** Reduce la foto y la deja como JPEG: así el PDF pesa menos y el celular no se queda sin memoria. */
async function shrink(photo: Blob | string): Promise<string> {
  const url = typeof photo === 'string' ? photo : URL.createObjectURL(photo);
  const img = new Image();
  img.src = url;
  try {
    await img.decode();
  } finally {
    if (photo instanceof Blob) URL.revokeObjectURL(url);
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('El navegador no permite procesar imágenes.');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const out = canvas.toDataURL('image/jpeg', 0.88);
  canvas.width = canvas.height = 0;
  return out;
}

/** Foto ya cargada (data URL) o null si falló; la versión detecta archivos reemplazados. */
interface Photo {
  version: number;
  src: string | null;
}

export type PhotoMap = ReadonlyMap<string, Photo>;

/** Carga poco a poco las fotos del catálogo. Al recargar precios solo pide las nuevas, las cambiadas y las que fallaron. */
export function usePhotos(source: Source, catalog: Catalog | null) {
  const [photos, setPhotos] = useState<PhotoMap>(new Map());

  useEffect(() => {
    if (!catalog) return;
    let cancelled = false;
    const versionOf = (name: string): number => catalog.photoVersions.get(name) ?? 0;
    const names = [...new Set(catalog.signs.map((s) => s.photo).filter((p) => p !== null))];
    const ready = new Map([...photos].filter(([name, p]) => p.src !== null && names.includes(name) && p.version === versionOf(name)));
    const queue = names.filter((name) => !ready.has(name));
    setPhotos(ready);

    const worker = async () => {
      for (let name = queue.shift(); name !== undefined && !cancelled; name = queue.shift()) {
        const current = name;
        let src: string | null = null;
        try {
          src = await shrink(await source.loadPhoto(current));
        } catch (err) {
          console.warn(`No se pudo cargar la foto «${current}».`, err);
        }
        if (!cancelled) setPhotos((prev) => new Map(prev).set(current, { version: versionOf(current), src }));
      }
    };
    for (let i = 0; i < PARALLEL; i++) void worker();
    return () => {
      cancelled = true;
    };
    // Solo al cambiar el catálogo: `photos` es el punto de partida, no un disparador
  }, [catalog, source]);

  const srcOf = useCallback((name: string | null): string | null => (name === null ? null : (photos.get(name)?.src ?? null)), [photos]);
  return { photos, srcOf };
}
