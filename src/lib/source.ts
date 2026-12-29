import { fold, parseCatalog } from './catalog';
import { isRecord } from './config';
import { DEMO_LOCATIONS, DEMO_PHOTOS, DEMO_ROWS } from './demo';
import { DRIVE, FOLDER_TYPE, GoogleError, read, SHEET_TYPE, SHEETS } from './google';
import type { Catalog } from './types';

/** Carpeta de Drive con un catálogo. Su id hace de clave: quien lo tenga puede leerla. */
export interface Folder {
  id: string;
  name: string;
}

/** De dónde salen los precios y las fotos: una carpeta de Drive o el catálogo de ejemplo. */
export interface Source {
  demo: boolean;
  loadCatalog: () => Promise<Catalog>;
  loadPhoto: (name: string) => Promise<Blob | string>;
}

export const SHEET_NAME = 'Precios';
export const PHOTOS_NAME = 'fotos';
export const LOCATIONS_NAME = 'Ubicaciones';

const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_PHOTO_BYTES = 25 * 1024 * 1024;
const isId = (v: string): boolean => /^[\w-]{20,100}$/.test(v);

export const folderUrl = (id: string): string => `https://drive.google.com/drive/folders/${id}`;

/** Id de la carpeta a partir de su enlace; null si no es un enlace de carpeta de Drive. */
export function parseFolderLink(link: string): string | null {
  const text = link.trim();
  const id = /^https:\/\/drive\.google\.com\/(?:.*\/)?folders\/([\w-]+)/.exec(text)?.[1] ?? /^https:\/\/drive\.google\.com\/open\?id=([\w-]+)/.exec(text)?.[1] ?? text;
  return isId(id) ? id : null;
}

export const isFolder = (v: unknown): v is Folder => isRecord(v) && typeof v.id === 'string' && isId(v.id) && typeof v.name === 'string';

/** Comprueba que la carpeta exista y esté compartida. */
export async function findFolder(link: string): Promise<Folder> {
  const id = parseFolderLink(link);
  if (!id) throw new Error('Ese no es el enlace de una carpeta de Google Drive.');
  const data: unknown = await (await read(`${DRIVE}/${id}`, { fields: 'id,name,mimeType', supportsAllDrives: 'true' })).json();
  if (!isRecord(data) || data.mimeType !== FOLDER_TYPE || typeof data.name !== 'string') throw new Error('El enlace no es de una carpeta.');
  return { id, name: data.name };
}

interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  modified: number;
  size: number;
}

async function listFolder(id: string): Promise<DriveFile[]> {
  const files: DriveFile[] = [];
  let pageToken = '';
  do {
    const params = {
      q: `'${id}' in parents and trashed = false`,
      fields: 'nextPageToken,files(id,name,mimeType,modifiedTime,size)',
      pageSize: '1000',
      supportsAllDrives: 'true',
      includeItemsFromAllDrives: 'true',
      ...(pageToken && { pageToken }),
    };
    const data: unknown = await (await read(DRIVE, params)).json();
    if (!isRecord(data) || !Array.isArray(data.files)) throw new Error('Google respondió con datos inesperados.');
    for (const f of data.files as unknown[]) {
      if (!isRecord(f) || typeof f.id !== 'string' || !isId(f.id) || typeof f.name !== 'string' || typeof f.mimeType !== 'string') continue;
      files.push({ id: f.id, name: f.name, mimeType: f.mimeType, modified: Date.parse(String(f.modifiedTime)) || 0, size: Number(f.size) || 0 });
    }
    pageToken = typeof data.nextPageToken === 'string' ? data.nextPageToken : '';
  } while (pageToken);
  return files;
}

/** Nombres de las pestañas, en orden. */
async function readTabs(sheetId: string): Promise<string[]> {
  const data: unknown = await (await read(`${SHEETS}/${sheetId}`, { fields: 'sheets.properties.title' })).json();
  if (!isRecord(data) || !Array.isArray(data.sheets)) throw new Error('Google respondió con datos inesperados.');
  return (data.sheets as unknown[])
    .map((s) => (isRecord(s) && isRecord(s.properties) ? s.properties.title : null))
    .filter((t) => typeof t === 'string');
}

