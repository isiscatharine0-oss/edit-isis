import React from 'react';
import { Composition } from 'remotion';
import { CapuaTutorial, TOTAL_FRAMES } from './Video';
import { FPS, H, W } from './theme';

export const RemotionRoot: React.FC = () => (
  <Composition id="CapuaTutorial" component={CapuaTutorial} durationInFrames={TOTAL_FRAMES} fps={FPS} width={W} height={H} />
);
