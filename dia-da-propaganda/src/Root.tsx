import React from 'react';
import {Composition} from 'remotion';
import {VIDEO} from './config/theme';
import {DURATION} from './config/timeline';
import {Main} from './Main';

export const RemotionRoot: React.FC = () => (
  <Composition id="DiaDaPropaganda" component={Main} durationInFrames={DURATION} fps={VIDEO.fps} width={VIDEO.width} height={VIDEO.height} />
);
