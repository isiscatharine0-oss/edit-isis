import React from 'react';
import { Composition } from 'remotion';
import { Cena01, DUR_C01, FPS } from './Cena01';

export const RemotionRoot: React.FC = () => (
  <Composition id="CapiAnimado" component={Cena01} durationInFrames={Math.round(DUR_C01 * FPS)} fps={FPS} width={1080} height={1920} />
);
