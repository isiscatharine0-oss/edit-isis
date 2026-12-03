import React from 'react';
import {COLORS, FONTS} from '../config/theme';
import {EASE, mix, prog} from '../lib/anim';

/*
 * Tipografia cinética: cada linha entra por MÁSCARA (sobe de dentro da própria linha),
 * com leve ajuste de tracking — sem sombras, contornos ou 3D.
 */
export type KLine = {
  text: string;
  weight: number;
  size: number;
  color?: string;
  tracking?: number; // em em
  font?: 'display' | 'text';
  at: number; // frame de entrada
  dy?: number; // deslocamento vertical da linha (px), relativo ao bloco
};

type Props = {
  lines: KLine[];
  y: number; // topo do bloco
  frame: number;
  exitAt?: number; // frame de saída do bloco
  exitDur?: number;
  enterDur?: number;
  lineGap?: number;
};

export const KineticText: React.FC<Props> = ({lines, y, frame, exitAt, exitDur = 14, enterDur = 20, lineGap = 0}) => {
  const out = exitAt === undefined ? 0 : prog(frame, exitAt, exitAt + exitDur, EASE.in);
  if (out >= 1) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      {lines.map((l, i) => {
        const p = prog(frame, l.at, l.at + enterDur, EASE.out);
        const pOut = exitAt === undefined ? 0 : prog(frame, exitAt + i * 2, exitAt + i * 2 + exitDur, EASE.in);
        const track = (l.tracking ?? 0.02) + mix(0.06, 0, p);
        return (
          <div key={i} style={{overflow: 'hidden', marginTop: i ? lineGap + (l.dy ?? 0) : l.dy ?? 0, padding: '0 20px', lineHeight: 0.98}}>
            <div
              style={{
                fontFamily: l.font === 'text' ? FONTS.text : FONTS.display,
                fontWeight: l.weight,
                fontSize: l.size,
                color: l.color ?? COLORS.offWhite,
                letterSpacing: `${track}em`,
                textTransform: 'uppercase',
                whiteSpace: 'nowrap',
                transform: `translateY(${mix(105, 0, p) + mix(0, -105, pOut)}%)`,
                opacity: p > 0 ? 1 : 0,
                // compensa o tracking no fim da linha para centralizar opticamente
                paddingLeft: `${track}em`,
              }}
            >
              {l.text}
            </div>
          </div>
        );
      })}
    </div>
  );
};
