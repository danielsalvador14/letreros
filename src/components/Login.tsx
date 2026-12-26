import { useState, type FormEvent } from 'react';
import { LockKeyhole } from 'lucide-react';
import { logoMarkup } from '../lib/logo';
import { demoSource, isConnected, signIn, type Source } from '../lib/source';

interface LoginProps {
  /** Por qué se cerró la sesión anterior, si aplica. */
  notice: string;
  onSource: (source: Source) => void;
}

/** Pantalla inicial: pide la clave o abre el catálogo de ejemplo. */
export default function Login({ notice, onSource }: LoginProps) {
  const [key, setKey] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      onSource(await signIn(key.trim()));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo entrar.');
      setBusy(false);
    }
  };

  const message = error || notice;
  return (
    <main className="flex min-h-full items-center justify-center p-6">
      <form onSubmit={onSubmit} className="w-full max-w-xs space-y-4 text-center">
        <div className="mx-auto h-28 w-28" dangerouslySetInnerHTML={{ __html: logoMarkup('#ffffff') }} />
        <h1 className="font-display text-2xl font-bold">Letreros</h1>
        {isConnected ? (
          <>
            <input
              type="password"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="Clave"
              aria-label="Clave"
              autoComplete="current-password"
              autoFocus
              className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2.5 text-base focus:border-amber-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={busy || !key.trim()}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-amber-500 px-3 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-50"
            >
              <LockKeyhole size={16} /> {busy ? 'Entrando…' : 'Entrar'}
            </button>
          </>
        ) : (
          <p className="text-sm text-slate-400">Todavía no hay una hoja de cálculo conectada.</p>
        )}
        {message && (
          <p role="alert" className="text-sm text-amber-300">
            {message}
          </p>
        )}
        <button type="button" onClick={() => onSource(demoSource)} className="text-sm text-slate-400 underline hover:text-slate-200">
          Ver el catálogo de ejemplo
        </button>
      </form>
    </main>
  );
}
