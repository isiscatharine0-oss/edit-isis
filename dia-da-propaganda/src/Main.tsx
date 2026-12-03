import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {SphereLayer} from './components/SphereLayer';
import {Subtitles} from './components/Subtitles';
import {COLORS} from './config/theme';
import {SCENES, T} from './config/timeline';
import {loadFonts} from './lib/fonts';
import {Acervo} from './scenes/Acervo';
import {Scene01Apresentacao} from './scenes/Scene01Apresentacao';
import {Scene02Promessa} from './scenes/Scene02Promessa';
import {Scene05Criatividade} from './scenes/Scene05Criatividade';
import {Scene06Revelacao, stageCamera} from './scenes/Scene06Revelacao';
import {Scene07Encerramento} from './scenes/Scene07Encerramento';
import {SoundDesign} from './SoundDesign';

loadFonts();

/*
 * Palco digital (cenas 01–05): interface autoral da Mercado.
 * Ordem de camadas: elementos de apoio -> lettering (atrás) -> ESFERA (frente).
 * Na cena 06 o palco inteiro recebe a "câmera" que se afasta (zoom out / match cut).
 */
const DigitalStage: React.FC = () => {
  const f = useCurrentFrame();
  const cam = stageCamera(f);
  if (cam.opacity <= 0) return null;
  return (
    <AbsoluteFill style={{transform: cam.transform, transformOrigin: cam.origin, opacity: cam.opacity}}>
      <AbsoluteFill style={{background: COLORS.black}} />
      {f < SCENES.s2.from + 2 && <Scene01Apresentacao />}
      {f >= SCENES.s2.from && f < SCENES.s3.to && <Scene02Promessa />}
      <Acervo />
      {f >= SCENES.s5.from && <Scene05Criatividade />}
      <SphereLayer />
    </AbsoluteFill>
  );
};

export const Main: React.FC = () => (
  <AbsoluteFill style={{background: COLORS.black}}>
    <Sequence durationInFrames={T.cut + 14} name="Cenas 01–05 · Interface IA (+ zoom out da 06)">
      <DigitalStage />
    </Sequence>
    <Scene06Revelacao />
    <Scene07Encerramento />
    <Subtitles />
    <SoundDesign />
  </AbsoluteFill>
);

