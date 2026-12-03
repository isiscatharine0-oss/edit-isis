import React from 'react';
import {useCurrentFrame} from 'remotion';
import {KineticText} from '../components/KineticText';
import {COLORS, WEIGHT} from '../config/theme';
import {cue, word} from '../config/timeline';

/*
 * CENA 02 — A PROMESSA DA TECNOLOGIA
 * Esfera mais intensa na promessa, pulso em "pronto!", desaceleração em "Quer dizer..."
 * (ver config/choreography). Lettering QUASE / PRONTO numa camada POSTERIOR à esfera.
 */
export const Scene02Promessa: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <KineticText
      frame={f}
      y={842}
      exitAt={cue('s3_mas', 'start', 0.05)}
      lineGap={-6}
      enterDur={22}
      lines={[
        {text: 'Quase', weight: WEIGHT.light, size: 150, color: COLORS.offWhite, tracking: 0.08, at: word('s2_quase', 'quase', -0.06)},
        {text: 'Pronto', weight: WEIGHT.black, size: 262, color: COLORS.yellow, tracking: 0.0, at: word('s2_quase', 'pronto', -0.06)},
      ]}
    />
  );
};
