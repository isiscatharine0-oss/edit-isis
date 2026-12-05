import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, FPS, lerp } from '../theme';
import { BEZEL, K, Phone, SH, SW } from './Phone';

export const STAGE = { x: 40, y: 330, w: 1000, h: 1370, r: 56 };
export const CX = 540;
export const CY = 1015;
const SCREEN_LEFT = CX - (SW * K) / 2;
const SCREEN_TOP = CY - (SH * K) / 2;

/**
 * Câmera sobre o smartphone. z = zoom; (fx, fy) = ponto da tela (CSS px) que fica no centro.
 * Ao aproximar, o enquadramento vira um "card" com cantos arredondados.
 */
export const Stage: React.FC<{ z: number; fx?: number; fy?: number; children: React.ReactNode; darkStatus?: boolean }> = ({
  z,
  fx = SW / 2,
  fy = SH / 2,
  children,
  darkStatus,
}) => {
  const a = Math.min(1, Math.max(0, (z - 1) / 0.12));
  const px = SCREEN_LEFT + fx * K;
  const py = SCREEN_TOP + fy * K;
  const box = {
    left: lerp(-300, STAGE.x, a),
    top: lerp(-300, STAGE.y, a),
    right: lerp(W_ + 300, STAGE.x + STAGE.w, a),
    bottom: lerp(H_ + 300, STAGE.y + STAGE.h, a),
  };
  return (
    <>
      {a > 0 && (
        <div
          style={{
            position: 'absolute',
            left: STAGE.x,
            top: STAGE.y,
            width: STAGE.w,
            height: STAGE.h,
            borderRadius: STAGE.r,
            background: C.off2,
            opacity: a,
            boxShadow: `0 30px 80px rgba(33,34,32,${0.25 * a})`,
          }}
        />
      )}
      <div
        style={{
          position: 'absolute',
          left: box.left,
          top: box.top,
          width: box.right - box.left,
          height: box.bottom - box.top,
          overflow: 'hidden',
          borderRadius: STAGE.r * a,
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: -box.left,
            top: -box.top,
            width: W_,
            height: H_,
            transformOrigin: '0 0',
            transform: `translate(${CX}px, ${CY}px) scale(${z}) translate(${-px}px, ${-py}px)`,
          }}
        >
          <div style={{ position: 'absolute', left: SCREEN_LEFT - BEZEL, top: SCREEN_TOP - BEZEL }}>
            <Phone darkStatus={darkStatus} shadow={1 - a * 0.5}>
              {children}
            </Phone>
          </div>
        </div>
      </div>
    </>
  );
};
const W_ = 1080;
const H_ = 1920;

/** Fundo off-white com formas curvas institucionais em movimento lento. */
export const SoftBackground: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  return (
    <AbsoluteFill style={{ background: C.off, overflow: 'hidden' }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <linearGradient id="gr" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={C.redSoft} />
            <stop offset="1" stopColor={C.red} />
          </linearGradient>
        </defs>
        <circle cx={-260 + Math.sin(t * 0.4) * 20} cy={1980} r={760} fill="url(#gr)" />
        <circle cx={-260 + Math.sin(t * 0.4) * 20} cy={1980} r={830} fill="none" stroke={C.red} strokeOpacity={0.25} strokeWidth={3} />
        <circle cx={1250} cy={-60 + Math.cos(t * 0.35) * 18} r={420} fill="none" stroke={C.graphite} strokeOpacity={0.12} strokeWidth={3} />
        <circle cx={1250} cy={-60 + Math.cos(t * 0.35) * 18} r={340} fill={C.red} fillOpacity={0.95} />
        <path d={`M -40 ${560 + Math.sin(t * 0.5) * 12} C 300 ${470} 700 ${660} 1120 ${540}`} fill="none" stroke={C.graphite} strokeOpacity={0.07} strokeWidth={2} />
      </svg>
    </AbsoluteFill>
  );
};
