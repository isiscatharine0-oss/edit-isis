import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, EASE_OUT, FONT, prog } from '../theme';
import { SH, SW } from './Phone';

/** Barra do navegador (genérica) e área web. Capturas reais em assets/website (iPhone 390×844 @3x). */
export const WEB_TOP = 100;
export const WEB_H = SH - WEB_TOP;
export const URL = 'capuaconsorcios.com.br';

export const BrowserBar: React.FC<{ url: string; typing?: number; caret?: boolean; loading?: number }> = ({ url, typing = 1, caret, loading = 0 }) => {
  const shown = url.slice(0, Math.round(url.length * typing));
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: SW, height: WEB_TOP, background: '#f2f2f4', zIndex: 4, borderBottom: '1px solid #ddd' }}>
      <div
        style={{
          position: 'absolute',
          left: 14,
          right: 14,
          top: 52,
          height: 38,
          borderRadius: 12,
          background: '#e4e4e8',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          fontFamily: FONT,
          fontSize: 15,
          fontWeight: 500,
          color: '#222',
        }}
      >
        <svg width="11" height="13" viewBox="0 0 11 13">
          <rect x="1" y="5.5" width="9" height="7" rx="1.5" fill="#555" />
          <path d="M3 5.5V4a2.5 2.5 0 0 1 5 0v1.5" stroke="#555" strokeWidth="1.4" fill="none" />
        </svg>
        <span>
          {shown}
          {caret && <span style={{ display: 'inline-block', width: 2, height: 17, background: '#1a73e8', marginLeft: 1, verticalAlign: -3 }} />}
        </span>
      </div>
      {loading > 0 && loading < 1 && <div style={{ position: 'absolute', left: 0, bottom: 0, height: 3, width: SW * loading, background: '#1a73e8' }} />}
    </div>
  );
};

/** Captura de tela (viewport inteiro de 844 px) exibida dentro da área web. */
export const Shot: React.FC<{ src: string; opacity?: number; scroll?: number; h?: number; children?: React.ReactNode }> = ({
  src,
  opacity = 1,
  scroll = 0,
  h = SH,
  children,
}) => (
  <div style={{ position: 'absolute', left: 0, top: WEB_TOP, width: SW, height: WEB_H, overflow: 'hidden', opacity, background: '#fff' }}>
    <div style={{ position: 'absolute', left: 0, top: -scroll, width: SW, height: h }}>
      <Img src={staticFile(`assets/website/${src}`)} style={{ position: 'absolute', left: 0, top: 0, width: SW, height: h }} />
      {children}
    </div>
  </div>
);

type Box = { x: number; y: number; w: number; h: number };

/** Destaque animado em volta de um elemento. */
export const Highlight: React.FC<{ t: number; box: Box; at: number; out?: number; pad?: number; r?: number }> = ({ t, box, at, out = 1e9, pad = 5, r = 12 }) => {
  const p = prog(t, at, at + 0.35, EASE_OUT);
  const q = 1 - prog(t, out, out + 0.3);
  const o = p * q;
  if (o <= 0) return null;
  const pulse = 0.5 + 0.5 * Math.sin((t - at) * 6);
  return (
    <div
      style={{
        position: 'absolute',
        left: box.x - pad,
        top: box.y - pad,
        width: box.w + pad * 2,
        height: box.h + pad * 2,
        borderRadius: r,
        border: `3px solid ${C.red}`,
        boxShadow: `0 0 0 ${3 + pulse * 4}px rgba(167,11,23,${0.18 * o}), 0 8px 24px rgba(167,11,23,.25)`,
        opacity: o,
        transform: `scale(${1.12 - 0.12 * p})`,
        zIndex: 8,
      }}
    />
  );
};

/** Indicador de toque (círculo + onda). */
export const Tap: React.FC<{ t: number; x: number; y: number; at: number }> = ({ t, x, y, at }) => {
  const d = t - at;
  if (d < -0.35 || d > 0.6) return null;
  const appear = prog(t, at - 0.35, at - 0.1, EASE_OUT);
  const press = d < 0 ? 1 : d < 0.12 ? 1 - 0.18 * Math.sin((d / 0.12) * Math.PI) : 1;
  const leave = 1 - prog(t, at + 0.25, at + 0.6);
  const ring = prog(t, at, at + 0.5, EASE_OUT);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 0, height: 0, zIndex: 20 }}>
      {d >= 0 && (
        <div
          style={{
            position: 'absolute',
            left: -10 - ring * 30,
            top: -10 - ring * 30,
            width: 20 + ring * 60,
            height: 20 + ring * 60,
            borderRadius: '50%',
            border: `3px solid rgba(167,11,23,${0.75 * (1 - ring)})`,
          }}
        />
      )}
      <div
        style={{
          position: 'absolute',
          left: -21,
          top: -21,
          width: 42,
          height: 42,
          borderRadius: '50%',
          background: 'rgba(255,255,255,.8)',
          border: '2px solid rgba(33,34,32,.4)',
          boxShadow: '0 6px 16px rgba(0,0,0,.28)',
          opacity: appear * leave,
          transform: `scale(${(1.4 - 0.4 * appear) * press})`,
        }}
      />
    </div>
  );
};
