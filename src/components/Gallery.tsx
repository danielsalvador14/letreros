import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Image, X } from 'lucide-react';
import Scaled from './Scaled';
import SignFace from './SignFace';
import { faceSize, SIZE_LABELS } from '../lib/dimensions';
import type { Settings, Sign } from '../lib/types';

interface GalleryProps {
  /** Letreros por los que se puede avanzar: los de la lista, con su filtro. */
  signs: readonly Sign[];
  sign: Sign;
  settings: Settings;
  photo: string | null;
  /** La foto del letrero sigue cargando. */
  loading: boolean;
  /** Se está generando el PNG: no se puede cambiar de letrero ni cerrar. */
  busy: boolean;
  status: string;
  onSign: (id: string) => void;
  onPng: () => void;
  onClose: () => void;
}

const btnCls = 'flex-none rounded-full p-2 hover:bg-white/10 disabled:opacity-30';

/** Ventana con una sola cara del letrero, al derecho: como se ve ya puesto en la tienda. */
export default function Gallery({ signs, sign, settings, photo, loading, busy, status, onSign, onPng, onClose }: GalleryProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const index = signs.findIndex((s) => s.id === sign.id);
  const prev = busy ? undefined : signs[index - 1];
  const next = busy ? undefined : signs[index + 1];

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={`Letrero de ${sign.name}`}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
      onClose={onClose}
      onKeyDown={(e) => {
        const target = e.key === 'ArrowLeft' ? prev : e.key === 'ArrowRight' ? next : undefined;
        if (target) onSign(target.id);
      }}
      className="m-0 flex h-dvh max-h-none w-dvw max-w-none flex-col bg-slate-950/95 text-slate-200"
    >
      <header className="flex flex-none items-center gap-3 px-4 py-2">
        <h2 className="min-w-0 flex-1 truncate text-sm">
          <b>{sign.name}</b> · {SIZE_LABELS[sign.size]}
        </h2>
        <span className="flex-none text-xs text-slate-400">
          {index + 1} de {signs.length}
        </span>
        <button type="button" onClick={onClose} disabled={busy} aria-label="Cerrar" title="Cerrar" className={btnCls}>
          <X size={20} />
        </button>
      </header>
      <div className="flex min-h-0 flex-1 items-center gap-1 px-1 md:gap-4 md:px-4">
        <button type="button" onClick={() => prev && onSign(prev.id)} disabled={!prev} aria-label="Letrero anterior" className={btnCls}>
          <ChevronLeft size={28} />
        </button>
        <div className="h-full min-w-0 flex-1">
          <Scaled size={faceSize(sign.size, settings)}>
            <SignFace sign={sign} settings={settings} photo={photo} />
          </Scaled>
        </div>
        <button type="button" onClick={() => next && onSign(next.id)} disabled={!next} aria-label="Letrero siguiente" className={btnCls}>
          <ChevronRight size={28} />
        </button>
      </div>
      <footer className="flex flex-none flex-col items-center gap-1 px-4 py-3">
        <button
          type="button"
          onClick={onPng}
          disabled={busy || loading}
          className="flex items-center gap-2 rounded-md bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-50"
        >
          <Image size={16} /> Descargar PNG
        </button>
        <p role="status" className="min-h-4 text-center text-xs text-slate-400">
          {loading ? 'Cargando la foto…' : status || (sign.size === 'grande' ? 'El archivo lleva una cara: imprímelo dos veces.' : 'El archivo lleva las dos caras, para imprimir y doblar.')}
        </p>
      </footer>
    </dialog>
  );
}
