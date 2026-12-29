import { useMemo } from 'react';
import FitBox from './FitBox';
import { formatPrice } from '../lib/catalog';
import { faceSize, PAPERS, SAFE_MARGIN } from '../lib/dimensions';
import { logoMarkup } from '../lib/logo';
import type { Settings, Sign } from '../lib/types';

/** Tamaños de letra máximos (cm) y medidas de cada tipo en carta; el texto largo se reduce solo. */
const STYLES = {
  mediano: { name: 1.9, description: 0.85, price: 3.6, unit: 1.2, extra: 1.3, extraUnit: 0.8, logo: 3, top: 2.5 },
  pequeno: { name: 1.25, description: 0.62, price: 3.2, unit: 0.9, extra: 0.9, extraUnit: 0.6, logo: 2.2, top: 2.5 },
};

const VEILS = {
  dark: 'linear-gradient(to bottom, rgba(0,0,0,.75) 0%, rgba(0,0,0,.65) 48%, rgba(0,0,0,.3) 64%, rgba(0,0,0,.5) 100%)',
  light: 'linear-gradient(to bottom, rgba(255,255,255,.9) 0%, rgba(255,255,255,.82) 48%, rgba(255,255,255,.45) 64%, rgba(255,255,255,.7) 100%)',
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
 * queda metida en el producto y solo lleva el logo.
 */
export default function SignFace({ sign, settings, photo }: SignFaceProps) {
  const { w, h } = faceSize(sign.size, settings);
  // Las letras crecen o se reducen con el alto de la cara
  const k = h / (PAPERS.carta.h / 2);
  const base = STYLES[sign.size];
  const S = {
    name: base.name * k,
    description: base.description * k,
    price: base.price * k,
    unit: base.unit * k,
    extra: base.extra * k,
    extraUnit: base.extraUnit * k,
    logo: base.logo * k,
    top: base.top * k,
  };
  const ink = settings.veil === 'dark' ? '#ffffff' : '#111111';
  const logo = useMemo(() => (settings.showLogo ? logoMarkup(ink) : null), [settings.showLogo, ink]);
  const [main, ...extras] = sign.prices;
  // En los medianos sobra ancho: los precios secundarios van a la derecha y el principal no se encoge.
  const beside = sign.size === 'mediano';
  const textHeight = h / 2 - SAFE_MARGIN;

  return (
    <div className="relative overflow-hidden" style={{ width: cm(w), height: cm(h), background: settings.background, color: ink }}>
      {photo && <img src={photo} alt="" className="absolute max-w-none object-cover" style={BLEED} />}
      <div className="absolute" style={{ ...BLEED, background: VEILS[settings.veil] }} />
      <div className="absolute" style={{ inset: cm(SAFE_MARGIN) }}>
        <FitBox fitKey={`${sign.name}|${sign.description}|${sign.size}|${w}|${h}`} style={{ height: cm(S.top) }}>
          <div className="font-display font-bold uppercase" style={{ fontSize: fit(S.name), lineHeight: 1.12 }}>
            {sign.name}
          </div>
          {sign.description && (
            <div className="font-sans font-semibold" style={{ fontSize: fit(S.description), lineHeight: 1.25, marginTop: fit(0.2) }}>
              {sign.description}
            </div>
          )}
        </FitBox>
        <FitBox fitKey={JSON.stringify([sign.prices, sign.size, w, h])} style={{ height: cm(textHeight - S.top) }}>
          <div className={beside ? 'flex w-max items-center' : ''} style={{ gap: fit(0.8) }}>
            <div className="flex w-max items-end font-display font-bold" style={{ gap: fit(0.35) }}>
              <span style={{ fontSize: fit(S.price), lineHeight: 1.05 }}>
                <span style={{ fontSize: '0.55em', verticalAlign: '0.62em' }}>$</span>
                {formatPrice(main.value)}
              </span>
              {main.unit && <span style={{ fontSize: fit(S.unit), lineHeight: 1.2, paddingBottom: fit(S.price * 0.16) }}>{main.unit}</span>}
            </div>
            {extras.length > 0 && (
              <div
                className={`flex w-max ${beside ? 'flex-col' : ''}`}
                style={
                  beside
                    ? { gap: fit(0.1), borderLeft: `0.05cm solid ${ink}`, paddingLeft: fit(0.6) }
                    : { gap: fit(0.8), marginTop: fit(0.1), borderTop: `0.05cm solid ${ink}`, paddingTop: fit(0.15) }
                }
              >
                {extras.map((p, i) => (
                  <span key={i} className="flex items-baseline font-display font-semibold" style={{ gap: fit(0.2), fontSize: fit(S.extra), lineHeight: 1.2 }}>
                    ${formatPrice(p.value)}
                    <span style={{ fontSize: fit(S.extraUnit) }}>{p.unit}</span>
                  </span>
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
