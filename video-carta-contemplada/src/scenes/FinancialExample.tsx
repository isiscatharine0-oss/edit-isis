import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, EASE, EASE_OUT, FONT, lerp, prog } from '../theme';
import { W } from '../data';
import { Carro } from '../components/BrandAssets';
import { fmtBRL, LightBg, Rise, Tag } from '../components/Motion';
import { ticks, type Cue } from '../components/SoundEffects';

const tImag = W('exemplo', 'imagine');
const tCarro = W('exemplo', 'carro');
const tOit = W('exemplo', 'oitenta');
const tReais = W('exemplo', 'reais');
const tParte = W('exemplo', 'parte');
const tDin = W('exemplo', 'dinheiro');
const cEnd = tReais + 0.35;

export const exemploCues: Cue[] = [
  { t: tCarro - 0.5, s: 'whoosh-longo', v: 0.4 },
  ...ticks(tOit - 0.05, cEnd, 12, 0.2),
  { t: cEnd, s: 'impacto-suave', v: 0.45 },
  { t: tParte - 0.1, s: 'preenchimento', v: 0.45 },
];

export const FinancialExample: React.FC<{ t: number }> = ({ t }) => {
  const carIn = prog(t, tCarro - 0.55, tCarro + 0.25, EASE_OUT);
  const carX = lerp(1100, 90, carIn);
  const roda = (1 - carIn) * 900;
  const cp = prog(t, tOit - 0.05, cEnd, (x) => 1 - Math.pow(1 - x, 3));
  const v = Math.round((80000 * cp) / 100) * 100;
  const bar = prog(t, tParte - 0.1, tDin + 0.2, EASE);
  const barIn = prog(t, tParte - 0.35, tParte, EASE_OUT);
  const FILL = 0.42; // proporção ilustrativa, sem valor
  return (
    <AbsoluteFill>
      <LightBg t={t} />
      <div style={{ position: 'absolute', left: 80, top: 230 }}>
        <Rise t={t} at={tImag} text="IMAGINE" size={60} weight={800} color={C.red} align="left" ls={0.12} />
      </div>
      <div style={{ position: 'absolute', left: carX, top: 380 }}>
        <Carro w={900} cor={C.red} roda={roda} />
      </div>
      {/* valor do carro */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 790, textAlign: 'center', fontFamily: FONT }}>
        <Rise t={t} at={tCarro + 0.1} text="VALOR DO CARRO" size={54} weight={700} color={C.graphite} ls={0.08} />
        <div
          style={{
            fontWeight: 900,
            fontSize: 168,
            color: C.red,
            letterSpacing: '-0.03em',
            marginTop: 6,
            opacity: prog(t, tOit - 0.15, tOit + 0.05),
            transform: `scale(${1 + 0.06 * Math.sin(prog(t, cEnd, cEnd + 0.3) * Math.PI)})`,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {fmtBRL(v)}
        </div>
        <div style={{ opacity: prog(t, cEnd, cEnd + 0.3), marginTop: 6 }}>
          <Tag text="EXEMPLO ILUSTRATIVO" size={28} bg="rgba(33,34,32,.1)" />
        </div>
      </div>
      {/* barra de progresso: parte do dinheiro */}
      <div style={{ position: 'absolute', left: 90, width: 900, top: 1180, opacity: barIn, transform: `translateY(${(1 - barIn) * 40}px)` }}>
        <div style={{ height: 64, borderRadius: 32, background: C.off2, border: `3px solid ${C.silver}`, overflow: 'hidden', position: 'relative' }}>
          <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${FILL * bar * 100}%`, background: `linear-gradient(90deg, ${C.redDeep}, ${C.red})`, borderRadius: 32 }} />
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: `${FILL * 100}%`,
              backgroundImage: 'repeating-linear-gradient(-45deg, rgba(255,255,255,.12) 0 14px, transparent 14px 28px)',
              opacity: bar,
            }}
          />
        </div>
        <div style={{ marginTop: 28 }}>
          <Rise t={t} at={tParte} text="VOCÊ JÁ TEM UMA" size={56} weight={700} color={C.graphite} />
          <Rise t={t} at={tParte + 0.2} text="PARTE DO DINHEIRO." size={72} weight={900} color={C.graphite} highlight={['PARTE']} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
