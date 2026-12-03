/*
 * Linha do tempo calculada a partir da NARRAÇÃO (src/data/narration.json).
 * Nenhum tempo de cena é fixo: tudo deriva das falas. Para a narração definitiva,
 * atualize os "start"/"end" das frases no JSON e o vídeo inteiro se reorganiza.
 */
import narration from '../data/narration.json';
import {VIDEO} from './theme';
import {HUMAN} from './media';

export const FPS = VIDEO.fps;
export type SegmentId = (typeof narration.segments)[number]['id'];
type Seg = {id: string; scene: number; text: string; start: number; end: number};
const SEGS = narration.segments as Seg[];
const byId = Object.fromEntries(SEGS.map((s) => [s.id, s])) as Record<string, Seg>;

export const NARRATION_SRC = narration.source;
export const sec = (s: number) => Math.round(s * FPS);
export const seg = (id: SegmentId) => byId[id];
/** frame em que a frase começa/termina (+ deslocamento em segundos) */
export const cue = (id: SegmentId, edge: 'start' | 'end' = 'start', offset = 0) => sec(byId[id][edge] + offset);
/**
 * Estimativa do início de uma palavra dentro da frase (proporcional aos caracteres).
 * Com a narração definitiva, troque por tempos exatos em WORD_OVERRIDES.
 */
export const WORD_OVERRIDES: Partial<Record<string, number>> = {};
export const word = (id: SegmentId, w: string, offset = 0) => {
  const key = `${id}:${w}`;
  if (WORD_OVERRIDES[key] !== undefined) return sec(WORD_OVERRIDES[key]! + offset);
  const s = byId[id];
  const i = s.text.toLowerCase().indexOf(w.toLowerCase());
  const p = i < 0 ? 0 : i / s.text.length;
  return sec(s.start + p * (s.end - s.start) + offset);
};

const N = narration.duration;
export const T = {
  // corte (match cut) da interface para a gravação real
  zoomOutStart: cue('s5_sentido', 'end', 0.2),
  cut: cue('s5_sentido', 'end', 1.75),
  get humanEnd() {
    return this.cut + sec(HUMAN.duration);
  },
  end: sec(N + 4.4),
};

export const SCENES = {
  s1: {from: 0, to: cue('s2_comando', 'start', -0.3)},
  s2: {from: cue('s2_comando', 'start', -0.3), to: cue('s3_mas', 'start', -0.3)},
  s3: {from: cue('s3_mas', 'start', -0.3), to: cue('s4_epoca', 'start', -0.25)},
  s4: {from: cue('s4_epoca', 'start', -0.25), to: cue('s5_automatica', 'start', -0.6)},
  s5: {from: cue('s5_automatica', 'start', -0.6), to: T.zoomOutStart},
  s6: {from: T.zoomOutStart, to: T.humanEnd},
  s7: {from: T.humanEnd, to: T.end},
};
export const DURATION = T.end;
