import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, EASE_OUT, FPS, prog, track } from '../theme';
import { SoftBackground, Stage } from '../components/Stage';
import { Browser } from '../components/Browser';
import { PageView, Tap } from '../components/Page';
import { Keyboard, keyCenter } from '../components/Keyboard';
import { Caption, Sfx, StepTitle } from '../components/Text';
import { HOME_CHUNKS } from '../site';

const URL = 'capuaconsorcios.com.br';
const TYPE_START = 1.35;
const TYPE_STEP = 0.095;
const GO = TYPE_START + URL.length * TYPE_STEP + 0.2; // toque em "Ir"

export const S2Acesso: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const reveal = prog(t, 0, 0.7, EASE_OUT);

  const editing = t >= 0.9 && t < GO + 0.05;
  const nTyped = Math.max(0, Math.min(URL.length, Math.floor((t - TYPE_START) / TYPE_STEP) + 1));
  const typed = t < TYPE_START ? '' : URL.slice(0, nTyped);
  const selected = editing && t < TYPE_START;
  const kIdx = Math.floor((t - TYPE_START) / TYPE_STEP);
  const inKey = t >= TYPE_START && kIdx < URL.length && (t - TYPE_START) % TYPE_STEP < 0.07;
  const pressed = inKey ? URL[kIdx] : t >= GO && t < GO + 0.12 ? 'go' : null;
  const kb = t < GO ? prog(t, 0.95, 1.25, EASE_OUT) : 1 - prog(t, GO + 0.1, GO + 0.4);
  const progress = t >= GO ? prog(t, GO, GO + 0.85) : null;
  const loaded = t >= GO + 0.45;
  const pageOpacity = !editing && !loaded && t > GO ? 0 : loaded ? prog(t, GO + 0.45, GO + 0.65) : 1;

  const z = track(t, [[0.2, 1], [0.8, 2.05], [1.2, 2.05], [1.75, 1.16], [GO + 0.5, 1.16], [GO + 1.2, 1]]);
  const fy = track(t, [[0.2, 422], [0.8, 73], [1.2, 73], [1.75, 430], [GO + 0.5, 430], [GO + 1.2, 422]]);
  const fx = track(t, [[0.2, 195], [0.8, 195]]);

  return (
    <AbsoluteFill style={{ background: C.red }}>
      <AbsoluteFill style={{ clipPath: `circle(${reveal * 1300}px at 540px 1015px)` }}>
        <SoftBackground />
      </AbsoluteFill>
      <StepTitle t={t} n="01" title="Acesse o site" at={0.35} />
      <Stage z={z} fx={fx} fy={fy}>
        <Browser editing={editing} typed={typed} selected={selected} caretOn={Math.floor(t * 2.2) % 2 === 0 || (t > TYPE_START && t < GO)} progress={progress}>
          <PageView chunks={HOME_CHUNKS} scroll={0} header wa opacity={pageOpacity} />
          {editing && <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,.25)' }} />}
        </Browser>
        <Keyboard show={kb} pressed={pressed} />
        <Tap t={t} x={195} y={73} at={0.95} />
        <Tap t={t} x={keyCenter('go').x} y={keyCenter('go').y} at={GO} />
      </Stage>
      <Caption t={t} text="Tudo na palma da sua mão." at={GO + 0.6} accent={[2, 3, 4, 5]} />

      <Sfx at={0.95} name="toque" />
      {URL.split('').map((_, i) => (
        <Sfx key={i} at={TYPE_START + i * TYPE_STEP} name="tecla" volume={0.28} />
      ))}
      <Sfx at={GO} name="toque" />
      <Sfx at={GO + 0.6} name="destaque" volume={0.3} />
    </AbsoluteFill>
  );
};
