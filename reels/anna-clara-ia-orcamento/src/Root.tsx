import React from 'react';
import {Composition, continueRender, delayRender, staticFile} from 'remotion';
import {Main} from './Main';
import {DURATION_S} from './timeline';
import {FPS, H, W} from './ui';

const weights = [400, 500, 700, 900];
const handle = delayRender('Carregando fonte Archivo');
Promise.all(
  weights.flatMap((w) =>
    ['latin', 'latin-ext'].map((sub) => {
      const f = new FontFace('Archivo', `url(${staticFile(`fonts/archivo-${sub}-${w}-normal.woff2`)}) format('woff2')`, {weight: String(w)});
      return f.load().then((ff) => document.fonts.add(ff));
    }),
  ),
)
  .then(() => continueRender(handle))
  .catch((e) => {
    console.error(e);
    continueRender(handle);
  });

export const Root: React.FC = () => (
  <Composition id="AnnaReels" component={Main} durationInFrames={Math.round(DURATION_S * FPS)} fps={FPS} width={W} height={H} />
);
