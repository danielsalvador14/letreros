import { isRecord } from './config';

// Peticiones a Drive y Sheets. Para leer basta la llave de API, que solo abre lo compartido por enlace.

/**
 * Identificadores públicos de Google Cloud, no secretos: se ven en la página y se protegen
 * limitándolos a este sitio (ver docs/conexion-google.md). Se definen como variables del
 * repositorio en GitHub o, para desarrollo, en `.env.local`.
 */
const API_KEY: unknown = import.meta.env.VITE_GOOGLE_API_KEY;
const CLIENT_ID: unknown = import.meta.env.VITE_GOOGLE_CLIENT_ID;

export const canRead = typeof API_KEY === 'string' && API_KEY !== '';
export const canCreate = canRead && typeof CLIENT_ID === 'string' && CLIENT_ID !== '';

export const DRIVE = 'https://www.googleapis.com/drive/v3/files';
export const SHEETS = 'https://sheets.googleapis.com/v4/spreadsheets';
export const FOLDER_TYPE = 'application/vnd.google-apps.folder';
export const SHEET_TYPE = 'application/vnd.google-apps.spreadsheet';

/** Error de Google con su código HTTP. */
export class GoogleError extends Error {
  constructor(readonly status: number) {
    super(
      status === 404
        ? 'No se encontró. Revisa el enlace y que esté compartido como «Cualquier persona con el enlace».'
        : status === 429
          ? 'Google recibió demasiadas peticiones. Espera un minuto y vuelve a intentar.'
          : status === 400 || status === 401 || status === 403
            ? 'Google rechazó la petición. Revisa la llave de API y sus restricciones.'
            : 'Google no está disponible en este momento. Intenta de nuevo.',
    );
  }
}

const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

async function request(url: string, init: RequestInit, retries: number): Promise<Response> {
  let res: Response;
  try {
    res = await fetch(url, { ...init, credentials: 'omit' });
  } catch {
    throw new Error('No se pudo conectar con Google. Revisa tu conexión.');
  }
  if (res.ok) return res;
  if (retries > 0 && (res.status === 429 || res.status >= 500)) {
    await wait(1500);
    return request(url, init, retries - 1);
  }
  throw new GoogleError(res.status);
}

/** Lee con la llave de API, sin sesión. */
export function read(url: string, params: Record<string, string>): Promise<Response> {
  return request(`${url}?${new URLSearchParams({ ...params, key: String(API_KEY) })}`, {}, 2);
}

/** Escribe con el permiso que dio el usuario al iniciar sesión. */
export async function write(token: string, method: 'GET' | 'POST' | 'PATCH', url: string, body?: unknown): Promise<Record<string, unknown>> {
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
  const data: unknown = await (await request(url, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) }, 0)).json();
  return isRecord(data) ? data : {};
}

// ---- Inicio de sesión (Google Identity Services) ----

interface TokenResponse {
  access_token?: string;
}
interface IdentityServices {
  initTokenClient: (config: {
    client_id: string;
    scope: string;
    callback: (r: TokenResponse) => void;
    error_callback: () => void;
  }) => { requestAccessToken: () => void };
}
declare global {
  interface Window {
    google?: { accounts: { oauth2: IdentityServices } };
  }
}

/** Solo los archivos que crea la app: no permite ver ni tocar el resto del Drive. */
const SCOPE = 'https://www.googleapis.com/auth/drive.file';

let loading: Promise<void> | null = null;

/** Carga el inicio de sesión de Google. Se hace antes del clic: si no, el navegador bloquea la ventana. */
export function loadSignIn(): Promise<void> {
  loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.onload = () => resolve();
    script.onerror = () => {
      loading = null;
      script.remove();
      reject(new Error('No se pudo cargar el inicio de sesión de Google.'));
    };
    document.head.appendChild(script);
  });
  return loading;
}

/** Abre la ventana de Google y devuelve un permiso de una hora, que solo vive en memoria. */
export function requestToken(): Promise<string> {
  return new Promise((resolve, reject) => {
    const cancelled = () => reject(new Error('No se dio el permiso de Google; no se creó nada.'));
    if (!window.google) return reject(new Error('El inicio de sesión de Google no está listo.'));
    window.google.accounts.oauth2
      .initTokenClient({
        client_id: String(CLIENT_ID),
        scope: SCOPE,
        callback: (r) => (r.access_token ? resolve(r.access_token) : cancelled()),
        error_callback: cancelled,
      })
      .requestAccessToken();
  });
}
