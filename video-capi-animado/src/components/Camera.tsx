import React from 'react';
import { AbsoluteFill } from 'remotion';

/** Câmera virtual sobre a imagem 1080×1920: escala e ponto de foco, sempre sem mostrar bordas. */
export const Camera: React.FC<{ s: number; fx: number; fy: number; children: React.ReactNode }> = ({ s, fx, fy, children }) => {
  const cx = Math.min(Math.max(fx, 540 / s), 1080 - 540 / s);
  const cy = Math.min(Math.max(fy, 960 / s), 1920 - 960 / s);
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${540 - s * cx}px, ${960 - s * cy}px) scale(${s})`, transformOrigin: '0 0' }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

/** px da imagem original (941×1672) → px do vídeo (1080×1920) */
export const SX = 1080 / 941;
export const SY = 1920 / 1671;
export const P = (x: number, y: number): [number, number] => [x * SX, y * SY];

type Pt = [number, number];

// ---- homografia (retângulo w×h → quadrilátero), para letterings em perspectiva ----
const adj = (m: number[]) => [
  m[4] * m[8] - m[5] * m[7], m[2] * m[7] - m[1] * m[8], m[1] * m[5] - m[2] * m[4],
  m[5] * m[6] - m[3] * m[8], m[0] * m[8] - m[2] * m[6], m[2] * m[3] - m[0] * m[5],
  m[3] * m[7] - m[4] * m[6], m[1] * m[6] - m[0] * m[7], m[0] * m[4] - m[1] * m[3],
];
const mul = (a: number[], b: number[]) => {
  const c = new Array(9).fill(0);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) c[3 * i + j] += a[3 * i + k] * b[3 * k + j];
  return c;
};
const mulv = (m: number[], v: number[]) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const base = (p: Pt[]) => {
  const m = [p[0][0], p[1][0], p[2][0], p[0][1], p[1][1], p[2][1], 1, 1, 1];
  const v = mulv(adj(m), [p[3][0], p[3][1], 1]);
  return mul(m, [v[0], 0, 0, 0, v[1], 0, 0, 0, v[2]]);
};
/** quad: [topo-esq, topo-dir, baixo-esq, baixo-dir] */
export const matriz = (w: number, h: number, quad: Pt[]) => {
  const src: Pt[] = [[0, 0], [w, 0], [0, h], [w, h]];
  const t = mul(base(quad), adj(base(src)));
  const n = t.map((x) => x / t[8]);
  return `matrix3d(${n[0]},${n[3]},0,${n[6]},${n[1]},${n[4]},0,${n[7]},0,0,1,0,${n[2]},${n[5]},0,${n[8]})`;
};
/** sub-quadrilátero por interpolação bilinear (u,v de 0 a 1) */
export const subquad = (q: Pt[], u0: number, v0: number, u1: number, v1: number): Pt[] => {
  const at = (u: number, v: number): Pt => {
    const top: Pt = [q[0][0] + (q[1][0] - q[0][0]) * u, q[0][1] + (q[1][1] - q[0][1]) * u];
    const bot: Pt = [q[2][0] + (q[3][0] - q[2][0]) * u, q[2][1] + (q[3][1] - q[2][1]) * u];
    return [top[0] + (bot[0] - top[0]) * v, top[1] + (bot[1] - top[1]) * v];
  };
  return [at(u0, v0), at(u1, v0), at(u0, v1), at(u1, v1)];
};

export const NoQuad: React.FC<{ w: number; h: number; quad: Pt[]; children: React.ReactNode }> = ({ w, h, quad, children }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, transformOrigin: '0 0', transform: matriz(w, h, quad) }}>{children}</div>
);
