import React from 'react';
import { Composition } from 'remotion';
import { Video } from './Video';
import { DURACAO, FPS } from './data';

export const RemotionRoot: React.FC = () => (
  <Composition id="CapiAnimado" component={Video} durationInFrames={Math.round(DURACAO * FPS)} fps={FPS} width={1080} height={1920} />
);
