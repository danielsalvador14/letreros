import { useEffect, useRef } from 'react';

interface FreeSpaceDialogProps {
  /** Cuánto sobra y qué cabe ahí. */
  text: string;
  onDownload: () => void;
  onBack: () => void;
}

const btnCls = 'flex-1 rounded-md px-3 py-2 text-sm font-semibold';

/** Aviso antes de descargar el PDF: la última mica no queda llena. */
export default function FreeSpaceDialog({ text, onDownload, onBack }: FreeSpaceDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="free-space-title"
      onCancel={(e) => {
        e.preventDefault();
        onBack();
      }}
      className="m-auto w-[min(26rem,calc(100vw-2rem))] space-y-4 rounded-xl border border-slate-700 bg-slate-900 p-5 text-slate-200 backdrop:bg-black/60"
    >
      <h2 id="free-space-title" className="font-display text-lg font-bold">
        Queda espacio sin usar
      </h2>
      <p className="text-sm text-slate-300">Con los letreros elegidos {text}.</p>
      <div className="flex gap-2">
        <button type="button" onClick={onBack} className={`${btnCls} bg-amber-500 text-slate-950 hover:bg-amber-400`}>
          Volver a elegir
        </button>
        <button type="button" onClick={onDownload} className={`${btnCls} border border-slate-700 hover:bg-slate-800`}>
          Descargar así
        </button>
      </div>
    </dialog>
  );
}
