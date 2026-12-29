// Fotos ya reducidas, guardadas en este navegador para no bajarlas de Drive cada vez.

/** Un almacén por carpeta: así se puede borrar al olvidarla. */
const cacheName = (folderId: string): string => `letreros:fotos:${folderId}`;
/** La clave tiene forma de dirección porque lo pide el navegador; nunca se consulta en la red. */
const keyOf = (name: string): string => `/foto/${encodeURIComponent(name)}`;
const VERSION_HEADER = 'x-version';

export interface CachedPhoto {
  /** Versión del archivo de Drive del que salió. */
  version: string;
  photo: Blob;
}

/** Sin almacenamiento (modo privado, espacio lleno) la app sigue funcionando: solo vuelve a bajar las fotos. */
async function attempt<T>(folderId: string, action: (cache: Cache) => Promise<T>): Promise<T | null> {
  try {
    return await action(await caches.open(cacheName(folderId)));
  } catch (err) {
    console.warn('No se pudo usar el almacén de fotos.', err);
    return null;
  }
}

export const readPhoto = (folderId: string, name: string): Promise<CachedPhoto | null> =>
  attempt(folderId, async (cache) => {
    const found = await cache.match(keyOf(name));
    return found ? { version: found.headers.get(VERSION_HEADER) ?? '', photo: await found.blob() } : null;
  });

export async function savePhoto(folderId: string, name: string, { version, photo }: CachedPhoto): Promise<void> {
  await attempt(folderId, (cache) => cache.put(keyOf(name), new Response(photo, { headers: { 'Content-Type': photo.type, [VERSION_HEADER]: version } })));
}

/** Borra las fotos que ya no están en la carpeta. */
export async function prunePhotos(folderId: string, names: Iterable<string>): Promise<void> {
  const keep = new Set([...names].map((name) => new URL(keyOf(name), location.href).href));
  await attempt(folderId, async (cache) => {
    for (const request of await cache.keys()) if (!keep.has(request.url)) await cache.delete(request);
  });
}

/** Borra todas las fotos de una carpeta. */
export async function forgetPhotos(folderId: string): Promise<void> {
  try {
    await caches.delete(cacheName(folderId));
  } catch (err) {
    console.warn('No se pudieron borrar las fotos guardadas.', err);
  }
}
