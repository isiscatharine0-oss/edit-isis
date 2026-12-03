import {continueRender, delayRender, staticFile} from 'remotion';

const FACES: [string, number, string][] = [
  ['Barlow Semi Condensed', 300, 'barlow-semi-condensed-latin-300-normal.woff2'],
  ['Barlow Semi Condensed', 400, 'barlow-semi-condensed-latin-400-normal.woff2'],
  ['Barlow Semi Condensed', 500, 'barlow-semi-condensed-latin-500-normal.woff2'],
  ['Barlow Semi Condensed', 600, 'barlow-semi-condensed-latin-600-normal.woff2'],
  ['Barlow Semi Condensed', 700, 'barlow-semi-condensed-latin-700-normal.woff2'],
  ['Barlow Semi Condensed', 800, 'barlow-semi-condensed-latin-800-normal.woff2'],
  ['Barlow Semi Condensed', 900, 'barlow-semi-condensed-latin-900-normal.woff2'],
  ['Barlow', 300, 'barlow-latin-300-normal.woff2'],
  ['Barlow', 400, 'barlow-latin-400-normal.woff2'],
  ['Barlow', 500, 'barlow-latin-500-normal.woff2'],
];

let loaded = false;
export const loadFonts = () => {
  if (loaded || typeof document === 'undefined') return;
  loaded = true;
  const handle = delayRender('Carregando Barlow');
  Promise.all(
    FACES.map(([family, weight, file]) => {
      const face = new FontFace(family, `url(${staticFile(`fonts/${file}`)}) format('woff2')`, {weight: String(weight)});
      return face.load().then((f) => document.fonts.add(f));
    }),
  )
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error(e);
      continueRender(handle);
    });
};
