import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, EASE_OUT, FONT, FPS, prog, track } from '../theme';
import { SoftBackground, Stage } from '../components/Stage';
import { Browser, WEB_TOP } from '../components/Browser';
import { Highlight, MenuPanel, PageView, Tap } from '../components/Page';
import { Caption, Sfx, StepTitle } from '../components/Text';
import { CARRO, HOME_CHUNKS, SITE } from '../site';

const CARRO_CHUNKS = [{ src: 'site/carro-top.png', y: 0, h: 1400 }];
const OBJ_SCROLL = 5885;

// Selos laterais Moto / Carro / Imóvel
const Tag: React.FC<{ t: number; at: number; label: string; i: number }> = ({ t, at, label, i }) => {
  const p = prog(t, at, at + 0.4, EASE_OUT);
  return (
    <div
      style={{
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: 40,
        color: i === 1 ? '#fff' : C.graphite,
        background: i === 1 ? C.red : '#fff',
        padding: '14px 34px',
        borderRadius: 40,
        opacity: p,
        transform: `translateY(${(1 - p) * 30}px) scale(${0.8 + 0.2 * p})`,
        boxShadow: '0 12px 30px rgba(0,0,0,.15)',
      }}
    >
      {label}
    </div>
  );
};

export const S3Modalidades: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const TAP_MENU = 0.95;
  const TAP_CONS = 2.0;
  const TAP_CARRO = 5.05;
  const NAV = TAP_CARRO + 0.4;

  const menu = t < TAP_CONS ? prog(t, TAP_MENU + 0.05, TAP_MENU + 0.4, EASE_OUT) : 1 - prog(t, TAP_CONS + 0.12, TAP_CONS + 0.35);
  const scroll = track(t, [[TAP_CONS + 0.25, 0], [TAP_CONS + 1.0, OBJ_SCROLL]]);
  const onCarro = t >= NAV;
  const carroScroll = track(t, [[NAV + 0.8, 0], [NAV + 2.6, 150]]);
  const progress = t >= TAP_CARRO + 0.05 && t < NAV + 0.3 ? prog(t, TAP_CARRO + 0.05, NAV + 0.3) : null;

  const z = track(t, [[0.15, 1], [0.7, 1.9], [1.25, 1.9], [1.6, 1.55], [TAP_CONS + 0.3, 1.55], [TAP_CONS + 0.95, 1], [4.2, 1.08], [4.6, 1.08], [5.0, 1.0], [NAV + 0.4, 1], [NAV + 1.0, 1.35], [8.4, 1.4]]);
  const fx = track(t, [[0.15, 195], [0.7, 300], [1.25, 300], [1.6, 195], [TAP_CONS + 0.3, 195], [NAV + 0.4, 195], [NAV + 1.0, 195]]);
  const fy = track(t, [[0.15, 422], [0.7, 150], [1.25, 150], [1.6, 300], [TAP_CONS + 0.3, 300], [TAP_CONS + 0.95, 422], [NAV + 0.4, 422], [NAV + 1.0, 360]]);

  const cards = SITE.objCards;
  return (
    <AbsoluteFill>
      <SoftBackground />
      <StepTitle t={t} n="02" title="Escolha seu consórcio" at={0.1} />
      <Stage z={z} fx={fx} fy={fy}>
        <Browser progress={progress}>
          {!onCarro ? (
            <PageView
              chunks={HOME_CHUNKS}
              scroll={scroll}
              header
              wa
              fixed={
                <>
                  <MenuPanel open={menu} />
                  {menu > 0.9 && <Highlight t={t} box={SITE.menuItems.consorcios} at={1.45} out={TAP_CONS + 0.1} pad={2} r={10} fill />}
                </>
              }
            >
              <Highlight t={t} box={cards[0]} at={2.95} out={4.85} r={18} />
              <Highlight t={t} box={cards[1]} at={3.35} out={4.85} r={18} />
              <Highlight t={t} box={cards[2]} at={3.8} out={4.85} r={18} />
              <Tap t={t} x={150} y={cards[1].y + 60} at={TAP_CARRO} />
            </PageView>
          ) : (
            <PageView chunks={CARRO_CHUNKS} scroll={carroScroll} header wa opacity={prog(t, NAV, NAV + 0.2)}>
              <Highlight t={t} box={CARRO.title} at={NAV + 1.0} out={8.0} r={14} pad={8} />
            </PageView>
          )}
        </Browser>
        <Tap t={t} x={SITE.menuBtn.x} y={WEB_TOP + SITE.menuBtn.y} at={TAP_MENU} />
        <Tap t={t} x={110} y={WEB_TOP + SITE.menuItems.consorcios.y + 25} at={TAP_CONS} />
      </Stage>

      <div style={{ position: 'absolute', left: 0, right: 0, top: 1730, display: 'flex', justifyContent: 'center', gap: 22, opacity: 1 - prog(t, 4.9, 5.2) }}>
        <Tag t={t} at={2.95} label="Moto" i={0} />
        <Tag t={t} at={3.35} label="Carro" i={1} />
        <Tag t={t} at={3.8} label="Imóvel" i={2} />
      </div>
      <Caption t={t} text="Conheça cada modalidade." at={NAV + 0.5} accent={[2]} />

      <Sfx at={TAP_MENU} name="toque" />
      <Sfx at={1.45} name="destaque" volume={0.25} />
      <Sfx at={TAP_CONS} name="toque" />
      <Sfx at={TAP_CONS + 0.25} name="whoosh" volume={0.35} />
      <Sfx at={2.95} name="destaque" volume={0.3} />
      <Sfx at={3.35} name="destaque" volume={0.3} />
      <Sfx at={3.8} name="destaque" volume={0.3} />
      <Sfx at={TAP_CARRO} name="toque" />
    </AbsoluteFill>
  );
};
