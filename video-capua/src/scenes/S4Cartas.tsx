import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE_OUT, FPS, prog, track } from '../theme';
import { SoftBackground, Stage } from '../components/Stage';
import { Browser, WEB_TOP } from '../components/Browser';
import { Highlight, MenuPanel, PageView, Tap } from '../components/Page';
import { Caption, Chip, Sfx, StepTitle } from '../components/Text';
import { CONT, SITE } from '../site';

const CARRO_CHUNKS = [{ src: 'site/carro-top.png', y: 0, h: 1400 }];
const CONT_TOP = [{ src: 'site/cont-top.png', y: 0, h: 844 }];
const CONT_LISTA = [{ src: 'site/cont-lista.jpg', y: 0, h: 2000 }];

export const S4Cartas: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const TAP_MENU = 0.6;
  const TAP_ITEM = 1.6;
  const NAV = TAP_ITEM + 0.45;
  const TAP_TAB = 3.0;
  const LISTA = TAP_TAB + 0.15;

  const menu = t < TAP_ITEM ? prog(t, TAP_MENU + 0.05, TAP_MENU + 0.4, EASE_OUT) : 1;
  const progress = t >= TAP_ITEM + 0.05 && t < NAV + 0.3 ? prog(t, TAP_ITEM + 0.05, NAV + 0.3) : null;
  const listScroll = track(t, [[6.0, 0], [7.4, 1010]]);

  const z = track(t, [[0.1, 1.4], [0.45, 1.9], [0.95, 1.9], [1.3, 1.55], [NAV, 1.55], [NAV + 0.3, 1.0], [2.35, 1.0], [2.75, 1.85], [LISTA + 0.2, 1.85], [3.75, 2.05], [5.75, 2.05], [6.3, 1.0], [7.5, 1.0], [8.0, 1.25], [10, 1.3]]);
  const fx = track(t, [[0.1, 195], [0.45, 300], [0.95, 300], [1.3, 195], [2.35, 195], [2.75, 222], [LISTA + 0.2, 222], [3.75, 190], [5.75, 190], [6.3, 195]]);
  const fy = track(t, [[0.1, 360], [0.45, 150], [0.95, 150], [1.3, 260], [NAV, 260], [NAV + 0.3, 422], [2.35, 422], [2.75, WEB_TOP + 307], [LISTA + 0.2, WEB_TOP + 307], [3.75, WEB_TOP + 470], [5.75, WEB_TOP + 470], [6.3, 422], [7.5, 422], [8.0, 520]]);

  let page: React.ReactNode;
  if (t < NAV) {
    page = (
      <PageView
        chunks={CARRO_CHUNKS}
        scroll={150}
        header
        wa
        fixed={
          <>
            <MenuPanel open={menu} />
            {menu > 0.9 && <Highlight t={t} box={SITE.menuItems.cartas} at={1.1} out={TAP_ITEM + 0.1} pad={2} r={10} fill />}
          </>
        }
      />
    );
  } else if (t < LISTA) {
    page = (
      <PageView chunks={CONT_TOP} scroll={0} opacity={prog(t, NAV, NAV + 0.2)}>
        <Highlight t={t} box={CONT.tabCartas} at={2.65} out={LISTA} pad={2} r={8} fill />
        <Tap t={t} x={CONT.tabCartas.x + 80} y={CONT.tabCartas.y + 22} at={TAP_TAB} />
      </PageView>
    );
  } else {
    page = (
      <PageView chunks={CONT_LISTA} scroll={listScroll}>
        <Highlight t={t} box={CONT.card1} at={3.7} out={5.7} pad={4} r={12} />
        <Highlight t={t} box={CONT.credito} at={4.15} out={5.7} pad={2} r={8} fill />
        <Highlight t={t} box={CONT.entrada} at={4.65} out={5.7} pad={2} r={8} fill />
        <Highlight t={t} box={CONT.parcelas} at={5.15} out={5.7} pad={2} r={8} fill />
        <Highlight t={t} box={CONT.tabela} at={7.5} out={9.7} pad={0} r={16} />
      </PageView>
    );
  }

  return (
    <AbsoluteFill>
      <SoftBackground />
      <StepTitle t={t} n="03" title="Cartas contempladas" at={0.1} />
      <Stage z={z} fx={fx} fy={fy}>
        <Browser progress={progress}>{page}</Browser>
        <Tap t={t} x={SITE.menuBtn.x} y={WEB_TOP + SITE.menuBtn.y} at={TAP_MENU} />
        <Tap t={t} x={130} y={WEB_TOP + SITE.menuItems.cartas.y + 25} at={TAP_ITEM} />
      </Stage>
      <Caption t={t} text="Conheça nossas cartas contempladas." at={1.0} accent={[2, 3]} />
      <Chip t={t} text="Sujeito à disponibilidade e aprovação da administradora" at={4.2} out={9.6} top={1650} />

      <Sfx at={TAP_MENU} name="toque" />
      <Sfx at={1.1} name="destaque" volume={0.25} />
      <Sfx at={TAP_ITEM} name="toque" />
      <Sfx at={TAP_TAB} name="toque" />
      <Sfx at={4.15} name="destaque" volume={0.28} />
      <Sfx at={4.65} name="destaque" volume={0.28} />
      <Sfx at={5.15} name="destaque" volume={0.28} />
      <Sfx at={6.0} name="whoosh" volume={0.3} />
    </AbsoluteFill>
  );
};
