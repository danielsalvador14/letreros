import { useState, type FormEvent } from 'react';
import { FolderOpen, Trash2 } from 'lucide-react';
import CreateCatalog from './CreateCatalog';
import { canCreate, canRead } from '../lib/google';
import { logoMarkup } from '../lib/logo';
import { findFolder, type Folder } from '../lib/source';

interface LoginProps {
  /** Carpetas abiertas antes en este navegador. */
  folders: readonly Folder[];
  onSave: (folder: Folder) => void;
  onForget: (id: string) => void;
  onOpen: (folder: Folder) => void;
  onDemo: () => void;
}

const linkCls = 'text-sm text-slate-400 underline hover:text-slate-200';

/** Pantalla inicial: abre una carpeta de Drive por su enlace, crea una nueva o muestra el ejemplo. */
export default function Login({ folders, onSave, onForget, onOpen, onDemo }: LoginProps) {
  const [link, setLink] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      onOpen(await findFolder(link));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo abrir la carpeta.');
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-full items-center justify-center p-6">
      <div className="w-full max-w-sm space-y-4 text-center">
        <div className="mx-auto h-28 w-28" dangerouslySetInnerHTML={{ __html: logoMarkup('#ffffff') }} />
        <h1 className="font-display text-2xl font-bold">Letreros</h1>
        {creating ? (
          <CreateCatalog onCreated={onSave} onOpen={onOpen} onCancel={() => setCreating(false)} />
        ) : (
          <>
            {folders.length > 0 && (
              <ul className="space-y-1 text-left">
                {folders.map((f) => (
                  <li key={f.id} className="flex rounded-md border border-slate-700">
                    <button type="button" onClick={() => onOpen(f)} className="min-w-0 flex-1 truncate px-3 py-2.5 text-left text-sm hover:bg-slate-800">
                      {f.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => onForget(f.id)}
                      title="Olvidar en este navegador"
                      aria-label={`Olvidar ${f.name} en este navegador`}
                      className="px-3 text-slate-400 hover:bg-slate-800"
                    >
                      <Trash2 size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {canRead ? (
              <form onSubmit={onSubmit} className="space-y-3">
                <input
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  placeholder="Enlace de la carpeta de Google Drive"
                  aria-label="Enlace de la carpeta de Google Drive"
                  autoComplete="off"
                  className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2.5 text-base focus:border-amber-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={busy || !link.trim()}
                  className="flex w-full items-center justify-center gap-2 rounded-md bg-amber-500 px-3 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-50"
                >
                  <FolderOpen size={16} /> {busy ? 'Abriendo…' : 'Abrir catálogo'}
                </button>
              </form>
            ) : (
              <p className="text-sm text-slate-400">La conexión con Google todavía no está configurada.</p>
            )}
            {error && (
              <p role="alert" className="text-sm text-amber-300">
                {error}
              </p>
            )}
            <div className="flex flex-col items-center gap-2">
              {canCreate && (
                <button type="button" onClick={() => setCreating(true)} className={linkCls}>
                  Crear un catálogo nuevo
                </button>
              )}
              <button type="button" onClick={onDemo} className={linkCls}>
                Ver el catálogo de ejemplo
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
