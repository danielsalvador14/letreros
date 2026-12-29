import { RefreshCw } from 'lucide-react';
import { formatPrice } from '../lib/catalog';
import { SIZE_LABELS } from '../lib/dimensions';
import type { PhotoMap } from '../lib/photos';
import type { Sign } from '../lib/types';

interface SignListProps {
  signs: readonly Sign[];
  photos: PhotoMap;
  excluded: ReadonlySet<string>;
  /** Se está leyendo el catálogo o exportando: no se pueden cambiar fotos. */
  busy: boolean;
  isPhotoPending: (name: string | null) => boolean;
  onToggle: (id: string) => void;
  onOpen: (id: string) => void;
  /** Vuelve a bajar una foto; sin él no se muestra el botón. */
  onRefreshPhoto?: (name: string) => void;
}

/** Lista del catálogo: la casilla decide si entra al PDF y el renglón lo abre en la galería. */
export default function SignList({ signs, photos, excluded, busy, isPhotoPending, onToggle, onOpen, onRefreshPhoto }: SignListProps) {
  return (
    <ul className="space-y-1">
      {signs.map((s) => {
        const photo = s.photo === null ? undefined : photos.get(s.photo);
        const notice = photo?.src === null ? 'No se pudo cargar la foto' : photo?.outdated ? 'Hay una foto nueva en Drive' : '';
        const pending = isPhotoPending(s.photo);
        return (
          <li key={s.id} className="flex items-center gap-2 rounded-md border border-slate-800 px-2">
            <input
              type="checkbox"
              checked={!excluded.has(s.id)}
              onChange={() => onToggle(s.id)}
              aria-label={`Incluir ${s.name} en el PDF`}
              className="h-5 w-5 flex-none accent-amber-500"
            />
            <button type="button" onClick={() => onOpen(s.id)} className="flex min-w-0 flex-1 items-center gap-2 py-1.5 text-left">
              <span className="h-10 w-10 flex-none overflow-hidden rounded bg-slate-800">
                {photo?.src && <img src={photo.src} alt="" className="h-full w-full object-cover" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm text-slate-100">{s.name}</span>
                <span className={`block truncate text-xs ${notice ? 'text-amber-300' : 'text-slate-400'}`}>
                  {notice || [SIZE_LABELS[s.size], s.description, s.locations.join(', ')].filter(Boolean).join(' · ')}
                </span>
              </span>
              <span className="flex-none text-right">
                <span className="block text-sm font-semibold tabular-nums">${formatPrice(s.prices[0].value)}</span>
                <span className="block text-xs text-slate-400">{s.prices[0].unit}</span>
              </span>
            </button>
            {onRefreshPhoto && s.photo !== null && (
              <button
                type="button"
                onClick={() => s.photo !== null && onRefreshPhoto(s.photo)}
                disabled={busy || pending}
                title="Actualizar la foto"
                aria-label={`Actualizar la foto de ${s.name}`}
                className="-mr-1 flex-none rounded p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-100 disabled:opacity-50"
              >
                <RefreshCw size={14} className={pending ? 'animate-spin' : ''} />
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
