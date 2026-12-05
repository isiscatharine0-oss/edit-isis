import React from 'react';
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile } from 'remotion';
import { FPS } from './theme';
import { S1Gancho } from './scenes/S1Gancho';
import { S2Acesso } from './scenes/S2Acesso';
import { S3Modalidades } from './scenes/S3Modalidades';
import { S4Cartas } from './scenes/S4Cartas';
import { S5Depoimentos } from './scenes/S5Depoimentos';
import { S6Cotacao } from './scenes/S6Cotacao';
import { S7WhatsApp } from './scenes/S7WhatsApp';
import { S8Encerramento } from './scenes/S8Encerramento';
import dur from '../public/audio/duracoes.json';

// Cenas: [início em s, duração em s, componente, faixa de narração, atraso da narração em s]
export const SCENES: [number, number, React.FC, keyof typeof dur, number][] = [
  [0.0, 6.6, S1Gancho, 'c1', 0.3],
  [6.6, 6.0, S2Acesso, 'c2', 0.4],
  [12.6, 8.4, S3Modalidades, 'c3', 0.3],
  [21.0, 10.0, S4Cartas, 'c4', 0.3],
  [31.0, 6.6, S5Depoimentos, 'c5', 0.2],
  [37.6, 10.4, S6Cotacao, 'c6', 0.2],
  [48.0, 6.4, S7WhatsApp, 'c7', 0.2],
  [54.4, 6.1, S8Encerramento, 'c8', 0.4],
];
export const TOTAL_S = 60.5;
export const TOTAL_FRAMES = Math.round(TOTAL_S * FPS);

const f = (s: number) => Math.round(s * FPS);

// Janelas de narração, para baixar a trilha enquanto a locução fala (ducking)
const VOICE = SCENES.map(([st, , , c, d]) => [st + d, st + d + dur[c]] as const);
function musicVolume(frame: number): number {
  const s = frame / FPS;
  let duck = 0;
  for (const [a, b] of VOICE) {
    duck = Math.max(duck, interpolate(s, [a - 0.25, a, b, b + 0.4], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  }
  const base = interpolate(duck, [0, 1], [0.42, 0.16]);
  const fadeOut = interpolate(s, [TOTAL_S - 1.2, TOTAL_S], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return base * fadeOut;
}

export const CapuaTutorial: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {SCENES.map(([st, d, Comp, c, delay], i) => (
        <Sequence key={i} from={f(st)} durationInFrames={f(st + d) - f(st)} name={`Cena ${i + 1}`}>
          <Comp />
          <Sequence from={f(delay)} layout="none" name={`Narração ${c}`}>
            <Audio src={staticFile(`audio/${c}.wav`)} volume={1} />
          </Sequence>
        </Sequence>
      ))}
      <Audio src={staticFile('audio/trilha.mp3')} volume={musicVolume} />
    </AbsoluteFill>
  );
};
