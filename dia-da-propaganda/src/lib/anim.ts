import {Easing, interpolate} from 'remotion';

// Curvas de movimento da peça (aceleração/desaceleração orgânicas)
export const EASE = {
  out: Easing.bezier(0.16, 1, 0.3, 1), // expo-out suave: entradas
  inOut: Easing.bezier(0.65, 0, 0.35, 1), // deslocamentos
  in: Easing.bezier(0.55, 0, 0.9, 0.4), // saídas
  soft: Easing.bezier(0.33, 0, 0.2, 1),
};

/** 0→1 entre frames a e b (clamp) com easing */
export const prog = (f: number, a: number, b: number, ease = EASE.out) =>
  interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** keyframes [frame, valor] com easing por trecho */
export const keys = (f: number, k: [number, number][], ease = EASE.inOut) => {
  if (f <= k[0][0]) return k[0][1];
  for (let i = 0; i < k.length - 1; i++) {
    const [f0, v0] = k[i];
    const [f1, v1] = k[i + 1];
    if (f <= f1) return mix(v0, v1, ease((f - f0) / Math.max(1, f1 - f0)));
  }
  return k[k.length - 1][1];
};

/** pulso amortecido (para ênfases da esfera) */
export const pulse = (f: number, at: number, amp = 1, decay = 5, freq = 11) => {
  const t = (f - at) / 30;
  if (t < 0) return 0;
  return amp * Math.exp(-t * decay) * Math.sin(t * freq) * (1 - Math.exp(-t * 40));
};
