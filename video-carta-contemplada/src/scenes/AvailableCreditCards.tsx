import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { C, EASE, EASE_OUT, FONT, lerp, prog } from '../theme';
import { W } from '../data';
import { Carro, Casa, Moto } from '../components/BrandAssets';
import { DarkBg, Rise } from '../components/Motion';
import type { Cue } from '../components/SoundEffects';

export const CARTAS_START = W('cartas', 'comparar') - 0.4;
const tComp = W('cartas', 'comparar');
const tEnc = W('cartas', 'encontrar');
const tOrc = W('cartas', 'orçamento');
const tPlan = W('cartas', 'planos');

// cartões reais da home do site (capturas de 07/12/2026)
const CARDS = [0, 1, 2, 3, 4, 5];
const CW = 600;
const CH = (CW * 685) / 1062;
const GAP = 40;
const SEL = 2; // cartão que se destaca

export const cartasCues: Cue[] = [
  { t: CARTAS_START + 0.3, s: 'whoosh-longo', v: 0.4 },
  { t: tEnc + 0.1, s: 'pop', v: 0.45 },
  { t: tOrc - 0.6, s: 'whoosh-curto', v: 0.3 },
  ...[0, 1, 2].map((i) => ({ t: tOrc - 0.5 + i * 0.22, s: 'clique' as const, v: 0.4 })),
];

const UNIVERSOS = [
  { nome: 'MOTOCICLETAS', el: <Moto w={138} /> },
  { nome: 'AUTOMÓVEIS', el: <Carro w={240} cor={C.red} /> },
  { nome: 'IMÓVEIS', el: <Casa w={190} /> },
];

export const AvailableCreditCards: React.FC<{ t: number }> = ({ t }) => {
  // carrossel: desliza continuamente e desacelera para centralizar o cartão selecionado
  const travel = (CW + GAP) * SEL;
  const p = prog(t, CARTAS_START, tEnc + 0.2, EASE);
  const offset = lerp(-900, travel, p) + Math.max(0, t - (tEnc + 0.2)) * 18;
  const sel = prog(t, tEnc + 0.1, tEnc + 0.5, EASE_OUT);
  const uni = prog(t, tOrc - 0.6, tOrc, EASE_OUT);
  return (
    <AbsoluteFill>
      <DarkBg t={t} />
      <div style={{ position: 'absolute', left: 50, right: 50, top: 170 }}>
        <Rise t={t} at={tComp - 0.25} text="COMPARE AS OPÇÕES" size={92} out={tOrc - 0.8} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0 }}>
          <Rise t={t} at={tOrc - 0.6} text="NO SEU ORÇAMENTO" size={84} highlight={['ORÇAMENTO']} hiColor={C.red} />
          <Rise t={t} at={tPlan - 0.15} text="E NOS SEUS PLANOS" size={62} weight={800} color={C.silver} />
        </div>
      </div>
      {/* carrossel */}
      <div style={{ position: 'absolute', left: 0, top: 520 - uni * 60, width: 1080, height: CH + 60 }}>
        {CARDS.map((c, i) => {
          const x = 540 - CW / 2 + i * (CW + GAP) - offset;
          const isSel = i === SEL;
          const s = isSel ? lerp(1, 1.08, sel) : lerp(1, 0.9, sel);
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: x,
                top: 30,
                width: CW,
                height: CH,
                transform: `scale(${s})`,
                opacity: isSel ? 1 : lerp(1, 0.45, sel),
                borderRadius: 26,
                boxShadow: isSel && sel > 0 ? `0 0 0 ${6 * sel}px ${C.red}, 0 30px 70px rgba(0,0,0,.5)` : '0 20px 50px rgba(0,0,0,.4)',
                overflow: 'hidden',
              }}
            >
              <Img src={staticFile(`assets/website/home-carta-${c}.png`)} style={{ width: CW, height: CH }} />
            </div>
          );
        })}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 520 - uni * 60 + CH + 80, textAlign: 'center', fontFamily: FONT, fontSize: 26, fontWeight: 600, color: C.silver, opacity: prog(t, CARTAS_START + 0.4, CARTAS_START + 0.8) }}>
        Cartas reais do site da Cápua · 07/12/2026 · sujeitas à disponibilidade
      </div>
      {/* universos */}
      <div style={{ position: 'absolute', left: 60, width: 900, top: 1040, display: 'flex', justifyContent: 'space-between' }}>
        {UNIVERSOS.map((u, i) => {
          const a = prog(t, tOrc - 0.5 + i * 0.22, tOrc - 0.15 + i * 0.22, EASE_OUT);
          return (
            <div
              key={i}
              style={{
                width: 280,
                height: 270,
                borderRadius: 28,
                background: 'rgba(255,255,255,.06)',
                border: '2px solid rgba(255,255,255,.14)',
                opacity: a,
                transform: `translateY(${(1 - a) * 50}px)`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'flex-end',
                paddingBottom: 26,
                boxSizing: 'border-box',
                gap: 14,
              }}
            >
              <div style={{ height: 170, display: 'flex', alignItems: 'flex-end' }}>{u.el}</div>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 30, color: C.white, letterSpacing: '0.04em' }}>{u.nome}</div>
            </div>
          );
        })}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 70,
          right: 70,
          top: 1340,
          textAlign: 'center',
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: 34,
          lineHeight: 1.3,
          color: C.white,
          opacity: prog(t, tOrc + 0.2, tOrc + 0.6),
        }}
      >
        A aquisição depende da categoria
        <br />e das regras de cada carta.
      </div>
    </AbsoluteFill>
  );
};
