import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Anna} from './Anna';
import {Captions} from './Captions';
import {DURATION_S, SCENES, SFX, SceneId, splitAt} from './timeline';
import {C, DotGrid, DoubleBar, FPS, H, W, lerp, p} from './ui';
import {CasoReal, Gate, Memo, OutrosCasos, SceneProps} from './scenes/Cases';
import {Agenda, Auditoria, Mentalidade, Orcamento, PessoaVsTec} from './scenes/Work';
import {Ano2027, Conta, IaCrucial, Niveis, Ralo} from './scenes/Money';

const COMPONENTS: Partial<Record<SceneId, React.FC<SceneProps>>> = {
  casoReal: CasoReal, memo: Memo, gate: Gate, outrosCasos: OutrosCasos, agenda: Agenda, auditoria: Auditoria,
  orcamento: Orcamento, mentalidade: Mentalidade, pessoaVsTec: PessoaVsTec, ralo: Ralo, conta: Conta,
  ano2027: Ano2027, iaCrucial: IaCrucial, niveis: Niveis,
};

const FADE = 0.2;

export const Main: React.FC = () => {
  const frame = useCurrentFrame();
  const now = frame / FPS;
  const split = splitAt(now);
  const fullness = Math.max(0, Math.min(1, 1 - split / 960));
  const cur = SCENES.find((s) => now >= s.start && now < s.end) ?? SCENES[SCENES.length - 1];

  // fundo do painel superior: grafite ou off-white (transição suave)
  const lightK = SCENES.reduce((acc, s) => {
    if (!s.light) return acc;
    return Math.max(acc, Math.min(p(now, s.start - 0.05, 0.25), 1 - p(now, s.end - 0.05, 0.25)));
  }, 0);
  const topBg = lightK > 0 ? `rgb(${lerp(20, 246, lightK)},${lerp(20, 243, lightK)},${lerp(20, 236, lightK)})` : C.graphite;

  return (
    <AbsoluteFill style={{background: C.graphite}}>
      <Anna top={split} height={H - split} fullness={fullness} />

      {/* Painel superior — narrativa visual */}
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: split, overflow: 'hidden', background: topBg}}>
        <DotGrid color={lightK > 0.5 ? '#141414' : '#FFFFFF'} opacity={lightK > 0.5 ? 0.06 : 0.06} shift={now * 6} />
        {SCENES.map((s, i) => {
          const Comp = COMPONENTS[s.id];
          if (!Comp) return null;
          if (now < s.start || now > s.end + FADE) return null;
          const out = 1 - p(now, s.end, FADE);
          return (
            <div key={i} style={{position: 'absolute', inset: 0, opacity: out, transform: `translateY(${-(1 - out) * 40}px)`}}>
              <Comp now={now} start={s.start} end={s.end} h={split} />
            </div>
          );
        })}
      </div>

      {/* Divisória: linha amarela + barras duplas */}
      {split > 4 && (
        <>
          <div style={{position: 'absolute', left: 0, top: split - 3, width: W, height: 6, background: C.yellow}} />
          <div style={{position: 'absolute', left: 70, top: split - 34, opacity: 1 - fullness}}>
            <DoubleBar w={0} />
          </div>
        </>
      )}

      {/* Em tela cheia: barras duplas discretas como assinatura */}
      <div style={{position: 'absolute', left: 70, top: 230, opacity: fullness * 0.95}}>
        <DoubleBar k={fullness} w={70} />
      </div>

      <Captions centerY={lerp(split, 1300, fullness)} />

      {/* ÁUDIO: voz tratada (principal) + trilha discreta + efeitos pontuais */}
      <Audio src={staticFile('audio/voice.wav')} volume={1} />
      <Audio
        src={staticFile('audio/trilha.wav')}
        volume={(f) =>
          interpolate(f / FPS, [0, 0.6, DURATION_S - 1.6, DURATION_S - 0.9, DURATION_S], [0.0, 0.085, 0.085, 0.16, 0.0], {
            extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
          })
        }
      />
      {SFX.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.at * FPS))} layout="none">
          <Audio src={staticFile(`audio/${s.src}.wav`)} volume={s.vol} />
        </Sequence>
      ))}
      {void cur}
    </AbsoluteFill>
  );
};
