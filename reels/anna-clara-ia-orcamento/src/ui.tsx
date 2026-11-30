import React from 'react';
import {Easing, interpolate} from 'remotion';

// ───────── Identidade visual — Anna Clara Silva
export const C = {
  yellow: '#F2B705',
  graphite: '#141414',
  white: '#FFFFFF',
  offwhite: '#F6F3EC',
  // tons derivados apenas por opacidade das cores da marca (sem cores novas)
  graphiteSoft: 'rgba(20,20,20,0.55)',
  whiteSoft: 'rgba(255,255,255,0.62)',
  line: 'rgba(255,255,255,0.14)',
};
export const FONT = 'Archivo, sans-serif';
export const FPS = 30;
export const W = 1080;
export const H = 1920;

// Zonas de segurança do Instagram (Reels): topo ~200 px, base ~380 px, coluna direita ~130 px
export const SAFE = {top: 200, bottom: 380, side: 70, right: 130};

const ease = Easing.bezier(0.22, 1, 0.36, 1);
/** progresso 0→1 com easing, começando em `at` (segundos absolutos) */
export const p = (now: number, at: number, dur = 0.45) =>
  interpolate(now, [at, at + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** entrada com subida + fade */
export const up = (k: number, dist = 36): React.CSSProperties => ({
  opacity: k,
  transform: `translateY(${(1 - k) * dist}px)`,
});
/** entrada com leve escala ("pop") */
export const pop = (k: number): React.CSSProperties => ({
  opacity: Math.min(1, k * 1.6),
  transform: `scale(${0.86 + 0.14 * k + Math.sin(k * Math.PI) * 0.05})`,
});

export const Tag: React.FC<{children: React.ReactNode; dark?: boolean; style?: React.CSSProperties}> = ({children, dark, style}) => (
  <div
    style={{
      display: 'inline-flex', alignItems: 'center', gap: 10,
      background: dark ? C.graphite : C.yellow, color: dark ? C.yellow : C.graphite,
      fontFamily: FONT, fontWeight: 700, fontSize: 25, letterSpacing: 2.5, textTransform: 'uppercase',
      padding: '9px 18px 8px', borderRadius: 999, ...style,
    }}
  >
    {children}
  </div>
);

/** Barras duplas amarelas (assinatura da marca) */
export const DoubleBar: React.FC<{k?: number; w?: number; vertical?: boolean; style?: React.CSSProperties}> = ({k = 1, w = 64, vertical, style}) => (
  <div style={{display: 'flex', flexDirection: vertical ? 'row' : 'column', gap: 7, ...style}}>
    {[0, 1].map((i) => (
      <div
        key={i}
        style={{
          background: C.yellow, borderRadius: 4,
          width: vertical ? 8 : w * Math.min(1, Math.max(0, k * 1.4 - i * 0.4)),
          height: vertical ? w * Math.min(1, Math.max(0, k * 1.4 - i * 0.4)) : 8,
        }}
      />
    ))}
  </div>
);

export const Dot: React.FC<{size?: number; color?: string; style?: React.CSSProperties}> = ({size = 14, color = C.yellow, style}) => (
  <div style={{width: size, height: size, borderRadius: size, background: color, ...style}} />
);

/** Linha pontilhada que se desenha (SVG) */
export const DottedPath: React.FC<{d: string; k: number; w: number; h: number; color?: string; dash?: string; width?: number; style?: React.CSSProperties}> = ({d, k, w, h, color = C.yellow, dash = '2 14', width = 5, style}) => (
  <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{position: 'absolute', overflow: 'visible', ...style}}>
    <defs>
      <mask id={`m${d.length}${w}${h}`}>
        <path d={d} stroke="white" strokeWidth={width + 6} fill="none" pathLength={1} strokeDasharray={`${k} 1`} />
      </mask>
    </defs>
    <path d={d} stroke={color} strokeWidth={width} strokeLinecap="round" fill="none" strokeDasharray={dash} mask={`url(#m${d.length}${w}${h})`} />
  </svg>
);

/** Linha curva contínua que se desenha */
export const CurvePath: React.FC<{d: string; k: number; w: number; h: number; color?: string; width?: number; style?: React.CSSProperties}> = ({d, k, w, h, color = C.yellow, width = 5, style}) => (
  <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{position: 'absolute', overflow: 'visible', ...style}}>
    <path d={d} stroke={color} strokeWidth={width} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray={`${k} 1`} />
  </svg>
);

export const Title: React.FC<{children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties}> = ({children, size = 64, color = C.white, style}) => (
  <div style={{fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.02, letterSpacing: -1.2, color, ...style}}>{children}</div>
);

export const Body: React.FC<{children: React.ReactNode; size?: number; color?: string; weight?: number; style?: React.CSSProperties}> = ({children, size = 30, color = C.whiteSoft, weight = 500, style}) => (
  <div style={{fontFamily: FONT, fontWeight: weight, fontSize: size, lineHeight: 1.28, color, ...style}}>{children}</div>
);

export const Source: React.FC<{children: React.ReactNode; dark?: boolean; style?: React.CSSProperties}> = ({children, dark, style}) => (
  <div style={{fontFamily: FONT, fontWeight: 400, fontSize: 21, letterSpacing: 0.3, color: dark ? C.graphiteSoft : 'rgba(255,255,255,0.5)', ...style}}>{children}</div>
);

/** Grade de pontos discreta para o fundo */
export const DotGrid: React.FC<{color?: string; opacity?: number; shift?: number}> = ({color = '#FFFFFF', opacity = 0.07, shift = 0}) => (
  <div
    style={{
      position: 'absolute', inset: 0, opacity,
      backgroundImage: `radial-gradient(${color} 2px, transparent 2.5px)`,
      backgroundSize: '44px 44px', backgroundPosition: `${shift}px ${shift * 0.5}px`,
    }}
  />
);

/** Marca-texto amarelo que varre o texto */
export const Highlight: React.FC<{k: number; children: React.ReactNode; color?: string}> = ({k, children, color = C.yellow}) => (
  <span
    style={{
      backgroundImage: `linear-gradient(${color}, ${color})`, backgroundRepeat: 'no-repeat',
      backgroundSize: `${k * 100}% 100%`, padding: '0 4px', boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone',
    }}
  >
    {children}
  </span>
);
