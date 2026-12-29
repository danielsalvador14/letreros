import { useCallback, useEffect, useState } from 'react';
import { prunePhotos, readPhoto, savePhoto } from './photoCache';
import type { Source } from './source';
import type { Catalog } from './types';

/** Lado máximo de una foto: a lo ancho del mediano son unos 300 DPI. */
const MAX_SIDE = 2600;
/** Fotos que se cargan a la vez, para no saturar la conexión ni la memoria. */
const PARALLEL = 4;

/** Reduce la foto y la deja como JPEG: así el PDF pesa menos y el celular no se queda sin memoria. */
async function shrink(photo: Blob | string): Promise<Blob> {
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
  const out = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.88));
  if (!out) throw new Error('No se pudo procesar la foto.');
  canvas.width = canvas.height = 0;
  return out;
}

const toDataUrl = (photo: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('No se pudo leer la foto.'));
    reader.readAsDataURL(photo);
  });

/** Foto ya cargada (data URL) o null si falló. */
interface Photo {
  version: string;
  src: string | null;
  /** En Drive hay una versión distinta de la que se muestra. */
  outdated: boolean;
}

export type PhotoMap = ReadonlyMap<string, Photo>;

/** Baja una foto de Drive, la reduce y la guarda en el navegador. */
async function fetchPhoto(source: Source, name: string, again: boolean): Promise<Photo> {
  const { photo, version } = await source.loadPhoto(name, again);
  const small = await shrink(photo);
  if (source.folderId !== null) await savePhoto(source.folderId, name, { version, photo: small });
  return { version, src: await toDataUrl(small), outdated: false };
}

/**
 * Carga poco a poco las fotos del catálogo. Usa las guardadas en el navegador y solo baja de Drive las que
 * faltan; con `check`, también las que cambiaron.
 */
export function usePhotos(source: Source, catalog: Catalog | null, check: boolean) {
  const [photos, setPhotos] = useState<PhotoMap>(new Map());
  /** Fotos que se están bajando otra vez a petición del usuario. */
  const [refreshing, setRefreshing] = useState<ReadonlySet<string>>(new Set());

  useEffect(() => {
    if (!catalog) return;
    let cancelled = false;
    const { folderId } = source;
    const versionOf = (name: string): string => catalog.photoVersions.get(name) ?? '';
    const names = [...new Set(catalog.signs.map((s) => s.photo).filter((p) => p !== null))];
    const ready = new Map([...photos].filter(([name, p]) => p.src !== null && names.includes(name) && p.version === versionOf(name)));
    const queue = names.filter((name) => !ready.has(name));
    setPhotos(ready);
    if (folderId !== null) void prunePhotos(folderId, catalog.photoVersions.keys());

    const load = async (name: string): Promise<Photo> => {
      const saved = folderId === null ? null : await readPhoto(folderId, name);
      const outdated = saved !== null && saved.version !== versionOf(name);
      const useSaved = async (): Promise<Photo | null> => saved && { version: saved.version, src: await toDataUrl(saved.photo), outdated };
      if (!check || !outdated) {
        const photo = await useSaved();
        if (photo) return photo;
      }
      try {
        return await fetchPhoto(source, name, false);
      } catch (err) {
        console.warn(`No se pudo cargar la foto «${name}».`, err);
        // Mejor la anterior que ninguna; queda marcada como desactualizada
        return (await useSaved()) ?? { version: versionOf(name), src: null, outdated: false };
      }
    };
    const worker = async () => {
      for (let name = queue.shift(); name !== undefined && !cancelled; name = queue.shift()) {
        const current = name;
        const photo = await load(current);
        if (!cancelled) setPhotos((prev) => new Map(prev).set(current, photo));
      }
    };
    for (let i = 0; i < PARALLEL; i++) void worker();
    return () => {
      cancelled = true;
    };
    // Solo al cambiar el catálogo: `photos` es el punto de partida, no un disparador
  }, [catalog, source]);

  /** Vuelve a bajar una sola foto. Si falla, se queda la que había. */
  const refresh = useCallback(
    async (name: string): Promise<void> => {
      setRefreshing((prev) => new Set(prev).add(name));
      try {
        const photo = await fetchPhoto(source, name, true);
        setPhotos((prev) => new Map(prev).set(name, photo));
      } finally {
        setRefreshing((prev) => new Set([...prev].filter((n) => n !== name)));
      }
    },
    [source],
  );

  const isPending = (name: string | null): boolean => name !== null && (!photos.has(name) || refreshing.has(name));
  const srcOf = useCallback((name: string | null): string | null => (name === null ? null : (photos.get(name)?.src ?? null)), [photos]);
  return { photos, srcOf, isPending, refresh };
}
