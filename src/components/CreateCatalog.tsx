import { useEffect, useState, type FormEvent } from 'react';
import { ExternalLink, FolderPlus } from 'lucide-react';
import { createCatalog } from '../lib/createCatalog';
import { loadSignIn, requestToken } from '../lib/google';
import { folderUrl, type Folder } from '../lib/source';

interface CreateCatalogProps {
  onCreated: (folder: Folder) => void;
  onOpen: (folder: Folder) => void;
  onCancel: () => void;
}

const mainCls =
  'flex w-full items-center justify-center gap-2 rounded-md bg-amber-500 px-3 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-50';

/** Crea en Drive la carpeta con la hoja de precios y las fotos. */
export default function CreateCatalog({ onCreated, onOpen, onCancel }: CreateCatalogProps) {
  const [name, setName] = useState('Letreros');
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [folder, setFolder] = useState<Folder | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    loadSignIn().then(
      () => setReady(true),
      (err: Error) => setError(err.message),
    );
  }, []);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const created = await createCatalog(await requestToken(), name.trim());
      setFolder(created);
      onCreated(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo crear el catálogo.');
    }
    setBusy(false);
  };

  if (folder) {
    const url = folderUrl(folder.id);
    return (
      <div className="space-y-4 text-sm">
        <p>
          Listo: se creó la carpeta <b>{folder.name}</b> en tu Drive. En la hoja «Precios», escribe tus productos en la pestaña «Productos» y elige en «Precios» los que quieras imprimir. Las imágenes van en «fotos».
        </p>
        <a href={url} target="_blank" rel="noreferrer" className={mainCls}>
          <ExternalLink size={16} /> Abrir la carpeta en Drive
        </a>
        <button
          type="button"
          onClick={() => navigator.clipboard.writeText(url).then(() => setCopied(true), () => setError(url))}
          className="w-full rounded-md border border-slate-600 px-3 py-2.5 hover:bg-slate-800"
        >
          {copied ? 'Enlace copiado' : 'Copiar el enlace'}
        </button>
        <button type="button" onClick={() => onOpen(folder)} className="w-full rounded-md border border-slate-600 px-3 py-2.5 hover:bg-slate-800">
          Ver el catálogo
        </button>
        <p className="text-xs text-amber-300">Quien tenga el enlace puede ver toda la carpeta. No guardes ahí costos ni datos privados.</p>
        {error && <p className="break-all text-xs text-slate-400">{error}</p>}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 text-sm">
      <p className="text-slate-400">Se crea una carpeta en tu Drive con la hoja de precios lista para llenar. La app no puede ver el resto de tus archivos.</p>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        maxLength={80}
        aria-label="Nombre de la carpeta"
        className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2.5 text-base focus:border-amber-500 focus:outline-none"
      />
      <button type="submit" disabled={!ready || busy || !name.trim()} className={mainCls}>
        <FolderPlus size={16} /> {busy ? 'Creando…' : 'Continuar con Google'}
      </button>
      {error && (
        <p role="alert" className="text-amber-300">
          {error}
        </p>
      )}
      <button type="button" onClick={onCancel} disabled={busy} className="text-slate-400 underline hover:text-slate-200">
        Volver
      </button>
    </form>
  );
}
