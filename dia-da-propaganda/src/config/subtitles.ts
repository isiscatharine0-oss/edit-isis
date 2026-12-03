/*
 * LEGENDAS — geradas do texto oficial da narração (src/data/narration.json),
 * sincronizadas com cada frase. Frases longas são divididas em pontuação/palavras;
 * frases curtas e seguidas ("criar um card, formular um texto...") são agrupadas.
 */
import narration from '../data/narration.json';
import {sec} from './timeline';

export const SUBTITLE_STYLE = {
  maxChars: 58, // por legenda (até 2 linhas)
  bottom: 1488, // base da faixa (px) — acima da interface do Reels
  maxWidth: 880,
  fontSize: 44,
  // Na cena 07 o lettering já exibe exatamente a fala ("Feito por IA, criado por humanos.");
  // a legenda repetida fica oculta. Mude para false para exibi-la também.
  hideWhereLetteringRepeats: true,
};
const LETTERING_REPEATS = new Set(['s7_feito', 's7_criado']);

type Seg = {id: string; text: string; start: number; end: number};
export type Cue = {text: string; from: number; to: number};

// divide texto longo em pedaços de até maxChars, preferindo vírgula/reticências perto do meio
// não quebrar logo após palavras de ligação ("seus / recursos", "pra te / ajudar")
const WEAK = new Set(['a', 'o', 'as', 'os', 'e', 'de', 'da', 'do', 'das', 'dos', 'em', 'no', 'na', 'um', 'uma', 'que', 'para', 'pra', 'te', 'me', 'seus', 'suas', 'pelo', 'pela', 'eu', 'sou']);
const split = (text: string, max: number): string[] => {
  if (text.length <= max) return [text];
  const words = text.split(' ');
  let best = -1;
  let bestScore = Infinity;
  let acc = 0;
  for (let i = 0; i < words.length - 1; i++) {
    acc += words[i].length + 1;
    const punct = /[,;:!?…]$|\.\.\.$/.test(words[i]) ? 0.55 : 1;
    const weak = WEAK.has(words[i].toLowerCase()) ? 12 : 0;
    const score = Math.abs(acc - text.length / 2) * punct + weak;
    if (score < bestScore) {
      bestScore = score;
      best = i;
    }
  }
  const a = words.slice(0, best + 1).join(' ');
  const b = words.slice(best + 1).join(' ');
  return [...split(a, max), ...split(b, max)];
};

const build = (): Cue[] => {
  const segs = (narration.segments as Seg[]).filter((s) => !(SUBTITLE_STYLE.hideWhereLetteringRepeats && LETTERING_REPEATS.has(s.id)));
  // agrupa frases curtas e próximas
  const groups: Seg[] = [];
  for (const s of segs) {
    const g = groups[groups.length - 1];
    if (g && s.start - g.end < 0.3 && g.text.length + 1 + s.text.length <= SUBTITLE_STYLE.maxChars) {
      g.text = `${g.text} ${s.text}`;
      g.end = s.end;
    } else groups.push({...s});
  }
  const cues: Cue[] = [];
  for (const g of groups) {
    const parts = split(g.text, SUBTITLE_STYLE.maxChars);
    const total = parts.reduce((a, p) => a + p.length, 0);
    let t = g.start;
    for (const p of parts) {
      const d = ((g.end - g.start) * p.length) / total;
      cues.push({text: p, from: sec(t), to: sec(t + d)});
      t += d;
    }
  }
  // segura cada legenda até a próxima (máx. +0,6 s) para não piscar
  return cues.map((c, i) => ({...c, to: Math.min(cues[i + 1]?.from ?? Infinity, c.to + sec(0.6))}));
};

export const CUES = build();
