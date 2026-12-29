import { fold } from './catalog';
import type { Pack, Sign, UnitLabels } from './types';

interface PackInfo {
  id: Pack;
  /** Nombre en el panel. */
  label: string;
  /** Formas de escribirla en el letrero; la primera es la inicial. */
  options: readonly [string, ...string[]];
  /** Otras formas de reconocerla en la hoja. */
  aliases: readonly string[];
}

/** Porciones cuyo texto se puede elegir. Las demás cantidades («caja», «pieza») salen como están en la hoja. */
export const PACK_INFO: readonly PackInfo[] = [
  { id: 'kg1', label: '1 kg', options: ['1 kg', '1 kilo', 'kilo', '1000 g'], aliases: ['kg', '1000 gr'] },
  { id: 'g250', label: '250 g', options: ['250 g', '250 gr', '1/4 kg', '¼ kg', '1/4', 'cuarto'], aliases: ['1/4 kilo'] },
  { id: 'g125', label: '125 g', options: ['125 g', '125 gr', '1/8 kg', 'medio cuarto'], aliases: ['1/8'] },
  { id: 'g100', label: '100 g', options: ['100 g', '100 gr', '100 gramos'], aliases: [] },
  { id: 'g50', label: '50 g', options: ['50 g', '50 gr', '50 gramos'], aliases: [] },
];

const compact = (s: string): string => fold(s).replace(/[\s.]/g, '');
const PACK_OF = new Map(PACK_INFO.flatMap(({ id, options, aliases }) => [...options, ...aliases].map((text) => [compact(text), id] as const)));

/** Cambia el texto de las cantidades por el elegido en los ajustes. */
export function labelUnits(sign: Sign, labels: UnitLabels): Sign {
  const relabel = <T extends { unit: string }>(price: T): T => {
    const pack = PACK_OF.get(compact(price.unit));
    return pack ? { ...price, unit: labels[pack] } : price;
  };
  const [main, ...extras] = sign.prices;
  return { ...sign, prices: [relabel(main), ...extras.map(relabel)] };
}
