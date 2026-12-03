import React from 'react';
import {OffthreadVideo, Sequence} from 'remotion';
import {Clip} from '../config/media';
import {COLORS} from '../config/theme';
import {EASE, mix, prog} from '../lib/anim';

/*
 * MOLDURA DE CAMPANHA
 *  - contorno fino desenhado + marcas de canto
 *  - campanhas em vídeo REALMENTE em reprodução (OffthreadVideo), proporção original (contain)
 *  - substituição interna por máscara + deslocamento (sem trocar a moldura)
 *  - recolhimento (cena 05)
 */
export type Rect = {x: number; y: number; w: number; h: number};
export type Swap = {clip: Clip; at: number; dur?: number; dir?: 'up' | 'left' | 'right'};

type Props = {
  rect: Rect;
  frame: number;
  openAt: number;
  items: Swap[];
  collapseAt?: number;
  emphasisAt?: number[];
};

const PREROLL = 2;

const ClipLayer: React.FC<{s: Swap; next?: Swap; frame: number; isFirst: boolean}> = ({s, next, frame, isFirst}) => {
  const dur = s.dur ?? 16;
  const p = isFirst ? 1 : prog(frame, s.at, s.at + dur, EASE.inOut);
  const nextDur = next?.dur ?? 16;
  const leave = next ? prog(frame, next.at, next.at + nextDur, EASE.inOut) : 0;
  const end = next ? next.at + nextDur + 1 : undefined;
  const dir = s.dir ?? 'up';
  const clip =
    dir === 'up' ? `inset(${(1 - p) * 100}% 0 0 0)` : dir === 'left' ? `inset(0 0 0 ${(1 - p) * 100}%)` : `inset(0 ${(1 - p) * 100}% 0 0)`;
  const inShift = (1 - p) * 10;
  const outShift = leave * 7;
  const tf =
    dir === 'up'
      ? `translateY(${inShift - outShift}%)`
      : dir === 'left'
        ? `translateX(${inShift - outShift}%)`
        : `translateX(${-inShift + outShift}%)`;
  const from = s.at - PREROLL;
  return (
    <Sequence from={from} durationInFrames={end ? end - from : undefined} layout="none">
      <div style={{position: 'absolute', inset: 0, clipPath: clip, overflow: 'hidden'}}>
        <div style={{position: 'absolute', inset: 0, transform: `${tf} scale(${mix(1.06, 1, p)})`, filter: `brightness(${1 - leave * 0.45})`}}>
          <OffthreadVideo
            src={s.clip.src}
            trimBefore={Math.round((s.clip.in - PREROLL / 30) * 30)}
            muted
            style={{width: '100%', height: '100%', objectFit: 'contain', background: '#000'}}
          />
        </div>
      </div>
    </Sequence>
  );
};

export const CampaignFrame: React.FC<Props> = ({rect, frame, openAt, items, collapseAt, emphasisAt = []}) => {
  const {x, y, w, h} = rect;
  const outline = prog(frame, openAt, openAt + 18, EASE.inOut);
  const reveal = prog(frame, (items[0]?.at ?? openAt) , (items[0]?.at ?? openAt) + 16, EASE.inOut);
  const col = collapseAt === undefined ? 0 : prog(frame, collapseAt, collapseAt + 16, EASE.inOut);
  const colOutline = collapseAt === undefined ? 0 : prog(frame, collapseAt + 8, collapseAt + 24, EASE.inOut);
  if (outline <= 0 || colOutline >= 1) return null;
  const emph = emphasisAt.reduce((a, at) => a + Math.max(0, 1 - Math.abs(frame - at - 6) / 10), 0);
  const tick = 14;
  const ticksP = prog(frame, openAt + 10, openAt + 24, EASE.out) * (1 - colOutline);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h}}>
      {/* conteúdo */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          overflow: 'hidden',
          background: '#000',
          clipPath: `inset(${col * 50}% 0 ${Math.max(1 - reveal, col * 0.5) * 100}% 0)`,
        }}
      >
        {items.map((s, i) => (
          <ClipLayer key={i} s={s} next={items[i + 1]} frame={frame} isFirst={i === 0} />
        ))}
      </div>
      {/* contorno */}
      <svg width={w + 2} height={h + 2} style={{position: 'absolute', left: -1, top: -1, overflow: 'visible'}}>
        <rect
          x={1}
          y={1}
          width={w}
          height={h}
          fill="none"
          stroke={COLORS.yellow}
          strokeOpacity={0.9}
          strokeWidth={2 + emph * 1.5}
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={1 - (outline - colOutline)}
        />
        {ticksP > 0 &&
          [
            [0, 0, 1, 1],
            [w + 2, 0, -1, 1],
            [0, h + 2, 1, -1],
            [w + 2, h + 2, -1, -1],
          ].map(([cx, cy, sx, sy], i) => (
            <path
              key={i}
              d={`M${cx - sx * 8} ${cy - sy * 8 + sy * tick * ticksP} V${cy - sy * 8} H${cx - sx * 8 + sx * tick * ticksP}`}
              fill="none"
              stroke={COLORS.orange}
              strokeWidth={2}
              strokeLinecap="round"
              opacity={ticksP}
            />
          ))}
      </svg>
    </div>
  );
};
