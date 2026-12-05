import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, EASE_OUT, prog } from '../theme';
import { SW } from './Phone';
import { WEB_H } from './Browser';
import type { Chunk } from '../site';
import { SITE } from '../site';

type Box = { x: number; y: number; w: number; h: number };

/** Página capturada (faixas de imagem) com rolagem. Filhos ficam em coordenadas do documento. */
export const PageView: React.FC<{
  chunks: Chunk[];
  scroll: number;
  header?: boolean;
  wa?: boolean;
  children?: React.ReactNode;
  fixed?: React.ReactNode;
  opacity?: number;
}> = ({ chunks, scroll, header, wa, children, fixed, opacity = 1 }) => {
  const vis = chunks.filter((c) => c.y + c.h > scroll - 200 && c.y < scroll + WEB_H + 200);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity, background: '#fff' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: SW, transform: `translateY(${-scroll}px)` }}>
        {vis.map((c) => (
          <Img key={c.src} src={staticFile(c.src)} style={{ position: 'absolute', left: 0, top: c.y, width: SW, height: c.h }} />
        ))}
        {children}
      </div>
      {header && <Img src={staticFile('site/header.png')} style={{ position: 'absolute', left: 0, top: 0, width: SW, height: SITE.headerH }} />}
      {wa && (
        <Img
          src={staticFile('site/wa-float.png')}
          style={{ position: 'absolute', left: SITE.waFloat.x, top: SITE.waFloat.y, width: SITE.waFloat.w, height: SITE.waFloat.h }}
        />
      )}
      {fixed}
    </div>
  );
};

/** Menu do site aberto (captura real), revelado de cima para baixo. */
export const MenuPanel: React.FC<{ open: number }> = ({ open }) => {
  if (open <= 0) return null;
  const h = SITE.menuPanelH * open;
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: SITE.headerH, width: SW, height: h, overflow: 'hidden', boxShadow: '0 18px 30px rgba(0,0,0,.12)' }}>
        <Img src={staticFile('site/menu-open.png')} style={{ position: 'absolute', left: 0, top: -SITE.headerH - (1 - open) * 60, width: SW, height: 844 }} />
      </div>
    </>
  );
};

/** Destaque animado em volta de um elemento. */
export const Highlight: React.FC<{ t: number; box: Box; at: number; out?: number; pad?: number; r?: number; fill?: boolean }> = ({
  t,
  box,
  at,
  out = 1e9,
  pad = 6,
  r = 14,
  fill,
}) => {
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
        background: fill ? 'rgba(167,11,23,0.08)' : 'transparent',
        boxShadow: `0 0 0 ${3 + pulse * 4}px rgba(167,11,23,${0.18 * o}), 0 8px 24px rgba(167,11,23,.25)`,
        opacity: o,
        transform: `scale(${1.12 - 0.12 * p})`,
        transformOrigin: 'center',
        pointerEvents: 'none',
      }}
    />
  );
};

/** Indicador de toque (dedo + onda). x,y no sistema de coordenadas do pai. */
export const Tap: React.FC<{ t: number; x: number; y: number; at: number }> = ({ t, x, y, at }) => {
  const d = t - at;
  if (d < -0.35 || d > 0.6) return null;
  const appear = prog(t, at - 0.35, at - 0.1, EASE_OUT);
  const press = d < 0 ? 1 : d < 0.12 ? 1 - 0.18 * Math.sin((d / 0.12) * Math.PI) : 1;
  const leave = 1 - prog(t, at + 0.25, at + 0.6);
  const ring = prog(t, at, at + 0.5, EASE_OUT);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 0, height: 0, zIndex: 20, pointerEvents: 'none' }}>
      {d >= 0 && (
        <div
          style={{
            position: 'absolute',
            left: -10 - ring * 30,
            top: -10 - ring * 30,
            width: 20 + ring * 60,
            height: 20 + ring * 60,
            borderRadius: '50%',
            border: `3px solid rgba(167,11,23,${0.7 * (1 - ring)})`,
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
          background: 'rgba(255,255,255,.78)',
          border: '2px solid rgba(33,34,32,.35)',
          boxShadow: '0 6px 16px rgba(0,0,0,.28)',
          opacity: appear * leave,
          transform: `scale(${(1.4 - 0.4 * appear) * press})`,
        }}
      />
    </div>
  );
};
