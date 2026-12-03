import levels from '../data/voice-level.json';

const L = levels as number[];
/** Amplitude da narração (0..1) no frame — base da reação da esfera */
export const voiceLevel = (frame: number) => {
  const i = Math.max(0, Math.min(L.length - 1, Math.round(frame)));
  // pequena média para suavizar sem atrasar
  const a = L[Math.max(0, i - 1)] ?? 0;
  const b = L[i] ?? 0;
  const c = L[Math.min(L.length - 1, i + 1)] ?? 0;
  return a * 0.25 + b * 0.5 + c * 0.25;
};
