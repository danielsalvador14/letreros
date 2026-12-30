import { useEffect, useRef, useState } from 'react';
import { Segmented } from './ui';

/** Hojas de cada letrero grande en el PDF. */
export type LargeCopies = 1 | 2;

interface DownloadDialogProps {
  /** Cuánto sobra en la última mica y qué cabe ahí; null si no sobra nada. */
  free: string | null;
  /** Letreros grandes que van en el PDF. */
  large: number;
  onDownload: (copies: LargeCopies) => void;
  onBack: () => void;
}

const btnCls = 'flex-1 rounded-md px-3 py-2 text-sm font-semibold';
const primaryCls = 'bg-amber-500 text-slate-950 hover:bg-amber-400';
const secondaryCls = 'border border-slate-700 hover:bg-slate-800';

/** Lo que hay que decidir antes de descargar el PDF: copias de los grandes y espacio libre en la última mica. */
export default function DownloadDialog({ free, large, onDownload, onBack }: DownloadDialogProps) {
  const [copies, setCopies] = useState<LargeCopies>(2);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="download-title"
      onCancel={(e) => {
        e.preventDefault();
        onBack();
      }}
      className="m-auto w-[min(26rem,calc(100vw-2rem))] space-y-4 rounded-xl border border-slate-700 bg-slate-900 p-5 text-slate-200 backdrop:bg-black/60"
    >
      <h2 id="download-title" className="font-display text-lg font-bold">
        {large ? 'Antes de descargar' : 'Queda espacio sin usar'}
      </h2>
      {large > 0 && (
        <div className="space-y-2">
          <p className="text-sm text-slate-300">
            {large === 1 ? 'Hay 1 letrero grande' : `Hay ${large} letreros grandes`}. Cada uno lleva dos hojas iguales, espalda con espalda. ¿Cuántas pongo en el PDF?
          </p>
          <Segmented<LargeCopies>
            options={[
              { value: 2, label: '2 de cada uno' },
              { value: 1, label: '1, yo la duplico al imprimir' },
            ]}
            value={copies}
            onChange={setCopies}
          />
        </div>
      )}
      {free && <p className="text-sm text-slate-300">Con los letreros elegidos {free}.</p>}
      <div className="flex gap-2">
        <button type="button" onClick={onBack} className={`${btnCls} ${free ? primaryCls : secondaryCls}`}>
          {free ? 'Volver a elegir' : 'Cancelar'}
        </button>
        <button type="button" onClick={() => onDownload(copies)} className={`${btnCls} ${free ? secondaryCls : primaryCls}`}>
          {free ? 'Descargar así' : 'Descargar'}
        </button>
      </div>
    </dialog>
  );
}
