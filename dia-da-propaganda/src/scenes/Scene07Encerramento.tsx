import React from 'react';
import {Img, interpolate, useCurrentFrame} from 'remotion';
import {KineticText} from '../components/KineticText';
import {LOGO} from '../config/media';
import {staticFile} from 'remotion';
import {COLORS, WEIGHT} from '../config/theme';
import {cue, SCENES, sec, T} from '../config/timeline';
import {EASE, prog} from '../lib/anim';

/*
 * CENA 07 — ENCERRAMENTO INSTITUCIONAL
 * FELIZ DIA DA PROPAGANDA! -> FEITO POR IA, (fino) / CRIADO POR HUMANOS. (Black, amarelo)
 * -> logomarca original (quando fornecida em config/media.ts) -> fade out.
 */
export const Scene07Encerramento: React.FC = () => {
  const f = useCurrentFrame();
  if (f < SCENES.s7.from) return null;
  const start = SCENES.s7.from;
  const fade = interpolate(f, [T.end - sec(1.1), T.end - 2], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.inOut});
  const hasLogo = Boolean(LOGO.file);
  const logoAt = cue('s7_criado', 'end', 0.55);
  const lift = hasLogo ? prog(f, logoAt - 6, logoAt + 18, EASE.inOut) * 150 : 0;
  const ruleP = prog(f, start + sec(0.55), start + sec(1.15), EASE.inOut);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: fade}}>
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${-lift}px)`}}>
        <KineticText
          frame={f}
          y={790}
          enterDur={24}
          lines={[{text: 'Feliz Dia da Propaganda!', weight: WEIGHT.regular, size: 50, tracking: 0.16, font: 'text', at: start + sec(0.25)}]}
        />
        <div style={{position: 'absolute', top: 884, left: 540 - 40 * ruleP, width: 80 * ruleP, height: 3, background: COLORS.orange}} />
        <KineticText
          frame={f}
          y={944}
          lineGap={6}
          enterDur={22}
          lines={[
            {text: 'Feito por IA,', weight: WEIGHT.light, size: 92, tracking: 0.06, at: cue('s7_feito', 'start', -0.06)},
            {text: 'Criado por humanos.', weight: WEIGHT.black, size: 93, color: COLORS.yellow, tracking: 0.0, at: cue('s7_criado', 'start', -0.06)},
          ]}
        />
      </div>
      {hasLogo && (
        <Img
          src={staticFile(LOGO.file!)}
          style={{
            position: 'absolute',
            left: 540 - LOGO.widthPx / 2,
            top: 1180,
            width: LOGO.widthPx,
            opacity: prog(f, logoAt, logoAt + 18, EASE.soft),
          }}
        />
      )}
    </div>
  );
};
