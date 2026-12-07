import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, EASE, EASE_OUT, FONT, lerp, prog } from '../theme';
import { W } from '../data';
import { DarkBg, Rise } from '../components/Motion';
import { IcoCheck } from '../components/BrandAssets';
import type { Cue } from '../components/SoundEffects';

const tResp = W('intro', 'resposta');
const tAlt = W('intro', 'alternativa');
const tOuviu = W('intro', 'ouviu');
const tMas = W('intro', 'mas');
const tFunc = W('intro', 'funciona');
const tCarta = W('intro', 'carta');
const tCont = W('intro', 'contemplada');

const PERGUNTAS = [
  { txt: 'COMO FUNCIONA?', at: tMas + 0.05, x: 90, y: 560, r: -4 },
  { txt: 'QUANTO PRECISO PAGAR?', at: tMas + 0.55, x: 180, y: 820, r: 3 },
  { txt: 'O QUE POSSO COMPRAR?', at: tFunc - 0.25, x: 120, y: 1080, r: -2 },
];

export const introCues: Cue[] = [
  { t: tResp - 0.1, s: 'whoosh-curto', v: 0.35 },
  { t: tAlt, s: 'pop', v: 0.35 },
  ...PERGUNTAS.map((p) => ({ t: p.at, s: 'clique' as const, v: 0.55 })),
  { t: tCarta - 1.55, s: 'riser', v: 0.4 },
  { t: tCarta, s: 'bass-hit', v: 0.75 },
  { t: tCont + 0.2, s: 'documento', v: 0.4 },
  { t: tCont + 0.6, s: 'clique', v: 0.5 },
];

export const ContemplatedCreditIntro: React.FC<{ t: number }> = ({ t }) => {
  const sai1 = tMas - 0.25;
  const junta = prog(t, tCarta - 0.35, tCarta, EASE); // perguntas convergem
  const doc = prog(t, tCont + 0.2, tCont + 0.7, EASE_OUT);
  const shake = t > tCarta && t < tCarta + 0.25 ? Math.sin((t - tCarta) * 90) * 10 * (1 - (t - tCarta) / 0.25) : 0;
  return (
    <AbsoluteFill>
      <DarkBg t={t} />
      {/* Parte 1: a resposta / alternativa */}
      <div style={{ position: 'absolute', left: 60, right: 60, top: 560 }}>
        <Rise t={t} at={tResp - 0.05} text="A RESPOSTA" size={70} weight={700} color={C.silver} out={sai1} />
        <div style={{ height: 20 }} />
        <Rise t={t} at={tAlt} text="PODE ESTAR EM UMA" size={64} weight={700} out={sai1} />
        <Rise t={t} at={tAlt + 0.12} text="ALTERNATIVA" size={118} out={sai1} />
        <div style={{ height: 40 }} />
        <Rise t={t} at={tOuviu - 0.1} text="QUE VOCÊ JÁ OUVIU FALAR" size={52} weight={600} color={C.silver} out={sai1} />
      </div>
      {/* Parte 2: perguntas pequenas que se reorganizam */}
      {PERGUNTAS.map((p, i) => {
        const a = prog(t, p.at, p.at + 0.35, EASE_OUT);
        if (a <= 0 || junta >= 1) return null;
        const x = lerp(p.x, 540 - 200, junta);
        const y = lerp(p.y, 860, junta);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y + (1 - a) * 40,
              transform: `rotate(${p.r * (1 - junta)}deg) scale(${lerp(1, 0.3, junta)})`,
              opacity: a * (1 - junta),
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 52,
              color: C.graphite,
              background: C.white,
              borderRadius: 18,
              padding: '18px 30px',
              boxShadow: '0 16px 40px rgba(0,0,0,.35)',
              whiteSpace: 'nowrap',
            }}
          >
            {p.txt}
          </div>
        );
      })}
      {/* Parte 3: CARTA CONTEMPLADA */}
      <div style={{ position: 'absolute', left: 30, right: 30, top: 420, transform: `translateX(${shake}px)` }}>
        <Rise t={t} at={tCarta - 0.05} text="CARTA" size={190} stagger={0} ls={-0.03} />
        <Rise t={t} at={tCont - 0.05} text="CONTEMPLADA" size={108} stagger={0} color={C.red} ls={-0.03} />
        <div style={{ height: 8, width: lerp(0, 760, prog(t, tCont + 0.1, tCont + 0.6, EASE_OUT)), background: C.red, margin: '20px auto 0', borderRadius: 4 }} />
      </div>
      {/* Documento gráfico de crédito */}
      {doc > 0 && (
        <div
          style={{
            position: 'absolute',
            left: 170,
            top: 900 + (1 - doc) * 120,
            width: 740,
            height: 420,
            borderRadius: 34,
            background: `linear-gradient(135deg, ${C.white} 0%, ${C.off2} 100%)`,
            boxShadow: '0 40px 80px rgba(0,0,0,.45)',
            opacity: doc,
            transform: `rotate(${lerp(-8, -3, doc)}deg)`,
            overflow: 'hidden',
            fontFamily: FONT,
          }}
        >
          <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 18, background: C.red }} />
          <div style={{ position: 'absolute', left: 60, top: 50, fontSize: 30, fontWeight: 700, letterSpacing: '0.18em', color: '#6b6d6a' }}>CARTA DE CRÉDITO</div>
          <div style={{ position: 'absolute', left: 60, top: 100, fontSize: 64, fontWeight: 900, color: C.graphite }}>CONSÓRCIO</div>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ position: 'absolute', left: 60, top: 210 + i * 40, height: 14, width: [460, 380, 300][i] * prog(t, tCont + 0.35 + i * 0.08, tCont + 0.65 + i * 0.08, EASE_OUT), borderRadius: 7, background: C.silver }} />
          ))}
          {/* selo de contemplação */}
          <div
            style={{
              position: 'absolute',
              right: 40,
              bottom: 40,
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '14px 26px',
              border: `5px solid ${C.red}`,
              borderRadius: 16,
              color: C.red,
              fontSize: 36,
              fontWeight: 900,
              transform: `rotate(-6deg) scale(${lerp(1.8, 1, prog(t, tCont + 0.6, tCont + 0.85, EASE_OUT))})`,
              opacity: prog(t, tCont + 0.6, tCont + 0.72),
            }}
          >
            <IcoCheck s={40} cor={C.red} sw={3.4} /> CONTEMPLADA
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
