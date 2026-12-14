import React from 'react';
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { C, FPS } from './theme';
import { COLABS, DURACAO, FIM_NARRACAO, NARRACAO, tr } from './data';
import { CurveWipe } from './components/Motion';
import { AnimatedCaptions } from './components/AnimatedCaptions';
import { Capi, CapiKey } from './components/Capi';
import { Cue, SoundEffects } from './components/SoundEffects';
import { Abertura, aberturaCues } from './scenes/Abertura';
import { Colaborador, colabCues, ladoCapi, tempos } from './scenes/Colaborador';
import { Sabados, sabadosCues } from './scenes/Sabados';
import { Encerramento, encerramentoCues, encerramentoHops, tLogo } from './scenes/Encerramento';

/** Início visual de cada cena: no meio da pausa entre a fala anterior e a próxima (no máx. 0,5 s antes). */
const CENAS = NARRACAO.cenas;
const START: Record<string, number> = {};
CENAS.forEach((c, i) => {
  START[c.id] = i === 0 ? 0 : Math.max(CENAS[i - 1].fim + 0.05, c.inicio - 0.5);
});
const FIM: Record<string, number> = {};
CENAS.forEach((c, i) => {
  FIM[c.id] = i === CENAS.length - 1 ? DURACAO : START[CENAS[i + 1].id];
});

/** Troca de setor: cortina grafite. Dentro do mesmo setor: cortina vermelha. */
const corWipe = (id: string, i: number): string => {
  if (id === 'sabados') return C.graphite;
  if (id === 'encerramento') return C.red;
  const c = COLABS.find((x) => x.id === id)!;
  const prev = COLABS.find((x) => x.id === CENAS[i - 1].id);
  return !prev || prev.setor !== c.setor ? C.graphite : C.red;
};

/** Posições do Capi ao longo do vídeo (ele troca de lugar escondido atrás das cortinas). */
const CAPI_KEYS: CapiKey[] = (() => {
  const k: CapiKey[] = [];
  const add = (t: number, x: number, y: number, w: number) => k.push({ t, x, y, w });
  const data = tr('abertura', 'data').s;
  add(0, 290, 1950, 500);
  add(0.55, 290, 700, 500);
  add(data - 0.3, 290, 700, 500);
  add(data + 0.4, 20, 1010, 300);
  COLABS.forEach((c, i) => {
    const S = START[c.id];
    const T = tempos(c);
    const header = ladoCapi(i) === 'right' ? { x: 790, y: 150, w: 245 } : { x: 40, y: 150, w: 245 };
    const prev = k[k.length - 1];
    add(S - 0.3, prev.x, prev.y, prev.w);
    if (T.intro) {
      add(S + 0.05, 60, 880, 330);
      add(T.nome - 0.45, 60, 880, 330);
      add(T.nome + 0.15, header.x, header.y, header.w);
    } else {
      add(S + 0.05, header.x, header.y, header.w);
    }
  });
  const prev = k[k.length - 1];
  const sab = START['sabados'];
  add(sab - 0.3, prev.x, prev.y, prev.w);
  add(sab + 0.05, 40, 900, 380);
  const enc = START['encerramento'];
  add(enc - 0.3, 40, 900, 380);
  add(enc + 0.05, 340, 800, 400);
  add(tLogo - 0.2, 340, 800, 400);
  add(tLogo + 0.4, 370, 700, 340);
  return k;
})();

const HOPS = [tr('abertura', 'alo').s + 0.4, tr('abertura', 'bora').s + 0.2, ...COLABS.map((c) => tr(c.id, 'folga').s + 0.25), ...encerramentoHops];
const ATENCAO = [tr('sabados', 'atencao').s];

const CUES: Cue[] = [
  ...aberturaCues,
  ...COLABS.flatMap(colabCues),
  ...sabadosCues,
  ...encerramentoCues,
  ...CENAS.slice(1).map((c) => ({ t: START[c.id] - 0.3, s: 'whoosh-curto' as const, v: 0.32 })),
];

export const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  return (
    <AbsoluteFill style={{ background: C.off }}>
      {CENAS.map((c) => {
        const from = Math.round(START[c.id] * FPS);
        const to = Math.round(FIM[c.id] * FPS);
        const idx = COLABS.findIndex((x) => x.id === c.id);
        return (
          <Sequence key={c.id} from={from} durationInFrames={to - from} name={c.id}>
            {c.id === 'abertura' && <Abertura t={t} />}
            {idx >= 0 && <Colaborador t={t} c={COLABS[idx]} idx={idx} />}
            {c.id === 'sabados' && <Sabados t={t} />}
            {c.id === 'encerramento' && <Encerramento t={t} />}
          </Sequence>
        );
      })}
      <Capi t={t} keys={CAPI_KEYS} hops={HOPS} atencao={ATENCAO} />
      {CENAS.slice(1).map((c, i) => (
        <CurveWipe key={c.id} t={t} at={START[c.id] - 0.35} d={0.7} color={corWipe(c.id, i + 1)} />
      ))}
      <AnimatedCaptions t={t} y={() => 1580} />
      {/* Áudio */}
      <Audio src={staticFile('assets/audio/voiceover/narracao.wav')} volume={1} />
      <Audio
        src={staticFile('assets/audio/music/trilha.wav')}
        volume={(f) =>
          interpolate(f / FPS, [0, 0.3, 0.9, FIM_NARRACAO - 0.2, FIM_NARRACAO + 0.6, DURACAO], [0.45, 0.45, 0.15, 0.15, 0.42, 0.42], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        }
      />
      <SoundEffects cues={CUES} />
    </AbsoluteFill>
  );
};


