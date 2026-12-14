import React from 'react';
import { AbsoluteFill, Audio, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { C, EASE, EASE_OUT, FONT, lerp, prog, track } from './theme';
import { Rise } from './components/Motion';
import { Cue, SoundEffects } from './components/SoundEffects';
import FALA from '../data/fala-c01.json';

export const FPS = 30;
/** a fala começa 0,6 s depois do início do plano A (Capi já está acenando) */
export const OFF = 0.6;
const PAL = FALA.palavras as { w: string; s: number; e: number }[];
const W = (w: string, n = 0) => {
  const lim = (x: string) => x.toLowerCase().replace(/[^a-z0-9áéíóúâêôãõç]/g, '');
  const l = PAL.filter((p) => lim(p.w) === lim(w));
  return (l[n] ?? l[0]).s + OFF;
};
const ESC = 1080 / 941;

const tCorte = 6.95 + OFF;
export const DUR_C01 = 13.7 + OFF;

/** câmera virtual: escala e ponto de foco (px na tela 1080×1920) */
const Camera: React.FC<{ s: number; fx: number; fy: number; children: React.ReactNode }> = ({ s, fx, fy, children }) => {
  // mantém a janela sempre dentro da imagem
  const cx = Math.min(Math.max(fx, 540 / s), 1080 - 540 / s);
  const cy = Math.min(Math.max(fy, 960 / s), 1920 - 960 / s);
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${540 - s * cx}px, ${960 - s * cy}px) scale(${s})`, transformOrigin: '0 0' }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

/** quadradinhos do calendário (imagem 01), em px da imagem original */
const QUAD = [
  [380, 442],
  [447, 510],
  [515, 578],
  [585, 648],
  [655, 722],
  [728, 797],
  [802, 870],
];

const Calendario: React.FC<{ t: number; at: number; pulso: number }> = ({ t, at, pulso }) => (
  <>
    {QUAD.map(([x0, x1], i) => {
      const a = prog(t, at + i * 0.16, at + i * 0.16 + 0.25, EASE_OUT);
      const p = Math.max(0, Math.sin(Math.min(1, Math.max(0, (t - pulso - i * 0.05) / 0.5)) * Math.PI));
      const verde = i >= 5;
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: x0 * ESC,
            top: 627 * (1920 / 1672),
            width: (x1 - x0) * ESC,
            height: 74 * (1920 / 1672),
            borderRadius: 12,
            background: verde ? 'rgba(170,255,120,.55)' : 'rgba(255,120,120,.45)',
            boxShadow: `0 0 ${18 + 26 * p}px ${6 + 8 * p}px ${verde ? 'rgba(120,255,90,.55)' : 'rgba(255,60,60,.55)'}`,
            mixBlendMode: 'screen',
            opacity: a * (0.55 + 0.45 * p) * (1 - 0.3 * Math.max(0, Math.min(1, (t - at - 2) / 1))) + 0.25 * p,
          }}
        />
      );
    })}
  </>
);

export const Cena01: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;

  // plano A: aberto → médio → close em "novidade muito importante"
  const sA = track(t, [
    [0, 1.0],
    [W('tudo') - 0.2, 1.08],
    [W('novidade') - 0.3, 1.08],
    [W('novidade') + 0.4, 1.32],
    [tCorte, 1.36],
  ]);
  const fyA = track(t, [
    [0, 1000],
    [W('novidade') - 0.3, 900],
    [W('novidade') + 0.4, 760],
  ]);
  // plano B: começa perto do Capi, abre para mostrar o calendário
  const tDez = W('dezesseis');
  const sB = track(t, [
    [tCorte, 1.4],
    [tDez - 0.4, 1.3],
    [tDez + 0.6, 1.0],
    [W('nova') - 0.2, 1.0],
    [DUR_C01, 1.06],
  ]);
  const fxB = track(t, [
    [tCorte, 300],
    [tDez - 0.4, 320],
    [tDez + 0.6, 540],
  ]);
  const fyB = track(t, [
    [tCorte, 820],
    [tDez - 0.4, 820],
    [tDez + 0.6, 960],
  ]);
  const flash = 1 - Math.min(1, Math.abs(t - tCorte) / 0.12);

  const cues: Cue[] = [
    { t: 0.2, s: 'whoosh-longo', v: 0.35 },
    { t: W('fala'), s: 'comemoracao', v: 0.35 },
    { t: W('novidade'), s: 'riser', v: 0.25 },
    { t: tCorte - 0.15, s: 'whoosh-curto', v: 0.4 },
    { t: tDez, s: 'pop', v: 0.45 },
    ...QUAD.map((_, i) => ({ t: tDez + 0.3 + i * 0.16, s: 'clique' as const, v: 0.28 })),
    { t: W('nova') - 0.1, s: 'impacto-suave', v: 0.5 },
  ];

  return (
    <AbsoluteFill style={{ background: C.graphite }}>
      <Sequence durationInFrames={Math.round(tCorte * FPS)}>
        <Camera s={sA} fx={540} fy={fyA}>
          <OffthreadVideo src={staticFile('planos/c01-a.mp4')} muted />
        </Camera>
      </Sequence>
      <Sequence from={Math.round(tCorte * FPS)}>
        <Camera s={sB} fx={fxB} fy={fyB}>
          <OffthreadVideo src={staticFile('planos/c01-b.mp4')} muted />
          <Calendario t={t} at={tDez + 0.3} pulso={W('nova')} />
        </Camera>
      </Sequence>
      <AbsoluteFill style={{ background: C.white, opacity: flash * 0.5 }} />

      {/* letterings (editáveis, fora da imagem) */}
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(33,34,32,.78) 0%, rgba(33,34,32,.35) 22%, rgba(33,34,32,0) 34%)', opacity: prog(t, tDez - 0.3, tDez + 0.3) }} />
      <div style={{ position: 'absolute', left: 60, right: 60, top: 150, textAlign: 'center' }}>
        <div style={{ filter: 'drop-shadow(0 6px 18px rgba(0,0,0,.45))' }}>
          <Rise t={t} at={W('nova') - 0.1} text="NOVA JORNADA" size={104} weight={800} color={C.white} out={DUR_C01 + 5} />
          <Rise t={t} at={W('jornada') - 0.05} text="DE TRABALHO" size={72} weight={700} color={C.white} />
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 405,
          display: 'flex',
          justifyContent: 'center',
          opacity: prog(t, tDez - 0.1, tDez + 0.3, EASE_OUT),
          transform: `translateY(${(1 - prog(t, tDez - 0.1, tDez + 0.3, EASE_OUT)) * 40}px)`,
        }}
      >
        <div style={{ background: C.red, color: C.white, fontFamily: FONT, fontWeight: 700, fontSize: 46, borderRadius: 999, padding: '14px 36px', boxShadow: '0 14px 30px rgba(0,0,0,.35)' }}>
          A partir de 16/12/2026
        </div>
      </div>

      {/* áudio */}
      <Sequence from={Math.round(OFF * FPS)}>
        <Audio src={staticFile('audio/c01.wav')} />
      </Sequence>
      <Audio
        src={staticFile('audio/trilha.wav')}
        volume={(fr) => interpolate(fr / FPS, [0, 0.5, 1.0, DUR_C01 - 1, DUR_C01], [0.4, 0.4, 0.13, 0.13, 0], { extrapolateRight: 'clamp' })}
      />
      <SoundEffects cues={cues} />
    </AbsoluteFill>
  );
};

export { lerp, EASE };
