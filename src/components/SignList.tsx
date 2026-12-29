import { formatPrice } from '../lib/catalog';
import { SIZE_LABELS } from '../lib/dimensions';
import type { PhotoMap } from '../lib/photos';
import type { Sign } from '../lib/types';

interface SignListProps {
  signs: readonly Sign[];
  photos: PhotoMap;
  excluded: ReadonlySet<string>;
  activeId: string | null;
  onToggle: (id: string) => void;
  onOpen: (id: string) => void;
}

/** Lista del catálogo: la casilla decide si entra al PDF y el renglón abre su vista previa. */
export default function SignList({ signs, photos, excluded, activeId, onToggle, onOpen }: SignListProps) {
  return (
    <ul className="space-y-1">
      {signs.map((s) => {
        const photo = s.photo === null ? undefined : photos.get(s.photo);
        const failed = photo?.src === null;
        return (
          <li key={s.id} className={`flex items-center gap-2 rounded-md border px-2 ${s.id === activeId ? 'border-amber-500 bg-slate-900' : 'border-slate-800'}`}>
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
                <span className={`block truncate text-xs ${failed ? 'text-amber-300' : 'text-slate-400'}`}>
                  {failed ? 'No se pudo cargar la foto' : [SIZE_LABELS[s.size], s.description, s.locations.join(', ')].filter(Boolean).join(' · ')}
                </span>
              </span>
              <span className="flex-none text-right">
                <span className="block text-sm font-semibold tabular-nums">${formatPrice(s.prices[0].value)}</span>
                <span className="block text-xs text-slate-400">{s.prices[0].unit}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
