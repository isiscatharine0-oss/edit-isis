import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {CUES, SUBTITLE_STYLE as S} from '../config/subtitles';
import {COLORS, FONTS} from '../config/theme';

/** Legenda sobreposta a todo o vídeo (Barlow, off-white, caixa escura translúcida). */
export const Subtitles: React.FC = () => {
  const f = useCurrentFrame();
  const c = CUES.find((q) => f >= q.from && f < q.to);
  if (!c) return null;
  const o = interpolate(f, [c.from, c.from + 4, c.to - 4, c.to], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const y = interpolate(f, [c.from, c.from + 6], [6, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: S.bottom, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', pointerEvents: 'none'}}>
      <div
        style={{
          maxWidth: S.maxWidth,
          padding: '8px 20px 10px',
          borderRadius: 10,
          background: 'rgba(9,9,9,0.62)',
          fontFamily: FONTS.text,
          fontWeight: 500,
          fontSize: S.fontSize,
          lineHeight: 1.22,
          color: COLORS.offWhite,
          textAlign: 'center',
          opacity: o,
          transform: `translateY(${y}px)`,
        }}
      >
        {c.text}
      </div>
    </div>
  );
};
