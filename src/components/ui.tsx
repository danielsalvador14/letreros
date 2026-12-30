import { useState, type ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';

type Primitive = string | number | boolean;

const same = (a: Primitive, b: Primitive): boolean =>
  typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) < 1e-6 : String(a).toLowerCase() === String(b).toLowerCase();

interface ResetButtonProps<T extends Primitive> {
  value: T;
  /** Valor inicial; si es undefined no se muestra nada. */
  def?: T;
  onReset: (v: T) => void;
  title?: string;
}

/**
 * Botón ↺ para volver un valor a su estado inicial. Solo aparece si el valor cambió
 * (`def` = valor inicial; si es undefined no se muestra nada).
 */
export function ResetButton<T extends Primitive>({ value, def, onReset, title = 'Restablecer valor inicial' }: ResetButtonProps<T>) {
  if (def === undefined || same(value, def)) return null;
  return (
    <button
      type="button"
      title={title}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onReset(def);
      }}
      className="flex-none rounded p-0.5 text-slate-500 hover:bg-slate-800 hover:text-amber-300"
    >
      <RotateCcw size={11} />
    </button>
  );
}

interface SectionProps {
  children?: ReactNode;
}

/** Cuerpo de una sección del panel (su nombre y su ícono están en `Tabs`). */
export function Section({ children }: SectionProps) {
  return <section className="space-y-3 px-5 py-4">{children}</section>;
}

interface TabsProps<T extends string> {
  label: string;
  options: readonly { value: T; label: string; icon: ReactNode }[];
  value: T;
  onChange: (v: T) => void;
}

/** Barra de íconos para cambiar de sección. */
export function Tabs<T extends string>({ label, options, value, onChange }: TabsProps<T>) {
  return (
    <nav aria-label={label} className="flex gap-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-current={value === o.value ? 'page' : undefined}
          onClick={() => onChange(o.value)}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs md:flex-col md:gap-1 font-medium transition ${
            value === o.value ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </nav>
  );
}

interface SliderProps {
  label: ReactNode;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  display?: ReactNode;
  def?: number;
}

export function Slider({ label, value, min, max, step = 1, onChange, display, def }: SliderProps) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between gap-2 text-xs text-slate-400">
        <span>{label}</span>
        <span className="flex items-center gap-1">
          <ResetButton value={value} def={def} onReset={onChange} />
          <span className="font-mono text-[11px] text-slate-200">{display ?? value}</span>
        </span>
      </div>
      <input
        type="range"
        aria-label={typeof label === 'string' ? label : undefined}
        className="w-full"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
      />
    </div>
  );
}

interface NumberFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  def?: number;
}

/** Medida escrita a mano. Se aplica al salir del campo o con Enter, para no corregirla a medio escribir. */
export function NumberField({ label, value, min, max, onChange, def }: NumberFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    const v = parseFloat(draft ?? '');
    if (Number.isFinite(v)) onChange(Math.min(max, Math.max(min, Math.round(v * 10) / 10)));
    setDraft(null);
  };
  return (
    <label className="block text-xs text-slate-400">
      <span className="mb-1 flex items-center justify-between">
        {label} <ResetButton value={value} def={def} onReset={onChange} />
      </span>
      <input
        type="number"
        min={min}
        max={max}
        step={0.1}
        value={draft ?? value}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === 'Enter' && commit()}
        className="w-full rounded-md border border-slate-700 bg-slate-900 px-2 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
      />
    </label>
  );
}

interface ColorFieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  def?: string;
}

export function ColorField({ label, value, onChange, def }: ColorFieldProps) {
  return (
    <div className="flex items-center gap-2 rounded-md border border-slate-800 bg-slate-900 px-2 py-1.5">
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-6 w-7 flex-none cursor-pointer rounded border-0 bg-transparent p-0"
        aria-label={label}
      />
      <span className="min-w-0 flex-1 truncate text-[11px] text-slate-300">{label}</span>
      <ResetButton value={value} def={def} onReset={onChange} />
      <span className="font-mono text-[10px] uppercase text-slate-500">{value}</span>
    </div>
  );
}

interface SegmentedProps<T extends string | number> {
  options: readonly { value: T; label: ReactNode }[];
  value: T;
  onChange: (v: T) => void;
  def?: T;
}

export function Segmented<T extends string | number>({ options, value, onChange, def }: SegmentedProps<T>) {
  return (
    <div className="flex items-center gap-1">
      <div className="flex flex-1 rounded-md border border-slate-700 bg-slate-900 p-0.5">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={`flex-1 rounded px-2 py-1 text-[11px] font-medium transition ${
              value === o.value ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
      <ResetButton value={value} def={def} onReset={onChange} />
    </div>
  );
}

interface SelectProps<T extends string> {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  def?: T;
}

/** Lista desplegable con su etiqueta al lado; para opciones que no caben en `Segmented`. Con una sola opción queda deshabilitada. */
export function Select<T extends string>({ label, options, value, onChange, def }: SelectProps<T>) {
  return (
    <label className="flex items-center gap-3 text-xs text-slate-400">
      {label}
      <select
        value={value}
        disabled={options.length < 2}
        onChange={(e) => {
          const next = options.find((o) => o.value === e.target.value);
          if (next) onChange(next.value);
        }}
        className="min-w-0 flex-1 rounded-md border border-slate-700 bg-slate-900 px-2 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none disabled:opacity-60"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ResetButton value={value} def={def} onReset={onChange} />
    </label>
  );
}

interface ToggleProps {
  label: ReactNode;
  checked: boolean;
  onChange: (v: boolean) => void;
  def?: boolean;
}

export function Toggle({ label, checked, onChange, def }: ToggleProps) {
  return (
    <div className="flex items-center justify-between gap-3 text-xs text-slate-300">
      <span className="flex items-center gap-1">
        {label}
        <ResetButton value={checked} def={def} onReset={onChange} />
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={typeof label === 'string' ? label : undefined}
        onClick={() => onChange(!checked)}
        className={`relative h-5 w-9 flex-none rounded-full transition ${checked ? 'bg-amber-500' : 'bg-slate-700'}`}
      >
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${checked ? 'left-[18px]' : 'left-0.5'}`} />
      </button>
    </div>
  );
}

interface FieldLabelProps<T extends Primitive> {
  children: ReactNode;
  value?: T;
  def?: T;
  onReset?: (v: T) => void;
}

/** Etiqueta de campo; con `value`/`def`/`onReset` muestra el botón ↺. */
export function FieldLabel<T extends Primitive>({ children, value, def, onReset }: FieldLabelProps<T>) {
  return (
    <div className="mb-1 flex items-center gap-1 text-[11px] font-medium uppercase tracking-wider text-slate-500">
      <span>{children}</span>
      {onReset && value !== undefined && <ResetButton value={value} def={def} onReset={onReset} />}
    </div>
  );
}
