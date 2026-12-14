import { continueRender, delayRender, Easing, staticFile } from 'remotion';

export const FPS = 30;
export const W = 1080;
export const H = 1920;

export const C = {
  red: '#A70B17',
  redDeep: '#780812',
  redSoft: '#C4202D',
  graphite: '#212220',
  white: '#FFFFFF',
  off: '#FAF9F6',
  off2: '#EFECE6',
  gray: '#E8E8E8',
  silver: '#C5C7C9',
  /** verde suave — usado exclusivamente para dias de descanso */
  green: '#4FAF7A',
  greenSoft: '#E2F3E8',
};

export const FONT = "'Montserrat', sans-serif";

// Fontes locais (Montserrat 400/500/600/700/800), carregadas antes do primeiro frame.
const handle = delayRender('Carregando Montserrat');
Promise.all(
  [400, 500, 600, 700, 800, 900].map((w) =>
    new FontFace('Montserrat', `url(${staticFile(`assets/fonts/montserrat-${w}.woff2`)}) format('woff2')`, {
      weight: String(w),
    })
      .load()
      .then((f) => (document.fonts as unknown as { add: (x: FontFace) => void }).add(f)),
  ),
)
  .then(() => continueRender(handle))
  .catch((e) => {
    console.error(e);
    continueRender(handle);
  });

export const EASE = Easing.bezier(0.65, 0, 0.35, 1);
export const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_IN = Easing.bezier(0.7, 0, 0.84, 0);

/** Interpolação por keyframes em segundos: [[t, valor], ...] */
export function track(t: number, keys: [number, number][], easing: (x: number) => number = EASE): number {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i];
    const [t1, v1] = keys[i + 1];
    if (t <= t1) {
      const p = t1 === t0 ? 1 : (t - t0) / (t1 - t0);
      return v0 + (v1 - v0) * easing(Math.min(1, Math.max(0, p)));
    }
  }
  return keys[keys.length - 1][1];
}

/** 0→1 entre a e b (segundos), com easing */
export function prog(t: number, a: number, b: number, easing: (x: number) => number = EASE): number {
  if (t <= a) return 0;
  if (t >= b) return 1;
  return easing((t - a) / (b - a));
}

export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
