import React from 'react';
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { C, FPS } from './theme';
import { cena, DURACAO, FIM_NARRACAO, W } from './data';
import { CurveWipe } from './components/Motion';
import { AnimatedCaptions } from './components/AnimatedCaptions';
import { SoundEffects } from './components/SoundEffects';
import { HookScene, hookCues } from './scenes/HookScene';
import { ContemplatedCreditIntro, introCues } from './scenes/ContemplatedCreditIntro';
import { FinancialExample, exemploCues } from './scenes/FinancialExample';
import { TraditionalConsortiumTimeline, tradicionalCues } from './scenes/TraditionalConsortiumTimeline';
import { ContemplatedCreditComparison, comparacaoCues } from './scenes/ContemplatedCreditComparison';
import { AcquisitionSteps, aquisicaoCues } from './scenes/AcquisitionSteps';
import { WebsiteNavigation, siteCues } from './scenes/WebsiteNavigation';
import { AvailableCreditCards, CARTAS_START, cartasCues } from './scenes/AvailableCreditCards';
import { CallToAction, ctaCues } from './scenes/CallToAction';

type SceneDef = { id: string; start: number; C: React.FC<{ t: number }>; wipe: string };

/** Linha do tempo: cada cena começa sincronizada com a narração (data/timestamps.json). */
export const SCENES: SceneDef[] = [
  { id: 'hook', start: 0, C: HookScene, wipe: C.red },
  { id: 'intro', start: cena('intro').inicio, C: ContemplatedCreditIntro, wipe: C.red },
  { id: 'exemplo', start: cena('exemplo').inicio, C: FinancialExample, wipe: C.graphite },
  { id: 'tradicional', start: cena('tradicional').inicio, C: TraditionalConsortiumTimeline, wipe: C.red },
  { id: 'comparacao', start: cena('comparacao').inicio, C: ContemplatedCreditComparison, wipe: C.red },
  { id: 'aquisicao', start: cena('aquisicao').inicio, C: AcquisitionSteps, wipe: C.graphite },
  { id: 'site', start: W('site', 'olha') - 0.45, C: WebsiteNavigation, wipe: C.graphite },
  { id: 'cartas', start: CARTAS_START, C: AvailableCreditCards, wipe: C.red },
  { id: 'cta', start: cena('cta').inicio - 0.35, C: CallToAction, wipe: C.graphite },
];

const CUES = [...hookCues, ...introCues, ...exemploCues, ...tradicionalCues, ...comparacaoCues, ...aquisicaoCues, ...siteCues, ...cartasCues, ...ctaCues];

const Cena: React.FC<{ def: SceneDef; from: number }> = ({ def, from }) => {
  const f = useCurrentFrame();
  const t = (f + from) / FPS;
  return <def.C t={t} />;
};

export const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const total = Math.round(DURACAO * FPS);
  return (
    <AbsoluteFill style={{ background: C.graphite }}>
      {SCENES.map((s, i) => {
        const from = Math.round(s.start * FPS);
        const to = i < SCENES.length - 1 ? Math.round(SCENES[i + 1].start * FPS) : total;
        return (
          <Sequence key={s.id} from={from} durationInFrames={to - from} name={s.id}>
            <Cena def={s} from={from} />
          </Sequence>
        );
      })}
      {SCENES.slice(1).map((s) => (
        <CurveWipe key={s.id} t={t} at={s.start - 0.35} d={0.7} color={s.wipe} />
      ))}
      <AnimatedCaptions t={t} y={() => 1490} />
      {/* Áudio */}
      <Audio src={staticFile('assets/audio/voiceover/locucao.wav')} volume={1} />
      <Audio
        src={staticFile('assets/audio/music/trilha.wav')}
        volume={(f) =>
          interpolate(f / FPS, [0, 0.12, 0.6, FIM_NARRACAO - 0.2, FIM_NARRACAO + 0.6, DURACAO], [0.5, 0.5, 0.17, 0.17, 0.42, 0.42], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        }
      />
      <SoundEffects cues={CUES} />
    </AbsoluteFill>
  );
};
