import React from 'react';
import {OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {EDIT} from './timeline';
import {FPS, W, H} from './ui';

const SRC_W = 2160;
const SRC_H = 3840;

// Início/fim de cada trecho em quadros (arredondados de forma não cumulativa → no máx. ½ quadro de erro)
const SEGS = EDIT.segments.map((s, i) => {
  const from = Math.round(s.start * FPS);
  const nextStart = EDIT.segments[i + 1]?.start;
  const to = nextStart !== undefined ? Math.round(nextStart * FPS) : Math.round(EDIT.duration * FPS);
  return {...s, i, from, dur: to - from};
});

const faceAt = (srcT: number) => {
  const f = EDIT.face;
  let j = f.findIndex((x) => x.t > srcT);
  if (j <= 0) j = j === 0 ? 1 : f.length - 1;
  const a = f[j - 1];
  const b = f[j];
  const k = Math.max(0, Math.min(1, (srcT - a.t) / Math.max(1e-6, b.t - a.t)));
  return {cx: a.cx + (b.cx - a.cx) * k, cy: a.cy + (b.cy - a.cy) * k};
};

/**
 * Anna — apenas recorte, reposicionamento e redimensionamento PROPORCIONAL (sem filtros/alterações).
 * top/height: área do painel. fullness 0..1 (0 = tela dividida, 1 = tela cheia).
 */
export const Anna: React.FC<{top: number; height: number; fullness: number}> = ({top, height, fullness}) => {
  const frame = useCurrentFrame();
  const now = frame / FPS;
  const seg = SEGS.find((s) => frame >= s.from && frame < s.from + s.dur) ?? SEGS[SEGS.length - 1];
  const tIn = (frame - seg.from) / FPS;
  const srcT = seg.src + tIn;
  const face = faceAt(srcT);

  // Zoom alternado a cada corte (disfarça o "jump cut") + aproximação sutil ao longo do trecho
  const alt = seg.i % 2 === 0 ? 1.0 : 1.09;
  const drift = 1 + Math.min(tIn, 6) * 0.006;
  const splitZoom = alt * drift;
  const fullZoom = (seg.i % 2 === 0 ? 1.24 : 1.32) * drift;
  const zoom = splitZoom + (fullZoom - splitZoom) * fullness;
  const s = (W / SRC_W) * zoom;
  const vw = SRC_W * s;
  const vh = SRC_H * s;

  // rosto centralizado na horizontal, a ~33% da altura do painel (≈30% em tela cheia)
  const targetY = height * (0.34 - 0.04 * fullness);
  const left = Math.max(0, Math.min(vw - W, face.cx * vw - W / 2));
  const topOff = Math.max(0, Math.min(vh - height, face.cy * vh - targetY));

  void now;
  return (
    <div style={{position: 'absolute', left: 0, top, width: W, height, overflow: 'hidden', background: '#000'}}>
      {SEGS.map((sg) => (
        <Sequence key={sg.i} from={sg.from} durationInFrames={sg.dur} layout="none">
          <OffthreadVideo
            src={staticFile('source.mp4')}
            trimBefore={Math.round(sg.src * FPS)}
            muted
            style={{position: 'absolute', width: vw, height: vh, left: -left, top: -topOff, maxWidth: 'none'}}
          />
        </Sequence>
      ))}
    </div>
  );
};

export const ANNA_H = H;
