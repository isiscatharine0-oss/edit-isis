import React from 'react';
import {COLORS} from '../config/theme';
import {EASE, prog} from '../lib/anim';

/*
 * Linhas de conexão e setas (cenas 03–05).
 * Desenham a partir do primeiro ponto (a esfera) e se recolhem de volta a ele (movimento inverso).
 * `wave` transforma o primeiro trecho em onda sonora (momento "rádio").
 */
type Pt = [number, number];
type Props = {
  points: Pt[];
  frame: number;
  at: number;
  dur?: number;
  retractAt?: number;
  retractDur?: number;
  arrow?: boolean;
  color?: string;
  width?: number;
  opacity?: number;
  wave?: {amp: number; phase: number; freq?: number};
};

const buildPath = (points: Pt[], wave?: Props['wave']) => {
  if (!wave || wave.amp < 0.05) return 'M' + points.map((p) => p.join(' ')).join(' L');
  const [a, b] = points;
  const n = 90;
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = a[0] + (b[0] - a[0]) * t;
    const len = Math.abs(b[0] - a[0]);
    const win = Math.sin(Math.PI * t) ** 1.2; // ancorada nas pontas
    const dist = t * len;
    const y = a[1] + (b[1] - a[1]) * t + wave.amp * win * Math.sin(dist * (wave.freq ?? 0.075) - wave.phase) * (0.65 + 0.35 * Math.sin(dist * 0.021 + wave.phase * 0.3));
    pts.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return 'M' + pts.join(' L') + ' L' + points.slice(2).map((p) => p.join(' ')).join(' L');
};

export const Wire: React.FC<Props> = ({points, frame, at, dur = 22, retractAt, retractDur = 18, arrow, color = COLORS.yellow, width = 2, opacity = 1, wave}) => {
  const pIn = prog(frame, at, at + dur, EASE.inOut);
  const pOut = retractAt === undefined ? 0 : prog(frame, retractAt, retractAt + retractDur, EASE.inOut);
  const p = Math.max(0, pIn - pOut);
  if (p <= 0.001) return null;
  const d = points.length > 2 && wave ? buildPath(points, wave) : buildPath(points, wave);
  const end = points[points.length - 1];
  const prev = points[points.length - 2];
  const ang = Math.atan2(end[1] - prev[1], end[0] - prev[0]);
  const arrowP = arrow ? Math.max(0, Math.min(1, (p - 0.9) / 0.1)) : 0;
  const s = 9;
  const a1: Pt = [end[0] - s * Math.cos(ang - 0.6), end[1] - s * Math.sin(ang - 0.6)];
  const a2: Pt = [end[0] - s * Math.cos(ang + 0.6), end[1] - s * Math.sin(ang + 0.6)];
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity}}>
      <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - p} />
      {arrowP > 0 && (
        <path d={`M${a1.join(' ')} L${end.join(' ')} L${a2.join(' ')}`} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" opacity={arrowP} />
      )}
    </svg>
  );
};
