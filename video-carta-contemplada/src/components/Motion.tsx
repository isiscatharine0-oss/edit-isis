import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, EASE, EASE_OUT, FONT, lerp, prog } from '../theme';

/** Linha de texto com revelação por máscara (sobe de baixo), palavra a palavra. */
export const Rise: React.FC<{
  t: number;
  at: number;
  text: string;
  size: number;
  weight?: number;
  color?: string;
  stagger?: number;
  out?: number;
  align?: 'left' | 'center' | 'right';
  style?: React.CSSProperties;
  highlight?: string[];
  hiColor?: string;
  ls?: number;
}> = ({ t, at, text, size, weight = 900, color = C.white, stagger = 0.06, out, align = 'center', style, highlight = [], hiColor = C.red, ls = -0.02 }) => {
  const ws = text.split(' ');
  const o = out !== undefined ? 1 - prog(t, out, out + 0.3, EASE) : 1;
  return (
    <div
      style={{
        fontFamily: FONT,
        fontWeight: weight,
        fontSize: size,
        lineHeight: 1.02,
        color,
        letterSpacing: `${ls}em`,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: align === 'center' ? 'center' : align === 'left' ? 'flex-start' : 'flex-end',
        gap: `0 ${size * 0.26}px`,
        whiteSpace: 'nowrap',
        opacity: o,
        ...style,
      }}
    >
      {ws.map((w, i) => {
        const p = prog(t, at + i * stagger, at + i * stagger + 0.45, EASE_OUT);
        const outY = out !== undefined ? prog(t, out, out + 0.3, EASE) * -30 : 0;
        return (
          <span key={i} style={{ display: 'inline-block', overflow: 'hidden', padding: `${size * 0.06}px 0.04em`, margin: `-${size * 0.06}px 0` }}>
            <span
              style={{
                display: 'inline-block',
                transform: `translateY(${(1 - p) * 135 + outY}%)`,
                color: highlight.includes(w) ? hiColor : undefined,
              }}
            >
              {w}
            </span>
          </span>
        );
      })}
    </div>
  );
};

/** Escala com mola simples ("pop"). */
export const popScale = (t: number, at: number, d = 0.5) => {
  if (t < at) return 0;
  const x = Math.min(1, (t - at) / d);
  return 1 + Math.sin(x * Math.PI * 1.15) * 0.12 * (1 - x) - (1 - EASE_OUT(x)) * 1;
};

export const fmtBRL = (v: number, dec = 0) =>
  'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec });

/** Fundo vermelho com curvas institucionais em movimento lento. */
export const RedBg: React.FC<{ t: number; tone?: number }> = ({ t, tone = 0 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(120% 80% at 30% 25%, ${C.redSoft} 0%, ${C.red} 45%, ${C.redDeep} 100%)`, overflow: 'hidden' }}>
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      <circle cx={1180 + Math.sin(t * 0.5) * 20} cy={260} r={420} fill="none" stroke="#fff" strokeOpacity={0.08} strokeWidth={70} />
      <circle cx={-160} cy={1700 + Math.cos(t * 0.4) * 24} r={560} fill={C.redDeep} fillOpacity={0.55 + tone * 0.2} />
      <path d={`M -60 ${1220 + Math.sin(t * 0.6) * 16} C 320 ${1080} 700 ${1380} 1140 ${1180}`} fill="none" stroke="#fff" strokeOpacity={0.09} strokeWidth={3} />
    </svg>
  </AbsoluteFill>
);

/** Fundo claro (off-white) com curvas suaves. */
export const LightBg: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: C.off, overflow: 'hidden' }}>
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      <circle cx={1160} cy={-40 + Math.cos(t * 0.35) * 18} r={330} fill={C.red} />
      <circle cx={1160} cy={-40 + Math.cos(t * 0.35) * 18} r={400} fill="none" stroke={C.graphite} strokeOpacity={0.1} strokeWidth={3} />
      <circle cx={-220} cy={2010} r={620} fill={C.off2} />
      <path d={`M -40 ${700 + Math.sin(t * 0.5) * 12} C 300 600 720 820 1120 680`} fill="none" stroke={C.graphite} strokeOpacity={0.06} strokeWidth={2} />
    </svg>
  </AbsoluteFill>
);

/** Fundo grafite. */
export const DarkBg: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: `radial-gradient(110% 70% at 50% 30%, #2d2e2c 0%, ${C.graphite} 60%, #141513 100%)`, overflow: 'hidden' }}>
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      <circle cx={-120} cy={260 + Math.sin(t * 0.4) * 16} r={360} fill="none" stroke={C.red} strokeOpacity={0.35} strokeWidth={50} />
      <circle cx={1220} cy={1750} r={520} fill={C.red} fillOpacity={0.18} />
    </svg>
  </AbsoluteFill>
);

/** Transição de entrada: cortina curva vermelha que varre a tela e revela a cena. */
export const CurveWipe: React.FC<{ t: number; at: number; d?: number; color?: string }> = ({ t, at, d = 0.7, color = C.red }) => {
  const p = prog(t, at, at + d, EASE);
  if (p <= 0 || p >= 1) return null;
  // bloco que entra pela direita e sai pela esquerda, com borda curva
  const x = lerp(1300, -1500, p);
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, zIndex: 50 }}>
      <path d={`M ${x} 0 L ${x + 1250} 0 Q ${x + 1500} 960 ${x + 1250} 1920 L ${x} 1920 Q ${x + 250} 960 ${x} 0 Z`} fill={color} />
      <path d={`M ${x + 1250} 0 Q ${x + 1500} 960 ${x + 1250} 1920`} stroke={C.white} strokeOpacity={0.5} strokeWidth={10} fill="none" />
    </svg>
  );
};

/** Visibilidade da cena durante a cortina: 0 antes do meio da cortina, 1 depois. */
export const afterWipe = (t: number, at: number, d = 0.7) => (t >= at + d * 0.5 ? 1 : 0);

/** Selo discreto (ex.: "EXEMPLO ILUSTRATIVO"). */
export const Tag: React.FC<{ text: string; color?: string; bg?: string; size?: number; style?: React.CSSProperties }> = ({
  text,
  color = C.graphite,
  bg = 'rgba(33,34,32,.08)',
  size = 30,
  style,
}) => (
  <div
    style={{
      fontFamily: FONT,
      fontWeight: 700,
      fontSize: size,
      letterSpacing: '0.12em',
      color,
      background: bg,
      borderRadius: 999,
      padding: `${size * 0.4}px ${size * 0.9}px`,
      display: 'inline-block',
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {text}
  </div>
);
