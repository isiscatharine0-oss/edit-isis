import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, EASE, EASE_OUT, FONT, lerp, prog } from '../theme';
import { tr, W } from '../data';
import { DarkBg, Rise } from '../components/Motion';
import { IcoAtencao } from '../components/Icons';
import type { Cue } from '../components/SoundEffects';

const ID = 'sabados';
const NOMES = ['JORGE', 'VINICIUS', 'ISABELA', 'BRUNA'];
const tNomes = NOMES.map((n) => W(ID, n));
const tAtencao = tr(ID, 'atencao').s;
const tPausa = tr(ID, 'pausa').s;
const tQuinze = W(ID, 'quinze');
const tAlt = tr(ID, 'alternados').s;
const tAtend = tr(ID, 'atendimento').s;

export const sabadosCues: Cue[] = [
  ...tNomes.map((t) => ({ t, s: 'pop' as const, v: 0.45 })),
  { t: tAtencao, s: 'notificacao', v: 0.5 },
  { t: tPausa, s: 'whoosh-curto', v: 0.35 },
  { t: tQuinze, s: 'relogio', v: 0.5 },
  { t: tAlt, s: 'clique', v: 0.4 },
  { t: tAlt + 0.35, s: 'clique', v: 0.4 },
  { t: tAtend + 0.4, s: 'confirmacao', v: 0.4 },
];

/** Relógio com o arco de 15 minutos sendo preenchido (sem horários específicos). */
const Relogio: React.FC<{ t: number }> = ({ t }) => {
  const a = prog(t, tPausa - 0.2, tPausa + 0.4, EASE_OUT);
  const arco = prog(t, tQuinze, tQuinze + 1.2, EASE);
  const R = 170;
  const ang = arco * 90; // 15 min = 90°
  const rad = (d: number) => ((d - 90) * Math.PI) / 180;
  const x = 220 + R * Math.cos(rad(ang));
  const y = 220 + R * Math.sin(rad(ang));
  const ponteiro = t * 30;
  return (
    <svg width={440} height={440} viewBox="0 0 440 440" style={{ opacity: a, transform: `scale(${lerp(0.6, 1, a)})` }}>
      <circle cx={220} cy={220} r={205} fill={C.white} />
      <circle cx={220} cy={220} r={205} fill="none" stroke={C.red} strokeWidth={10} />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1={220} y1={34} x2={220} y2={i % 3 === 0 ? 62 : 52} stroke={C.graphite} strokeWidth={i % 3 === 0 ? 8 : 4} strokeLinecap="round" transform={`rotate(${i * 30} 220 220)`} />
      ))}
      {arco > 0 && <path d={`M 220 220 L 220 ${220 - R} A ${R} ${R} 0 0 1 ${x} ${y} Z`} fill={C.red} opacity={0.88} />}
      <line x1={220} y1={220} x2={220} y2={110} stroke={C.graphite} strokeWidth={10} strokeLinecap="round" transform={`rotate(${ponteiro / 12} 220 220)`} />
      <line x1={220} y1={220} x2={220} y2={70} stroke={C.graphite} strokeWidth={6} strokeLinecap="round" transform={`rotate(${ponteiro} 220 220)`} />
      <circle cx={220} cy={220} r={14} fill={C.graphite} />
    </svg>
  );
};

export const Sabados: React.FC<{ t: number }> = ({ t }) => {
  const at = prog(t, tAtencao - 0.1, tAtencao + 0.3, EASE_OUT);
  return (
    <AbsoluteFill>
      <DarkBg t={t} />
      {/* atenção */}
      <div style={{ position: 'absolute', left: 60, right: 60, top: 150, display: 'flex', alignItems: 'center', gap: 22, opacity: at, transform: `scale(${lerp(0.8, 1, at)})`, transformOrigin: 'left center' }}>
        <div style={{ width: 96, height: 96, borderRadius: 26, background: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${Math.sin(Math.max(0, t - tAtencao) * 10) * 8 * Math.exp(-Math.max(0, t - tAtencao) * 2)}deg)` }}>
          <IcoAtencao s={60} sw={2.2} />
        </div>
        <div style={{ fontFamily: FONT, color: C.white }}>
          <div style={{ fontSize: 34, fontWeight: 600, color: C.silver, letterSpacing: '0.08em' }}>ATENÇÃO A UM</div>
          <div style={{ fontSize: 60, fontWeight: 800 }}>DETALHE IMPORTANTE!</div>
        </div>
      </div>
      {/* nomes */}
      <div style={{ position: 'absolute', left: 60, right: 60, top: 340, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 18 }}>
        {NOMES.map((n, i) => {
          const a = prog(t, tNomes[i] - 0.05, tNomes[i] + 0.3, EASE_OUT);
          return (
            <div
              key={n}
              style={{
                fontFamily: FONT,
                fontWeight: 800,
                fontSize: 52,
                color: C.graphite,
                background: C.white,
                borderRadius: 22,
                padding: '14px 30px',
                opacity: a,
                transform: `translateY(${(1 - a) * 40}px) scale(${lerp(0.7, 1, a)})`,
                boxShadow: '0 14px 30px rgba(0,0,0,.3)',
              }}
            >
              {n}
            </div>
          );
        })}
      </div>
      {/* aos sábados + relógio */}
      <div style={{ position: 'absolute', left: 480, top: 640, width: 520, textAlign: 'center' }}>
        <Rise t={t} at={tPausa} text="AOS SÁBADOS" size={44} weight={700} color={C.silver} />
        <div style={{ marginTop: 20, display: 'flex', justifyContent: 'center' }}>
          <Relogio t={t} />
        </div>
        <div style={{ marginTop: 26 }}>
          <Rise t={t} at={tQuinze} text="15 MINUTOS" size={80} weight={800} color={C.white} />
          <Rise t={t} at={tQuinze + 0.2} text="DE PAUSA" size={54} weight={700} color={C.white} />
        </div>
      </div>
      {/* horários alternados */}
      <div
        style={{
          position: 'absolute',
          left: 380,
          width: 640,
          top: 1370,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 18,
          fontFamily: FONT,
          opacity: prog(t, tAlt - 0.1, tAlt + 0.3),
        }}
      >
        {[0, 1].map((k) => (
          <div key={k} style={{ display: 'flex', gap: 6 }}>
            {[0, 1].map((j) => (
              <div key={j} style={{ width: 16, height: 16, borderRadius: 8, background: (Math.floor((t - tAlt) * 2) + k + j) % 2 ? C.red : C.white }} />
            ))}
          </div>
        ))}
        <div style={{ background: C.red, color: C.white, fontWeight: 800, fontSize: 34, borderRadius: 999, padding: '12px 26px', whiteSpace: 'nowrap' }}>HORÁRIOS ALTERNADOS</div>
      </div>
    </AbsoluteFill>
  );
};
