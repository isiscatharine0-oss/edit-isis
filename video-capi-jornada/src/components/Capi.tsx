import React from 'react';
import { Img, staticFile } from 'remotion';
import { EASE, track } from '../theme';
import { energia } from '../data';

/**
 * Capi — mascote oficial da Cápua (arquivo original, sem alterações de desenho, cor ou proporção).
 * Como o arquivo é uma imagem única (sem partes separadas), a animação usa somente posição, escala
 * uniforme e rotação: "fala" (balanço acompanhando a energia da voz), respiração, pulos de comemoração,
 * gesto de atenção e deslocamentos entre as posições de cada cena.
 */
export const CAPI_RATIO = 1433 / 1011;

export type CapiKey = { t: number; x: number; y: number; w: number };

export const Capi: React.FC<{ t: number; keys: CapiKey[]; hops?: number[]; atencao?: number[] }> = ({ t, keys, hops = [], atencao = [] }) => {
  const x = track(t, keys.map((k) => [k.t, k.x] as [number, number]), EASE);
  const y = track(t, keys.map((k) => [k.t, k.y] as [number, number]), EASE);
  const w = track(t, keys.map((k) => [k.t, k.w] as [number, number]), EASE);
  const k = w / 400;

  // fala + respiração
  const e = energia(t);
  let rot = Math.sin(t * 8.5) * e * 2.4 + Math.sin(t * 1.3) * 1.1;
  let dy = -e * 9 * k + Math.sin(t * 2.2) * 5 * k;
  let sc = 1 + e * 0.012;

  // pulos de comemoração
  for (const h of hops) {
    const d = t - h;
    if (d >= 0 && d < 0.75) {
      const p = d / 0.75;
      dy -= Math.sin(p * Math.PI) * 120 * k;
      rot += Math.sin(p * Math.PI * 2) * 5;
    }
  }
  // gesto de atenção: inclina e se aproxima
  for (const a of atencao) {
    const d = t - a;
    if (d >= 0 && d < 1.1) {
      const p = Math.sin((d / 1.1) * Math.PI);
      rot -= 8 * p;
      sc += 0.07 * p;
    }
  }

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: w * CAPI_RATIO,
        transform: `translateY(${dy}px) rotate(${rot}deg) scale(${sc})`,
        transformOrigin: '50% 100%',
        filter: 'drop-shadow(0 26px 30px rgba(0,0,0,.28))',
        zIndex: 30,
      }}
    >
      <Img src={staticFile('assets/brand/mascote.png')} style={{ width: w, height: w * CAPI_RATIO }} />
    </div>
  );
};
