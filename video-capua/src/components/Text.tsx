import React from 'react';
import { Audio, Sequence, staticFile } from 'remotion';
import { C, EASE_OUT, FONT, FPS, prog } from '../theme';

/** Palavras surgindo de baixo, uma a uma, com máscara. `accent` = índices de palavras em vermelho. */
export const Words: React.FC<{
  t: number;
  text: string;
  at: number;
  out?: number;
  size: number;
  weight?: number;
  color?: string;
  accent?: number[];
  accentColor?: string;
  stagger?: number;
  align?: 'left' | 'center';
  lineHeight?: number;
  maxWidth?: number;
  letterSpacing?: number;
}> = ({ t, text, at, out = 1e9, size, weight = 800, color = C.graphite, accent = [], accentColor = C.red, stagger = 0.06, align = 'center', lineHeight = 1.08, maxWidth = 980, letterSpacing = -1 }) => {
  const words = text.split(' ');
  const o = 1 - prog(t, out, out + 0.35);
  if (t < at - 0.01 || o <= 0) return null;
  return (
    <div
      style={{
        fontFamily: FONT,
        fontWeight: weight,
        fontSize: size,
        lineHeight,
        color,
        textAlign: align,
        maxWidth,
        letterSpacing,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: align === 'center' ? 'center' : 'flex-start',
        columnGap: size * 0.26,
        opacity: o,
        transform: `translateY(${(1 - o) * -20}px)`,
      }}
    >
      {words.map((w, i) => {
        const p = prog(t, at + i * stagger, at + i * stagger + 0.5, EASE_OUT);
        return (
          <span key={i} style={{ display: 'inline-block', overflow: 'hidden', paddingBottom: size * 0.08, marginBottom: -size * 0.08 }}>
            <span style={{ display: 'inline-block', transform: `translateY(${(1 - p) * 110}%)`, color: accent.includes(i) ? accentColor : undefined }}>{w}</span>
          </span>
        );
      })}
    </div>
  );
};

/** Título de etapa no topo: selo "PASSO 0X" + título. */
export const StepTitle: React.FC<{ t: number; n: string; title: string; at?: number; out?: number }> = ({ t, n, title, at = 0.15, out = 1e9 }) => {
  const p = prog(t, at, at + 0.45, EASE_OUT);
  const o = 1 - prog(t, out, out + 0.3);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 120, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, opacity: o }}>
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: 28,
          letterSpacing: 6,
          color: C.white,
          background: C.red,
          padding: '10px 26px',
          borderRadius: 40,
          transform: `scale(${0.6 + 0.4 * p})`,
          opacity: p,
        }}
      >
        PASSO {n}
      </div>
      <Words t={t} text={title} at={at + 0.12} size={66} />
    </div>
  );
};

/** Lettering da parte inferior, em cartão gráfite. */
export const Caption: React.FC<{ t: number; text: string; at: number; out?: number; accent?: number[]; sub?: string }> = ({ t, text, at, out = 1e9, accent, sub }) => {
  const p = prog(t, at, at + 0.4, EASE_OUT);
  const o = 1 - prog(t, out, out + 0.3);
  if (p <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1724, display: 'flex', justifyContent: 'center', opacity: o }}>
      <div
        style={{
          background: C.graphite,
          borderRadius: 34,
          padding: '22px 40px 24px',
          transform: `translateY(${(1 - p) * 40}px) scale(${0.94 + 0.06 * p})`,
          opacity: p,
          boxShadow: '0 20px 50px rgba(0,0,0,.25)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 6,
        }}
      >
        <Words t={t} text={text} at={at + 0.08} size={46} color={C.white} accent={accent} accentColor="#FF5A64" letterSpacing={-0.5} />
        {sub && (
          <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 26, color: 'rgba(255,255,255,.7)', opacity: prog(t, at + 0.4, at + 0.8) }}>{sub}</div>
        )}
      </div>
    </div>
  );
};

/** Pequeno selo informativo (ex.: dados fictícios). */
export const Chip: React.FC<{ t: number; text: string; at: number; out?: number; top: number; icon?: string }> = ({ t, text, at, out = 1e9, top, icon = 'ⓘ' }) => {
  const p = prog(t, at, at + 0.35, EASE_OUT);
  const o = 1 - prog(t, out, out + 0.3);
  if (p <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center', opacity: p * o }}>
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 600,
          fontSize: 26,
          color: C.graphite,
          background: C.white,
          border: `2px solid ${C.red}`,
          borderRadius: 30,
          padding: '10px 24px',
          transform: `translateY(${(1 - p) * 16}px)`,
          boxShadow: '0 10px 26px rgba(0,0,0,.12)',
        }}
      >
        <span style={{ color: C.red, marginRight: 10 }}>{icon}</span>
        {text}
      </div>
    </div>
  );
};

/** Efeito sonoro em t segundos (relativo à cena). */
export const Sfx: React.FC<{ at: number; name: 'toque' | 'tecla' | 'whoosh' | 'destaque' | 'impacto'; volume?: number }> = ({ at, name, volume = 0.5 }) => (
  <Sequence from={Math.max(0, Math.round(at * FPS))} durationInFrames={60} layout="none">
    <Audio src={staticFile(`audio/${name}.wav`)} volume={volume} />
  </Sequence>
);
