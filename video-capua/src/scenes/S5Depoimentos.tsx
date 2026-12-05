import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { FPS, prog, track } from '../theme';
import { SoftBackground, Stage } from '../components/Stage';
import { Browser, WEB_TOP } from '../components/Browser';
import { Highlight, PageView, Tap } from '../components/Page';
import { Caption, Chip, Sfx, StepTitle } from '../components/Text';
import { CONT, HOME_CHUNKS, SITE } from '../site';

const CONT_LISTA = [{ src: 'site/cont-lista.jpg', y: 0, h: 2000 }];

export const S5Depoimentos: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const TAP_BACK = 0.75;
  const NAV = TAP_BACK + 0.4;
  const DEP = SITE.depoimentos + 40; // título da seção logo abaixo do header
  const scroll = track(t, [[NAV + 0.15, 0], [NAV + 1.0, DEP], [2.6, DEP], [6.4, DEP + 560]]);
  const listScroll = track(t, [[0, 1010], [0.55, 0]]);
  const progress = t >= TAP_BACK + 0.05 && t < NAV + 0.3 ? prog(t, TAP_BACK + 0.05, NAV + 0.3) : null;
  const z = track(t, [[0, 1.3], [0.4, 1.0], [6.6, 1.0]]);
  const fy = track(t, [[0, 520], [0.4, 422]]);
  const c = SITE.depCards;

  return (
    <AbsoluteFill>
      <SoftBackground />
      <StepTitle t={t} n="04" title="Depoimentos" at={0.1} />
      <Stage z={z} fy={fy}>
        <Browser progress={progress}>
          {t < NAV ? (
            <PageView chunks={CONT_LISTA} scroll={listScroll}>
              <Tap t={t} x={195} y={CONT.voltar.y + 17} at={TAP_BACK} />
            </PageView>
          ) : (
            <PageView chunks={HOME_CHUNKS} scroll={scroll} header wa opacity={prog(t, NAV, NAV + 0.2)}>
              <Highlight t={t} box={c[0]} at={2.5} out={3.9} r={18} pad={4} />
              <Highlight t={t} box={c[1]} at={4.0} out={5.6} r={18} pad={4} />
              <Highlight t={t} box={c[2]} at={5.6} out={6.4} r={18} pad={4} />
            </PageView>
          )}
        </Browser>
      </Stage>
      <Caption t={t} text="Histórias reais. Grandes conquistas." at={1.6} accent={[2, 3]} />
      <Chip t={t} text="Avaliações publicadas no Google" at={2.4} top={1650} icon="★" />
      <Sfx at={TAP_BACK} name="toque" />
      <Sfx at={NAV + 0.15} name="whoosh" volume={0.35} />
      <Sfx at={2.5} name="destaque" volume={0.25} />
      <Sfx at={4.0} name="destaque" volume={0.25} />
    </AbsoluteFill>
  );
};
