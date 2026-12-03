import React from 'react';
import {COLORS} from '../config/theme';
import {EASE, prog} from '../lib/anim';

/*
 * Ícones lineares (traço fino) que nascem ao redor da esfera na cena 01:
 * composição gráfica (card), documento de texto, timeline de edição, organização de ideias.
 */
type El = {d: string; c?: string; w?: number};

const ICONS: Record<'card' | 'texto' | 'video' | 'ideias', El[]> = {
  card: [
    {d: 'M40 20 H180 a8 8 0 0 1 8 8 V192 a8 8 0 0 1 -8 8 H40 a8 8 0 0 1 -8 -8 V28 a8 8 0 0 1 8 -8 Z'},
    {d: 'M52 40 H168 V116 H52 Z', c: COLORS.orange},
    {d: 'M52 104 L88 74 L112 96 L132 82 L168 110', c: COLORS.orange},
    {d: 'M150 58 m-9 0 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0', c: COLORS.yellow},
    {d: 'M52 140 H150'},
    {d: 'M52 156 H120'},
    {d: 'M52 178 H96 V188 H52 Z', c: COLORS.yellow},
  ],
  texto: [
    {d: 'M50 20 H146 L178 52 V200 H50 Z'},
    {d: 'M146 20 V52 H178'},
    {d: 'M70 74 H130', c: COLORS.yellow, w: 4},
    {d: 'M70 98 H158'},
    {d: 'M70 118 H158'},
    {d: 'M70 138 H140'},
    {d: 'M70 158 H158'},
    {d: 'M70 178 H118'},
  ],
  video: [
    {d: 'M14 60 H206'},
    {d: 'M14 100 H206'},
    {d: 'M14 140 H206'},
    {d: 'M14 180 H206'},
    {d: 'M24 68 H92 V92 H24 Z', c: COLORS.orange},
    {d: 'M100 68 H170 V92 H100 Z', c: COLORS.yellow},
    {d: 'M44 108 H140 V132 H44 Z', c: COLORS.yellow},
    {d: 'M60 148 H196 V172 H60 Z', c: COLORS.orange},
    {d: 'M118 36 V196', c: COLORS.offWhite, w: 2},
    {d: 'M110 30 H126 L118 40 Z', c: COLORS.offWhite, w: 2},
  ],
  ideias: [
    {d: 'M110 110 m-24 0 a24 24 0 1 0 48 0 a24 24 0 1 0 -48 0', c: COLORS.yellow, w: 4},
    {d: 'M92 94 L56 58'},
    {d: 'M128 94 L164 58'},
    {d: 'M92 126 L56 162'},
    {d: 'M128 126 L164 162'},
    {d: 'M44 46 m-13 0 a13 13 0 1 0 26 0 a13 13 0 1 0 -26 0', c: COLORS.orange},
    {d: 'M176 46 m-13 0 a13 13 0 1 0 26 0 a13 13 0 1 0 -26 0'},
    {d: 'M44 174 m-13 0 a13 13 0 1 0 26 0 a13 13 0 1 0 -26 0'},
    {d: 'M176 174 m-13 0 a13 13 0 1 0 26 0 a13 13 0 1 0 -26 0', c: COLORS.orange},
  ],
};

export type IconName = keyof typeof ICONS;

export const LineIcon: React.FC<{name: IconName; x: number; y: number; size?: number; frame: number; at: number; out: number}> = ({
  name,
  x,
  y,
  size = 220,
  frame,
  at,
  out,
}) => {
  if (frame < at || frame > out + 20) return null;
  const els = ICONS[name];
  const exit = prog(frame, out, out + 16, EASE.in);
  return (
    <svg
      viewBox="0 0 220 220"
      width={size}
      height={size}
      style={{position: 'absolute', left: x - size / 2, top: y - size / 2, overflow: 'visible', opacity: 1 - exit, transform: `translateY(${-exit * 14}px)`}}
    >
      {els.map((e, i) => {
        const p = prog(frame, at + i * 2.2, at + i * 2.2 + 18, EASE.out);
        return (
          <path
            key={i}
            d={e.d}
            pathLength={1}
            fill="none"
            stroke={e.c ?? COLORS.offWhite}
            strokeOpacity={e.c ? 1 : 0.85}
            strokeWidth={e.w ?? 2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="1 1"
            strokeDashoffset={1 - p}
          />
        );
      })}
    </svg>
  );
};
