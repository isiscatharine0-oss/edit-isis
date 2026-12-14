import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, EASE_OUT, FONT, lerp, prog } from '../theme';
import { W, FIM_NARRACAO } from '../data';
import { IcoDirect, IcoGlobo, IcoWhats, LogoPlate, Mascote } from '../components/BrandAssets';
import { Phone } from '../components/Phone';
import { BrowserBar, Shot, URL } from '../components/Site';
import { RedBg, Rise } from '../components/Motion';
import type { Cue } from '../components/SoundEffects';

const tQuer = W('cta', 'quer');
const tOport = W('cta', 'oportunidades');
const tAcesse = W('cta', 'acesse');
const tDirect = W('cta', 'direct');
const tWhats = W('cta', 'whatsapp');
const tFale = W('cta', 'fale');
const tLogo = FIM_NARRACAO - 0.2;
const tSwap = FIM_NARRACAO - 0.45; // celular sai, mascote entra para a tela final

const CTAS = [
  { a: 'ACESSE O SITE', b: 'LINK NA BIO', ico: IcoGlobo, at: tAcesse - 0.1 },
  { a: 'MANDE UMA MENSAGEM', b: 'NO DIRECT', ico: IcoDirect, at: Math.min(tFale + 0.2, tDirect - 0.3) },
  { a: 'FALE COM NOSSA EQUIPE', b: 'PELO WHATSAPP', ico: IcoWhats, at: tWhats - 0.25 },
];

export const ctaCues: Cue[] = [
  { t: tQuer - 0.3, s: 'whoosh-longo', v: 0.4 },
  { t: tQuer, s: 'impacto-suave', v: 0.45 },
  ...CTAS.map((c) => ({ t: c.at, s: 'pop' as const, v: 0.45 })),
  { t: tLogo, s: 'assinatura', v: 0.6 },
  { t: tSwap, s: 'whoosh-curto', v: 0.35 },
];

export const CallToAction: React.FC<{ t: number }> = ({ t }) => {
  const ph = prog(t, tQuer - 0.2, tQuer + 0.5, EASE_OUT) - prog(t, tSwap - 0.1, tSwap + 0.3);
  const S = 0.48;
  return (
    <AbsoluteFill>
      <RedBg t={t} tone={1} />
      <div style={{ position: 'absolute', left: 50, right: 50, top: 190 }}>
        <Rise t={t} at={tQuer - 0.05} text="QUAL SERÁ A SUA" size={86} weight={800} />
        <Rise t={t} at={tQuer + 0.25} text="PRÓXIMA CONQUISTA?" size={104} />
        <div style={{ height: 26 }} />
        <Rise t={t} at={tOport - 0.2} text="CONFIRA AS CARTAS CONTEMPLADAS DISPONÍVEIS." size={46} weight={700} stagger={0.04} />
      </div>
      {/* celular com o site */}
      <div
        style={{
          position: 'absolute',
          left: 70,
          top: 615,
          transformOrigin: '0 0',
          transform: `translateX(${(1 - ph) * -500}px) rotate(${lerp(-12, -4, ph)}deg) scale(${S})`,
          opacity: ph,
        }}
      >
        <Phone>
          <Shot src="home-topo.png" />
          <BrowserBar url={URL} />
        </Phone>
      </div>
      {/* mascote oficial apresentando os canais na tela final */}
      <Mascote t={t} at={tSwap} w={370} style={{ left: 20, top: 650 }} />
      {/* CTAs */}
      {CTAS.map((c, i) => {
        const a = prog(t, c.at, c.at + 0.4, EASE_OUT);
        const Ico = c.ico;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 405,
              top: 690 + i * 175,
              width: 565,
              height: 150,
              borderRadius: 28,
              background: C.white,
              boxShadow: '0 20px 50px rgba(0,0,0,.25)',
              display: 'flex',
              alignItems: 'center',
              gap: 22,
              padding: '0 26px',
              boxSizing: 'border-box',
              opacity: a,
              transform: `translateX(${(1 - a) * 120}px) scale(${lerp(0.85, 1, a)})`,
              fontFamily: FONT,
            }}
          >
            <div style={{ width: 92, height: 92, borderRadius: 46, background: C.red, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Ico s={52} sw={2} />
            </div>
            <div>
              <div style={{ fontSize: 27, fontWeight: 700, color: '#555', whiteSpace: 'nowrap' }}>{c.a}</div>
              <div style={{ fontSize: 39, fontWeight: 900, color: C.graphite, whiteSpace: 'nowrap', letterSpacing: '-0.01em' }}>{c.b}</div>
            </div>
          </div>
        );
      })}
      {/* assinatura */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 1235,
          display: 'flex',
          justifyContent: 'center',
          opacity: prog(t, tLogo, tLogo + 0.4),
          transform: `scale(${lerp(0.85, 1, prog(t, tLogo, tLogo + 0.5, EASE_OUT))})`,
        }}
      >
        <LogoPlate w={360} />
      </div>
    </AbsoluteFill>
  );
};
