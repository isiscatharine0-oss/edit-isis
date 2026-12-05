import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { FPS, track } from '../theme';
import { SoftBackground, Stage } from '../components/Stage';
import { Browser, WEB_TOP } from '../components/Browser';
import { Highlight, PageView, Tap } from '../components/Page';
import { Caption, Chip, Sfx, StepTitle } from '../components/Text';
import { HOME_CHUNKS, SITE } from '../site';

// Estados reais capturados tecla a tecla (dados fictícios): ent-0..5 e form-0..25
const ENT_TYPE = 2.15;
const ENT_STEP = 0.2;
const TAP_NAME = 4.55;
const NAME_START = 4.75;
const CH = 0.085;
const NAME_LEN = 11; // "Ana Exemplo"
const TAP_PHONE = NAME_START + NAME_LEN * CH + 0.25;
const PHONE_START = TAP_PHONE + 0.2;
const PHONE_LEN = 11; // "75900000000"
const TAP_CHECK = PHONE_START + PHONE_LEN * CH + 0.25;

function formFrame(t: number): number {
  if (t < TAP_NAME) return 0;
  if (t < NAME_START) return 1;
  if (t < TAP_PHONE) return 1 + Math.min(NAME_LEN, Math.floor((t - NAME_START) / CH) + 1);
  if (t < PHONE_START) return 13;
  if (t < TAP_CHECK) return 13 + Math.min(PHONE_LEN, Math.floor((t - PHONE_START) / CH) + 1);
  return 25;
}

export const S6Cotacao: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const START = SITE.depoimentos + 40 + 560;
  const ENT_VIEW = SITE.entrada + 250;
  const scroll = track(t, [[0.1, START], [1.1, ENT_VIEW], [3.4, ENT_VIEW], [4.15, 2700]]);
  const entIdx = t < ENT_TYPE ? 0 : Math.min(5, Math.floor((t - ENT_TYPE) / ENT_STEP) + 1);
  const ff = formFrame(t);
  const inputScreenY = WEB_TOP + SITE.entInput.y + 28 - ENT_VIEW;
  const formScreenY = WEB_TOP + 3240 - 2700;

  const z = track(t, [[1.1, 1], [1.6, 2.0], [3.3, 2.0], [4.0, 1.3], [4.25, 1.3], [4.6, 2.0], [TAP_CHECK + 0.3, 2.0], [TAP_CHECK + 0.9, 1.45], [10.4, 1.5]]);
  const fy = track(t, [[1.1, 422], [1.6, inputScreenY], [3.3, inputScreenY], [4.0, 440], [4.25, 440], [4.6, formScreenY], [TAP_CHECK + 0.3, formScreenY], [TAP_CHECK + 0.9, 560]]);

  const entOverlay = t >= 1.9;
  return (
    <AbsoluteFill>
      <SoftBackground />
      <StepTitle t={t} n="05" title="Faça sua cotação" at={0.1} />
      <Stage z={z} fy={fy}>
        <Browser>
          <PageView chunks={HOME_CHUNKS} scroll={scroll} header wa>
            {entOverlay && (
              <Img
                src={staticFile(`site/typing/ent-${entIdx}.png`)}
                style={{ position: 'absolute', left: 0, top: SITE.entrada, width: 390, height: SITE.entStripH }}
              />
            )}
            {entOverlay && entIdx === 5 && (
              <Img
                src={staticFile(`site/typing/form-${ff}.png`)}
                style={{ position: 'absolute', left: SITE.formClip.x, top: SITE.formClip.y, width: SITE.formClip.w, height: SITE.formClip.h }}
              />
            )}
            <Tap t={t} x={195} y={SITE.entInput.y + 28} at={1.85} />
            <Highlight t={t} box={SITE.calcResult} at={3.75} out={4.4} pad={6} r={10} fill />
            <Tap t={t} x={160} y={SITE.nameField.y + 26} at={TAP_NAME} />
            <Tap t={t} x={160} y={SITE.phoneField.y + 26} at={TAP_PHONE} />
            <Tap t={t} x={SITE.checkbox.x + 6} y={SITE.checkbox.y + 6} at={TAP_CHECK} />
            <Highlight t={t} box={SITE.sendBtn} at={TAP_CHECK + 0.8} pad={5} r={30} />
          </PageView>
        </Browser>
      </Stage>
      <Caption t={t} text="Simples, rápido e sem compromisso." at={TAP_CHECK + 0.9} accent={[0, 1]} />
      <Chip t={t} text="Exemplo com dados fictícios · não enviado" at={4.6} top={1650} />

      <Sfx at={0.15} name="whoosh" volume={0.35} />
      <Sfx at={1.85} name="toque" />
      {[0, 1, 2, 3, 4].map((i) => (
        <Sfx key={'e' + i} at={ENT_TYPE + i * ENT_STEP} name="tecla" volume={0.3} />
      ))}
      <Sfx at={3.75} name="destaque" volume={0.28} />
      <Sfx at={TAP_NAME} name="toque" />
      {Array.from({ length: NAME_LEN }).map((_, i) => (
        <Sfx key={'n' + i} at={NAME_START + i * CH} name="tecla" volume={0.25} />
      ))}
      <Sfx at={TAP_PHONE} name="toque" />
      {Array.from({ length: PHONE_LEN }).map((_, i) => (
        <Sfx key={'p' + i} at={PHONE_START + i * CH} name="tecla" volume={0.25} />
      ))}
      <Sfx at={TAP_CHECK} name="toque" />
      <Sfx at={TAP_CHECK + 0.8} name="destaque" volume={0.28} />
    </AbsoluteFill>
  );
};
