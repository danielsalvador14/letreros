import logoSource from '../assets/logo.svg?raw';
import { recolorSvg, sanitizeSvg } from './svg';

let clean: string | null = null;
const painted = new Map<string, string>();

/** Logo de la marca (`src/assets/logo.svg`) saneado y pintado de un solo color. */
export function logoMarkup(color: string): string {
  clean ??= sanitizeSvg(logoSource);
  let markup = painted.get(color);
  if (markup === undefined) painted.set(color, (markup = recolorSvg(clean, color)));
  return markup;
}
