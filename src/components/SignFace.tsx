import { useMemo } from 'react';
import FitBox from './FitBox';
import PriceTag from './PriceTag';
import { faceSize, isTurned, PAPERS, SAFE_MARGIN } from '../lib/dimensions';
import { fontStyle } from '../lib/fonts';
import { logoMarkup } from '../lib/logo';
import type { Settings, Sign } from '../lib/types';

/** Medidas máximas (cm) de cada tipo en carta: tamaño de letra de los textos y alto de los números de precios y cantidades. El texto largo se reduce solo. */
const STYLES = {
  grande: {
    vertical: { name: 4.2, description: 1.6, price: 6, unit: 2, extra: 2.8, extraUnit: 1.05, logo: 4.6, top: 11, gap: 0.4 },
    horizontal: { name: 3.8, description: 1.6, price: 6.2, unit: 2, extra: 3, extraUnit: 1.1, logo: 3.6, top: 6.4, gap: 0.4 },
  },
  mediano: { name: 1.9, description: 0.85, price: 2.9, unit: 0.95, extra: 1.5, extraUnit: 0.55, logo: 3, top: 2.5, gap: 0.4 },
  pequeno: { name: 1.25, description: 0.62, price: 2.1, unit: 0.7, extra: 0.85, extraUnit: 0.34, logo: 2.2, top: 2.5, gap: 0.2 },
};

const VEILS = {
  dark: 'linear-gradient(to bottom, rgba(0,0,0,.75) 0%, rgba(0,0,0,.65) 48%, rgba(0,0,0,.3) 64%, rgba(0,0,0,.5) 100%)',
  light: 'linear-gradient(to bottom, rgba(255,255,255,.9) 0%, rgba(255,255,255,.82) 48%, rgba(255,255,255,.45) 64%, rgba(255,255,255,.7) 100%)',
};

/** El texto del grande ocupa casi toda la cara: su velo se aclara más abajo. */
const LARGE_VEILS = {
  dark: 'linear-gradient(to bottom, rgba(0,0,0,.75) 0%, rgba(0,0,0,.65) 75%, rgba(0,0,0,.45) 100%)',
  light: 'linear-gradient(to bottom, rgba(255,255,255,.9) 0%, rgba(255,255,255,.82) 75%, rgba(255,255,255,.65) 100%)',
};

/** Un píxel de más por lado: sin él, el redondeo deja ver el fondo en las orillas. */
const BLEED = { left: -1, top: -1, width: 'calc(100% + 2px)', height: 'calc(100% + 2px)' };

const cm = (v: number): string => `${v}cm`;
const fit = (v: number): string => `calc(${v}cm * var(--fit, 1))`;

interface SignFaceProps {
  sign: Sign;
  settings: Settings;
  /** Foto como data URL; null deja el fondo de color. */
  photo: string | null;
}

/**
 * Una cara del letrero a tamaño real en cm. Todo el texto va en la mitad superior: la inferior
 * queda metida en el producto y solo lleva el logo. El grande se ve completo y usa toda la altura.
 */
export default function SignFace({ sign, settings, photo }: SignFaceProps) {
  const { w, h } = faceSize(sign.size, settings);
  const large = sign.size === 'grande';
  const landscape = isTurned(sign.size, settings);
  // Las letras crecen o se reducen con el alto de la cara
  const k = h / (landscape ? PAPERS.carta.w : large ? PAPERS.carta.h : PAPERS.carta.h / 2);
  const base = sign.size === 'grande' ? STYLES.grande[settings.orientation] : STYLES[sign.size];
  const S = {
    name: base.name * k,
    description: base.description * k,
    price: base.price * k,
    unit: base.unit * k,
    extra: base.extra * k,
    extraUnit: base.extraUnit * k,
    logo: base.logo * k,
    top: base.top * k,
    gap: base.gap * k,
  };
  const ink = settings.veil === 'dark' ? '#ffffff' : '#111111';
  const logo = useMemo(() => (settings.showLogo ? logoMarkup(ink) : null), [settings.showLogo, ink]);
  const { fonts } = settings;
  const [main, ...extras] = sign.prices;
  // En los medianos y los horizontales sobra ancho: los precios secundarios van a la derecha y el principal no se encoge.
  const beside = sign.size === 'mediano' || landscape;
  const textHeight = large ? h - 2 * SAFE_MARGIN - (logo ? S.logo + 0.4 : 0) : h / 2 - SAFE_MARGIN;

  return (
    <div className="relative overflow-hidden" style={{ width: cm(w), height: cm(h), background: settings.background, color: ink }}>
      {photo && <img src={photo} alt="" className="absolute max-w-none object-cover" style={BLEED} />}
      <div className="absolute" style={{ ...BLEED, background: (large ? LARGE_VEILS : VEILS)[settings.veil] }} />
      <div className="absolute" style={{ inset: cm(SAFE_MARGIN) }}>
        <FitBox fitKey={`${sign.name}|${sign.description}|${sign.size}|${w}|${h}|${S.top}|${fonts.title}|${fonts.subtitle}`} style={{ height: cm(S.top) }}>
          <div className="uppercase" style={{ ...fontStyle(fonts.title), fontSize: fit(S.name), lineHeight: 1.12 }}>
            {sign.name}
          </div>
          {sign.description && (
            <div style={{ ...fontStyle(fonts.subtitle, 'semibold'), fontSize: fit(S.description), lineHeight: 1.25, marginTop: fit(0.2) }}>
              {sign.description}
            </div>
          )}
        </FitBox>
        <FitBox fitKey={JSON.stringify([sign.prices, sign.size, w, h, textHeight, fonts.price, fonts.unit])} className={large ? 'flex flex-col justify-center' : undefined} style={{ height: cm(textHeight - S.top) }}>
          <div className={beside ? 'flex w-max items-center' : ''} style={{ gap: fit(0.8), paddingTop: fit(S.gap) }}>
            <PriceTag price={main} fonts={fonts} height={S.price} unitHeight={S.unit} />
            {extras.length > 0 && (
              <div
                className={`flex w-max ${beside ? 'flex-col' : ''}`}
                style={
                  beside
                    ? { gap: fit(0.3), borderLeft: `0.05cm solid ${ink}`, paddingLeft: fit(0.6) }
                    : { gap: fit(0.8), marginTop: fit(0.12), borderTop: `0.05cm solid ${ink}`, paddingTop: fit(0.25) }
                }
              >
                {extras.map((p, i) => (
                  <PriceTag key={i} price={p} fonts={fonts} height={S.extra} unitHeight={S.extraUnit} />
                ))}
              </div>
            )}
          </div>
        </FitBox>
        {logo && (
          <div
            className="absolute bottom-0 left-1/2 -translate-x-1/2"
            style={{ width: cm(S.logo), height: cm(S.logo) }}
            dangerouslySetInnerHTML={{ __html: logo }}
          />
        )}
      </div>
    </div>
  );
}
