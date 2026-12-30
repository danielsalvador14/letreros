import { Search } from 'lucide-react';
import SignList from './SignList';
import { Section, Segmented, Select } from './ui';
import { fold } from '../lib/catalog';
import type { PhotoMap } from '../lib/photos';
import type { Catalog, SignSize } from '../lib/types';

export type SizeFilter = SignSize | 'todos';

export interface Filter {
  text: string;
  size: SizeFilter;
  /** Vacía = todas. A diferencia de los otros filtros, también decide qué entra al PDF. */
  location: string;
}

export interface ProductsSectionProps {
  catalog: Catalog | null;
  photos: PhotoMap;
  filter: Filter;
  excluded: ReadonlySet<string>;
  /** Letreros que salen en el PDF, con las copias por ubicación. */
  selectedCount: number;
  /** Cuántos de ellos son copias de un producto que va en varias ubicaciones. */
  copies: number;
  /** Se está leyendo el catálogo o exportando: no se pueden cambiar fotos. */
  busy: boolean;
  isPhotoPending: (name: string | null) => boolean;
  onFilter: (f: Filter) => void;
  onExcluded: (ids: ReadonlySet<string>) => void;
  /** Abre un letrero en la galería, con los que se ven en la lista. */
  onOpen: (id: string, visible: readonly string[]) => void;
  /** Vuelve a bajar una sola foto; no existe en el catálogo de ejemplo. */
  onRefreshPhoto?: (name: string) => void;
}

const linkCls = 'py-1 text-xs text-slate-400 underline hover:text-slate-200';

/** Sección «Productos»: buscador, filtros, lista y avisos de la hoja de cálculo. */
export default function ProductsSection(props: ProductsSectionProps) {
  const { catalog, photos, filter, excluded, selectedCount, copies } = props;
  const text = fold(filter.text);
  const visible = (catalog?.signs ?? []).filter(
    (s) =>
      (!filter.location || s.locations.includes(filter.location)) &&
      (filter.size === 'todos' || s.size === filter.size) &&
      fold(`${s.name} ${s.description}`).includes(text),
  );

  /** Marca o desmarca solo lo que se ve con el filtro actual. */
  const setVisible = (selected: boolean) => {
    const next = new Set(excluded);
    visible.forEach((s) => (selected ? next.delete(s.id) : next.add(s.id)));
    props.onExcluded(next);
  };
  const toggle = (id: string) => {
    const next = new Set(excluded);
    if (!next.delete(id)) next.add(id);
    props.onExcluded(next);
  };

  return (
    <Section>
      <label className="flex items-center gap-2 rounded-md border border-slate-700 bg-slate-900 px-2 focus-within:border-amber-500">
        <Search size={14} className="flex-none text-slate-500" />
        <input
          type="search"
          value={filter.text}
          onChange={(e) => props.onFilter({ ...filter, text: e.target.value })}
          placeholder="Buscar producto"
          aria-label="Buscar producto"
          className="w-full min-w-0 bg-transparent py-2 text-sm focus:outline-none"
        />
      </label>
      <Segmented<SizeFilter>
        options={[
          { value: 'todos', label: 'Todos' },
          { value: 'grande', label: 'Grandes' },
          { value: 'mediano', label: 'Medianos' },
          { value: 'pequeno', label: 'Pequeños' },
        ]}
        value={filter.size}
        onChange={(size) => props.onFilter({ ...filter, size })}
      />
      {catalog && catalog.locations.length > 0 && (
        <Select
          label="Ubicación"
          options={[{ value: '', label: 'Todas' }, ...catalog.locations.map((l) => ({ value: l, label: l }))]}
          value={filter.location}
          onChange={(location) => props.onFilter({ ...filter, location })}
        />
      )}
      <div className="flex items-center gap-3">
        <span className="flex-1 text-xs text-slate-400">
          {selectedCount} para el PDF
          {copies > 0 && ` (${copies === 1 ? '1 repetido' : `${copies} repetidos`} por ubicación)`}
        </span>
        <button type="button" className={linkCls} onClick={() => setVisible(true)}>
          Marcar
        </button>
        <button type="button" className={linkCls} onClick={() => setVisible(false)}>
          Desmarcar
        </button>
      </div>
      <SignList
        signs={visible}
        photos={photos}
        excluded={excluded}
        busy={props.busy}
        isPhotoPending={props.isPhotoPending}
        onToggle={toggle}
        onOpen={(id) => props.onOpen(id, visible.map((s) => s.id))}
        onRefreshPhoto={props.onRefreshPhoto}
      />
      {catalog && !visible.length && <p className="text-sm text-slate-400">{catalog.signs.length ? 'Ningún producto coincide.' : 'La hoja no tiene productos activos.'}</p>}
      {catalog && catalog.issues.length > 0 && (
        <details className="rounded-md border border-amber-500/40 px-3 py-2 text-xs text-amber-200" open={catalog.issues.some((i) => i.skipped)}>
          <summary className="cursor-pointer">
            {catalog.issues.length === 1 ? '1 aviso' : `${catalog.issues.length} avisos`} de la hoja de cálculo
          </summary>
          <ul className="mt-2 space-y-1">
            {catalog.issues.map(({ row, message: text, skipped }, i) => (
              <li key={i}>
                Fila {row}: {text}
                {skipped && ' No se incluyó.'}
              </li>
            ))}
          </ul>
        </details>
      )}
    </Section>
  );
}
