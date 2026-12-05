import React from 'react';
import { C, FONT } from '../theme';

// Tela em "CSS px" do site mobile: 390 × 844. K converte para px do vídeo.
export const SW = 390;
export const SH = 844;
export const K = 580 / SW;
export const BEZEL = 16;
export const PHONE_W = SW * K + BEZEL * 2;
export const PHONE_H = SH * K + BEZEL * 2;

const StatusBar: React.FC<{ dark?: boolean }> = ({ dark }) => {
  const col = dark ? '#fff' : '#111';
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: SW,
        height: 47,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '6px 30px 0 34px',
        boxSizing: 'border-box',
        fontFamily: FONT,
        fontWeight: 700,
        fontSize: 16,
        color: col,
        zIndex: 5,
      }}
    >
      <span>9:41</span>
      <svg width="74" height="14" viewBox="0 0 74 14">
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={i * 5} y={10 - i * 3} width="3.4" height={4 + i * 3} rx="1" fill={col} />
        ))}
        <path d="M30 5.2a9 9 0 0 1 12 0l-1.4 1.5a7 7 0 0 0-9.2 0zM32.6 8a5 5 0 0 1 6.8 0L36 11.6z" fill={col} />
        <rect x="48" y="1.5" width="22" height="11" rx="3.2" fill="none" stroke={col} strokeOpacity=".45" />
        <rect x="50" y="3.5" width="16" height="7" rx="1.6" fill={col} />
        <rect x="71" y="5" width="1.6" height="4" rx=".8" fill={col} fillOpacity=".45" />
      </svg>
    </div>
  );
};

/** Smartphone genérico (sem marca), tela renderizada em coordenadas CSS 390×844. */
export const Phone: React.FC<{ children: React.ReactNode; darkStatus?: boolean; shadow?: number }> = ({
  children,
  darkStatus,
  shadow = 1,
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        width: PHONE_W,
        height: PHONE_H,
        borderRadius: 86,
        background: 'linear-gradient(145deg,#3a3b39 0%,#1a1b1a 45%,#2b2c2a 100%)',
        boxShadow: `0 ${50 * shadow}px ${110 * shadow}px rgba(20,10,10,${0.32 * shadow}), 0 ${12 * shadow}px ${30 * shadow}px rgba(0,0,0,${0.22 * shadow}), inset 0 0 0 2px rgba(255,255,255,.08)`,
      }}
    >
      {/* botões laterais */}
      <div style={{ position: 'absolute', left: -5, top: 250, width: 6, height: 70, borderRadius: 3, background: '#2a2b29' }} />
      <div style={{ position: 'absolute', left: -5, top: 340, width: 6, height: 110, borderRadius: 3, background: '#2a2b29' }} />
      <div style={{ position: 'absolute', right: -5, top: 300, width: 6, height: 140, borderRadius: 3, background: '#2a2b29' }} />
      <div
        style={{
          position: 'absolute',
          left: BEZEL,
          top: BEZEL,
          width: SW * K,
          height: SH * K,
          borderRadius: 72,
          overflow: 'hidden',
          background: '#fff',
        }}
      >
        <div style={{ position: 'absolute', left: 0, top: 0, width: SW, height: SH, transform: `scale(${K})`, transformOrigin: '0 0' }}>
          {children}
          <StatusBar dark={darkStatus} />
          {/* ilha */}
          <div style={{ position: 'absolute', left: SW / 2 - 60, top: 11, width: 120, height: 34, borderRadius: 20, background: '#000', zIndex: 6 }} />
        </div>
      </div>
    </div>
  );
};
