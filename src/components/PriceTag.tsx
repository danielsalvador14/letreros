import type { ReactNode } from 'react';
import { ShadedText } from './Shade';
import { splitPrice } from '../lib/catalog';
import { fontMetrics, fontStyle } from '../lib/fonts';
import type { FontId, Price, SignFonts } from '../lib/types';

const fit = (v: number): string => `calc(${v}cm * var(--fit, 1))`;

/** Alturas respecto a la de los números grandes. */
const CENTS = 0.42;
const SIGN = 0.72;

interface GlyphsProps {
  font: FontId;
  /** Alto en cm de los números de esa fuente. */
  height: number;
  /** El texto es el signo $, que sobresale de los números. */
  sign?: boolean;
  children: ReactNode;
}

/** Texto en una caja sin el espacio vacío que trae la fuente: mide justo lo que miden los números. */
function Glyphs({ font, height, sign, children }: GlyphsProps) {
  const m = fontMetrics(font);
  const up = sign ? m.signUp : m.digit;
  const down = sign ? m.signDown : 0;
  // El navegador centra el renglón en la caja; se corre para que la línea base quede en su lugar
  const shift = up - ((up + down - (m.ascent + m.descent)) / 2 + m.ascent);
  return (
    <ShadedText className="whitespace-nowrap" style={{ ...fontStyle(font), fontSize: fit(height / (up + down)), height: `${up + down}em`, lineHeight: `${up + down}em` }}>
      <span className="relative" style={{ top: `${shift}em` }}>
        {children}
      </span>
    </ShadedText>
  );
}

interface PriceTagProps {
  price: Price;
  fonts: SignFonts;
  /** Alto en cm de los números del precio y de la cantidad. */
  height: number;
  unitHeight: number;
}

/** Precio con el $ centrado, los centavos arriba y la cantidad debajo de ellos, sobre la línea base. */
export default function PriceTag({ price, fonts, height, unitHeight }: PriceTagProps) {
  const [whole, cents] = splitPrice(price.value);
  // Lugar para lo que baja del renglón: la «g» de la cantidad y la coma de los miles
  const below = Math.max(unitHeight * 0.3, whole.includes(',') ? height * 0.24 : 0);
  return (
    <div className="flex w-max items-stretch" style={{ gap: fit(height * 0.07), paddingBottom: fit(below) }}>
      <div className="flex items-center">
        <Glyphs font={fonts.price} height={height * SIGN} sign>
          $
        </Glyphs>
      </div>
      <Glyphs font={fonts.price} height={height}>
        {whole}
      </Glyphs>
      <div className="flex flex-col justify-between">
        <Glyphs font={fonts.price} height={height * CENTS}>
          {cents}
        </Glyphs>
        {price.unit && (
          <Glyphs font={fonts.unit} height={unitHeight}>
            {price.unit}
          </Glyphs>
        )}
      </div>
    </div>
  );
}
