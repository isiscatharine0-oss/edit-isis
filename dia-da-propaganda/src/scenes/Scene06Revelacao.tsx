import React from 'react';
import {interpolate, OffthreadVideo, Sequence, useCurrentFrame} from 'remotion';
import track from '../data/screen-sphere-track.json';
import {sphereAt} from '../config/choreography';
import {HUMAN} from '../config/media';
import {sec, T} from '../config/timeline';
import {EASE, prog} from '../lib/anim';

/*
 * CENA 06 — A REVELAÇÃO HUMANA (principal transição do projeto)
 *
 * Análise da gravação (IMG_1592): começa em close na tela do notebook, onde há uma
 * esfera de interface de voz em ~(531, 1092) px, raio ~42 px (no quadro 1080x1920).
 * Em ~3,7 s a câmera recua e revela a pessoa digitando; em ~5,5 s ela se vira e acena.
 *
 * Transição: a interface da Mercado faz ZOOM OUT em torno de um pivô calculado para que
 * a nossa esfera termine exatamente sobre a esfera real da tela (match cut). Durante o
 * cruzamento, a esfera segue o rastreamento quadro a quadro da gravação
 * (src/data/screen-sphere-track.json) e uma leve variação de luminosidade une as imagens.
 */
const TR = track as number[][];
const trk = (i: number) => TR[Math.max(0, Math.min(TR.length - 1, i))];

const ZOOM = {from: T.zoomOutStart, to: T.cut};
/** a gravação entra 6 frames antes do corte (cruzamento) */
export const VIDEO_START = T.cut - 6;
const AT_CUT = T.cut - VIDEO_START;
/** índice do rastreamento = frame da gravação original */
const SRC0 = Math.round(HUMAN.in * 30);

/** transformação da "câmera" sobre a interface digital (aplicada ao palco inteiro) */
export const stageCamera = (f: number) => {
  if (f < ZOOM.from) return {transform: 'none', origin: '0 0', opacity: 1};
  const s0 = sphereAt(ZOOM.from);
  const S = {x: s0.x, y: s0.y};
  const t0 = trk(SRC0 + AT_CUT);
  const baseSize = sphereAt(ZOOM.to).size;
  const kEnd = (t0[2] * 2) / baseSize;
  const u = prog(f, ZOOM.from, ZOOM.to, EASE.inOut);
  const k = Math.exp(Math.log(kEnd) * u);
  // pivô do zoom: leva S até a esfera da gravação quando k = kEnd
  const C = {x: (t0[0] - kEnd * S.x) / (1 - kEnd), y: (t0[1] - kEnd * S.y) / (1 - kEnd)};
  // depois do corte, acompanha o rastreamento (câmera na mão)
  const i = f - VIDEO_START;
  let dx = 0;
  let dy = 0;
  let kr = 1;
  if (i > AT_CUT) {
    const ti = trk(SRC0 + i);
    dx = ti[0] - t0[0];
    dy = ti[1] - t0[1];
    kr = ti[2] / t0[2];
  }
  const opacity = interpolate(f, [T.cut - 2, T.cut + 10], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return {
    transform: `translate(${dx}px, ${dy}px) scale(${k * kr})`,
    origin: `${C.x}px ${C.y}px`,
    opacity,
  };
};

export const Scene06Revelacao: React.FC = () => {
  const f = useCurrentFrame(); // absoluto
  if (f < VIDEO_START || f > T.humanEnd) return null;
  const fadeIn = interpolate(f, [VIDEO_START, T.cut + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.soft});
  const fadeOut = interpolate(f, [T.humanEnd - sec(0.95), T.humanEnd], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.inOut});
  const lum = interpolate(f, [VIDEO_START, T.cut + 18], [1.3, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.out});
  const len = T.humanEnd - VIDEO_START;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: fadeIn * fadeOut}}>
      <Sequence from={VIDEO_START} durationInFrames={len + 1} layout="none">
        <OffthreadVideo
          src={HUMAN.src}
          trimBefore={Math.round(HUMAN.in * 30)}
          volume={(fr) =>
            HUMAN.ambienceVolume * interpolate(fr, [0, 20, len - 30, len], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
          }
          style={{
            width: 1080,
            height: 1920,
            objectFit: 'cover',
            // correção mínima de exposição/contraste — autenticidade preservada
            filter: `brightness(${lum}) contrast(1.04) saturate(1.03)`,
          }}
        />
      </Sequence>
    </div>
  );
};
