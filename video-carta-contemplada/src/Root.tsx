import React from 'react';
import { Composition } from 'remotion';
import { Video } from './Video';
import { DURACAO } from './data';
import { FPS, H, W as WIDTH } from './theme';

export const RemotionRoot: React.FC = () => (
  <Composition id="CartaContemplada" component={Video} durationInFrames={Math.round(DURACAO * FPS)} fps={FPS} width={WIDTH} height={H} />
);
