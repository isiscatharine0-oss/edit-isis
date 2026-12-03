/*
 * COREOGRAFIA DA ESFERA — posição, tamanho, energia e ritmo por frame,
 * ancorados nas falas (cue/word). Ajuste fino da "atuação" da personagem fica aqui.
 */
import {cue, DURATION, sec, T, word} from './timeline';
import {EASE, keys, prog, pulse} from '../lib/anim';
import {voiceLevel} from '../lib/voice';

// Layout compartilhado entre cenas 03–05 (acervo)
export const ARCHIVE = {
  sphereY: 330,
  sphereSize: 150,
  exploreScale: 0.75, // expansão em "explorar novas possibilidades"
  exploreOrigin: {x: 540, y: 900},
};

/**
 * "Câmera" do acervo: mantém a composição centralizada enquanto ela cresce.
 * offset: só a moldura principal (centralizada) -> com 2ª fileira | scale: expansão final.
 */
export const archiveCam = (f: number) => ({
  off: keys(f, [
    [cue('s3_ruas', 'start', -0.15), 210],
    [cue('s3_ruas', 'start', 0.75), 80],
    // expansão: sobe para liberar a faixa de legenda
    [cue('s4_explorar', 'start', -0.1), 80],
    [cue('s4_explorar', 'start', 1.1), -10],
  ]),
  scale: keys(f, [
    [cue('s4_explorar', 'start', -0.1), 1],
    [cue('s4_explorar', 'start', 1.1), ARCHIVE.exploreScale],
  ]),
});
/** y da esfera dentro do acervo (mesma transformação das molduras) */
const archiveSphereY = (f: number) => {
  const c = archiveCam(f);
  return ARCHIVE.exploreOrigin.y + (ARCHIVE.sphereY - ARCHIVE.exploreOrigin.y) * c.scale + c.off;
};

const HOME = {x: 540, y: 820, size: 540};
const LETTER = {x: 540, y: 660, size: 400}; // posição quando divide a tela com o lettering

// velocidade do fluido interno (1 = repouso falante)
const speedAt = (f: number) => {
  let s = 1;
  s *= keys(f, [
    [cue('s2_comando'), 1],
    [cue('s2_comando', 'start', 0.6), 1.35], // confiança/entusiasmo
    [cue('s2_comando', 'end', 0.1), 1.35],
    [cue('s2_quer', 'start', 0.1), 0.28], // reconsiderando
    [cue('s2_quase', 'end', 0.6), 0.32],
    [cue('s3_mas', 'start', 0.4), 1],
    [cue('s4_agora', 'start', 1.4), 1],
    [cue('s4_agora', 'start', 1.9), 1.55], // acelerar processos
    [cue('s4_explorar', 'end'), 1.4],
    [cue('s5_automatica', 'start', 0.2), 0.6], // reflexão
    [T.cut, 0.45],
  ]);
  return s;
};

// fase integrada (sem saltos quando a velocidade muda)
const PHASE: number[] = [];
{
  let acc = 0;
  for (let f = 0; f <= DURATION + 2; f++) {
    PHASE.push(acc);
    acc += (speedAt(f) * 1) / 30;
  }
}

// intensidade da reação à voz
const energyAt = (f: number) =>
  keys(f, [
    [0, 1],
    [cue('s2_comando', 'start', 0.4), 1.2],
    [cue('s2_comando', 'end', 0.2), 1.2],
    [cue('s2_quer'), 0.75],
    [cue('s3_mas'), 1],
    [cue('s5_automatica'), 0.65],
  ]);

export const sphereAt = (f: number) => {
  const born = cue('s1_oi', 'start', -1.15);
  const pense = word('s5_ideia', 'pense', -0.55);
  const kx: [number, number][] = [[0, HOME.x]];
  // y: fora do acervo por keyframes; dentro, acompanha a câmera do acervo
  const inA = cue('s3_mas', 'start', 0.15);
  const inB = cue('s3_mas', 'start', 1.35);
  const outA = cue('s5_automatica', 'start', 0.7);
  const outB = cue('s5_automatica', 'start', 1.9);
  let y: number;
  if (f < inA) y = keys(f, [[cue('s2_quer'), HOME.y], [cue('s2_quase', 'start', 0.15), LETTER.y]], EASE.inOut);
  else if (f < inB) y = LETTER.y + (archiveSphereY(f) - LETTER.y) * EASE.inOut((f - inA) / (inB - inA));
  else if (f < outA) y = archiveSphereY(f);
  else if (f < outB) y = archiveSphereY(f) + (HOME.y - archiveSphereY(f)) * EASE.inOut((f - outA) / (outB - outA));
  else y = keys(f, [[pense, HOME.y], [pense + sec(0.7), LETTER.y]], EASE.inOut);
  const ks: [number, number][] = [
    [born, HOME.size * 0.62],
    [born + sec(1.3), HOME.size],
    [cue('s2_quer'), HOME.size],
    [cue('s2_quase', 'start', 0.15), LETTER.size],
    [cue('s3_mas', 'start', 0.15), LETTER.size],
    [cue('s3_mas', 'start', 1.35), ARCHIVE.sphereSize],
    [cue('s4_explorar', 'start', -0.1), ARCHIVE.sphereSize],
    [cue('s4_explorar', 'start', 1.1), ARCHIVE.sphereSize * ARCHIVE.exploreScale],
    [cue('s5_automatica', 'start', 0.7), ARCHIVE.sphereSize * ARCHIVE.exploreScale],
    [cue('s5_automatica', 'start', 1.9), HOME.size * 0.92],
    [pense, HOME.size * 0.92],
    [pense + sec(0.7), LETTER.size],
  ];
  const lvl = voiceLevel(f) * energyAt(f);
  const emph =
    pulse(f, cue('s1_oi', 'start', 0.02), 0.07) +
    pulse(f, word('s2_comando', 'pronto', 0.05), 0.075) +
    pulse(f, cue('s3_telas', 'start', 0.5), 0.03) +
    pulse(f, word('s5_ideia', 'ideia'), 0.035) +
    pulse(f, word('s5_sentido', 'sentido'), 0.035);
  const breathe = 1 + 0.012 * Math.sin(PHASE[Math.min(f, PHASE.length - 1)] * 1.3); // repouso
  const size = keys(f, ks, EASE.inOut) * (1 + 0.045 * lvl + emph) * breathe;
  return {
    x: keys(f, kx),
    y,
    size,
    level: Math.min(1, lvl),
    swell: Math.max(0, emph * 6),
    phase: PHASE[Math.max(0, Math.min(f, PHASE.length - 1))],
    light: prog(f, born, born + sec(1.6), EASE.soft),
    opacity: prog(f, born, born + sec(0.9), EASE.soft),
  };
};
