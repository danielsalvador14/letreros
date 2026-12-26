import { useMemo } from 'react';
import FitBox from './FitBox';
import { formatPrice } from '../lib/catalog';
import { faceSize, SAFE_MARGIN } from '../lib/dimensions';
import { logoMarkup } from '../lib/logo';
import type { Settings, Sign } from '../lib/types';

/** Tamaños de letra máximos (cm) y medidas de cada tipo; el texto largo se reduce solo. */
const STYLES = {
  mediano: { name: 1.9, description: 0.85, price: 5.6, unit: 1.5, extra: 1.5, extraUnit: 0.85, logo: 3, top: 4.9 },
  pequeno: { name: 1.25, description: 0.62, price: 4, unit: 1.05, extra: 1.05, extraUnit: 0.65, logo: 2.2, top: 4.6 },
};

const VEILS = {
  dark: 'linear-gradient(to bottom, rgba(0,0,0,.72) 0%, rgba(0,0,0,.5) 34%, rgba(0,0,0,.28) 50%, rgba(0,0,0,.62) 68%, rgba(0,0,0,.82) 100%)',
  light: 'linear-gradient(to bottom, rgba(255,255,255,.88) 0%, rgba(255,255,255,.7) 34%, rgba(255,255,255,.4) 50%, rgba(255,255,255,.8) 68%, rgba(255,255,255,.93) 100%)',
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

/** Una cara del letrero a tamaño real en cm. */
export default function SignFace({ sign, settings, photo }: SignFaceProps) {
  const { w, h } = faceSize(sign.size);
  const S = STYLES[sign.size];
  const ink = settings.veil === 'dark' ? '#ffffff' : '#111111';
  const logo = useMemo(() => (settings.showLogo ? logoMarkup(ink) : null), [settings.showLogo, ink]);
  const [main, ...extras] = sign.prices;
  const inner = h - SAFE_MARGIN * 2;

  return (
    <div className="relative overflow-hidden" style={{ width: cm(w), height: cm(h), background: settings.background, color: ink }}>
      {photo && <img src={photo} alt="" className="absolute max-w-none object-cover" style={BLEED} />}
      <div className="absolute" style={{ ...BLEED, background: VEILS[settings.veil] }} />
      <div className="absolute" style={{ inset: cm(SAFE_MARGIN) }}>
        <div className="flex items-start" style={{ height: cm(S.top), gap: '0.4cm' }}>
          <FitBox fitKey={`${sign.name}|${sign.description}|${sign.size}|${settings.showLogo}`} className="h-full min-w-0 flex-1">
            <div className="font-display font-bold uppercase" style={{ fontSize: fit(S.name), lineHeight: 1.12 }}>
              {sign.name}
            </div>
            {sign.description && (
              <div className="font-sans font-semibold" style={{ fontSize: fit(S.description), lineHeight: 1.25, marginTop: fit(0.2) }}>
                {sign.description}
              </div>
            )}
          </FitBox>
          {logo && <div className="flex-none" style={{ width: cm(S.logo), height: cm(S.logo) }} dangerouslySetInnerHTML={{ __html: logo }} />}
        </div>
        <FitBox fitKey={JSON.stringify([sign.prices, sign.size])} className="flex flex-col justify-end" style={{ height: cm(inner - S.top) }}>
          <div className="flex w-max items-end font-display font-bold" style={{ gap: fit(0.35) }}>
            <span style={{ fontSize: fit(S.price), lineHeight: 1.05 }}>
              <span style={{ fontSize: '0.55em', verticalAlign: '0.62em' }}>$</span>
              {formatPrice(main.value)}
            </span>
            {main.unit && <span style={{ fontSize: fit(S.unit), lineHeight: 1.2, paddingBottom: fit(S.price * 0.16) }}>{main.unit}</span>}
          </div>
          {extras.length > 0 && (
            <div className="flex w-max" style={{ gap: fit(0.8), marginTop: fit(0.1), borderTop: `0.05cm solid ${ink}`, paddingTop: fit(0.15) }}>
              {extras.map((p, i) => (
                <span key={i} className="flex items-baseline font-display font-semibold" style={{ gap: fit(0.2), fontSize: fit(S.extra), lineHeight: 1.2 }}>
                  ${formatPrice(p.value)}
                  <span style={{ fontSize: fit(S.extraUnit) }}>{p.unit}</span>
                </span>
              ))}
            </div>
          )}
        </FitBox>
      </div>
    </div>
  );
}
