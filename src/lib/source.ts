import { parseCatalog } from './catalog';
import { isRecord } from './config';
import { DEMO_PHOTOS, DEMO_ROWS } from './demo';
import type { Catalog } from './types';

/** De dónde salen los precios y las fotos: la hoja de Google o el catálogo de ejemplo. */
export interface Source {
  demo: boolean;
  loadCatalog: () => Promise<Catalog>;
  /** Imagen como data URL. */
  loadPhoto: (name: string) => Promise<string>;
  close: () => void;
}

/** El pase venció o se cambió la clave: hay que volver a entrar. */
export class SessionError extends Error {}

/**
 * URL del Apps Script. No es secreta: sin la clave no devuelve nada. Se define en la variable
 * `SCRIPT_URL` del repositorio en GitHub o, para desarrollo, en `.env.local`.
 */
const SCRIPT_URL: unknown = import.meta.env.VITE_SCRIPT_URL;
const isScriptUrl = (v: unknown): v is string =>
  typeof v === 'string' && (/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(v) || (import.meta.env.DEV && v.startsWith('http://localhost:')));

export const isConnected = isScriptUrl(SCRIPT_URL);

const SESSION_KEY = 'letreros:pase';
const ERRORS: Record<string, string> = {
  clave: 'La clave no es correcta.',
  bloqueado: 'Hubo demasiados intentos fallidos. Espera 10 minutos y vuelve a intentar.',
  pase: 'La sesión terminó. Vuelve a escribir la clave.',
  config: 'Falta configurar la clave o la carpeta de fotos desde el menú «Letreros» de la hoja de cálculo.',
  foto: 'No se pudo leer la foto.',
};

async function call(body: Record<string, string>): Promise<Record<string, unknown>> {
  if (!isScriptUrl(SCRIPT_URL)) throw new Error('Falta conectar la hoja de cálculo.');
  let data: unknown;
  try {
    // Un cuerpo de texto simple evita la consulta previa de CORS, que Apps Script no contesta
    const res = await fetch(SCRIPT_URL, { method: 'POST', body: JSON.stringify(body), credentials: 'omit', referrerPolicy: 'no-referrer' });
    data = await res.json();
  } catch {
    throw new Error('No se pudo conectar con Google. Revisa tu conexión.');
  }
  if (isRecord(data) && data.ok === true) return data;
  const code = isRecord(data) && typeof data.error === 'string' ? data.error : '';
  const message = ERRORS[code] ?? 'La hoja de cálculo respondió con un error.';
  if (code !== 'pase') throw new Error(message);
  sessionStorage.removeItem(SESSION_KEY);
  throw new SessionError(message);
}

function openSource(pass: string): Source {
  return {
    demo: false,
    loadCatalog: async () => {
      const { filas, fotos } = await call({ accion: 'catalogo', pase: pass });
      if (!Array.isArray(filas) || !filas.every(Array.isArray) || !isRecord(fotos)) throw new Error('La hoja de cálculo respondió con datos inesperados.');
      const versions = new Map(Object.entries(fotos).filter((e): e is [string, number] => typeof e[1] === 'number'));
      return parseCatalog(filas, versions);
    },
    loadPhoto: async (name) => {
      const { tipo, datos } = await call({ accion: 'foto', pase: pass, nombre: name });
      if (typeof tipo !== 'string' || !/^image\/(jpeg|png|webp)$/.test(tipo) || typeof datos !== 'string' || !/^[\w+/]+=*$/.test(datos)) {
        throw new Error(ERRORS.foto);
      }
      return `data:${tipo};base64,${datos}`;
    },
    close: () => {
      sessionStorage.removeItem(SESSION_KEY);
      void call({ accion: 'salir', pase: pass }).catch(() => undefined);
    },
  };
}

/** Cambia la clave por un pase temporal. La clave no se guarda; el pase dura hasta cerrar la pestaña. */
export async function signIn(key: string): Promise<Source> {
  const { pase } = await call({ accion: 'entrar', clave: key });
  if (typeof pase !== 'string' || !pase) throw new Error('La hoja de cálculo respondió con datos inesperados.');
  sessionStorage.setItem(SESSION_KEY, pase);
  return openSource(pase);
}

/** Retoma la sesión al recargar la página. */
export function resumeSession(): Source | null {
  const pass = isConnected ? sessionStorage.getItem(SESSION_KEY) : null;
  return pass ? openSource(pass) : null;
}

export const demoSource: Source = {
  demo: true,
  loadCatalog: async () => parseCatalog(DEMO_ROWS, new Map(Object.keys(DEMO_PHOTOS).map((name) => [name, 1]))),
  loadPhoto: async (name) => DEMO_PHOTOS[name],
  close: () => undefined,
};