/** Filas de una pestaña. */
async function readValues(sheetId: string, tab: string, valueRenderOption: string): Promise<unknown[][]> {
  const range = encodeURIComponent(`'${tab.replaceAll("'", "''")}'!A1:Z1002`);
  const data: unknown = await (await read(`${SHEETS}/${sheetId}/values/${range}`, { valueRenderOption })).json();
  const values = isRecord(data) ? (data.values ?? []) : null;
  if (!Array.isArray(values) || !values.every(Array.isArray)) throw new Error('Google respondió con datos inesperados.');
  return values;
}

/** Texto tal como se ve en la hoja, salvo los precios, que van como número. */
async function readRows(sheetId: string, tab: string): Promise<unknown[][]> {
  const [texts, values] = await Promise.all([readValues(sheetId, tab, 'FORMATTED_VALUE'), readValues(sheetId, tab, 'UNFORMATTED_VALUE')]);
  const isPrice = (texts[0] ?? []).map((h) => fold(String(h)).startsWith('precio'));
  return texts.map((row, i) =>
    row.map((text, j) => {
      const value: unknown = values[i]?.[j];
      return isPrice[j] && typeof value === 'number' ? value : text;
    }),
  );
}

/** Letreros de la pestaña «Precios» (o la primera, si ninguna se llama así) y lista de ubicaciones, si la hay. */
async function readSheet(sheetId: string): Promise<{ rows: unknown[][]; locations: unknown[] }> {
  const tabs = await readTabs(sheetId);
  const find = (name: string) => tabs.find((t) => fold(t) === fold(name));
  const places = find(LOCATIONS_NAME);
  const [rows, list] = await Promise.all([
    readRows(sheetId, find(SHEET_NAME) ?? tabs[0] ?? SHEET_NAME),
    places === undefined ? [] : readValues(sheetId, places, 'FORMATTED_VALUE'),
  ]);
  return { rows, locations: list.slice(1).map((row) => row[0]) };
}

function pickSheet(files: readonly DriveFile[]): DriveFile {
  const sheets = files.filter((f) => f.mimeType === SHEET_TYPE);
  const sheet = sheets.find((f) => fold(f.name) === fold(SHEET_NAME)) ?? (sheets.length === 1 ? sheets[0] : undefined);
  if (sheet) return sheet;
  throw new Error(
    sheets.length ? `La carpeta tiene varias hojas de cálculo: nombra «${SHEET_NAME}» a la del catálogo.` : 'La carpeta no tiene una hoja de cálculo de Google.',
  );
}

export function openFolder({ id }: Folder): Source {
  let photos = new Map<string, DriveFile>();
  return {
    demo: false,
    loadCatalog: async () => {
      const files = await listFolder(id);
      const sheet = pickSheet(files);
      const sub = files.find((f) => f.mimeType === FOLDER_TYPE && fold(f.name) === PHOTOS_NAME);
      const [{ rows, locations }, images] = await Promise.all([readSheet(sheet.id), sub ? listFolder(sub.id) : files]);
      photos = new Map(images.filter((f) => PHOTO_TYPES.includes(f.mimeType)).map((f) => [f.name, f]));
      return parseCatalog(rows, new Map([...photos].map(([name, f]) => [name, f.modified])), locations);
    },
    loadPhoto: async (name) => {
      const file = photos.get(name);
      if (!file || file.size > MAX_PHOTO_BYTES) throw new GoogleError(404);
      return (await read(`${DRIVE}/${file.id}`, { alt: 'media', supportsAllDrives: 'true' })).blob();
    },
  };
}

export const demoSource: Source = {
  demo: true,
  loadCatalog: async () => parseCatalog(DEMO_ROWS, new Map(Object.keys(DEMO_PHOTOS).map((name) => [name, 1])), DEMO_LOCATIONS),
  loadPhoto: async (name) => DEMO_PHOTOS[name],
};
