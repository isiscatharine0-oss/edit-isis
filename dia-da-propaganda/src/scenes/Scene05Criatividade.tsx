import React from 'react';
import {useCurrentFrame} from 'remotion';
import {KineticText} from '../components/KineticText';
import {COLORS, WEIGHT} from '../config/theme';
import {cue, word} from '../config/timeline';

/*
 * CENA 05 — A IMPORTÂNCIA DA CRIATIVIDADE HUMANA
 * O acervo se recolhe (ver Acervo.tsx: COLLAPSE), as linhas voltam à esfera,
 * a esfera retoma o centro com ondas mais calmas. Letterings sincronizados com a voz.
 */
export const Scene05Criatividade: React.FC = () => {
  const f = useCurrentFrame();
  const traga = word('s5_sentido', 'traga', -0.08);
  return (
    <>
      <KineticText
        frame={f}
        y={880}
        exitAt={traga - 5}
        exitDur={12}
        lineGap={-4}
        lines={[
          {text: 'Pense na', weight: WEIGHT.light, size: 128, tracking: 0.06, at: word('s5_ideia', 'pense', -0.06)},
          {text: 'Ideia', weight: WEIGHT.extraBold, size: 270, color: COLORS.yellow, tracking: 0.01, at: word('s5_ideia', 'ideia', -0.06)},
        ]}
      />
      <KineticText
        frame={f}
        y={880}
        exitAt={cue('s5_sentido', 'end', 0.05)}
        exitDur={16}
        lineGap={-4}
        lines={[
          {text: 'Traga', weight: WEIGHT.light, size: 128, tracking: 0.08, at: traga},
          {text: 'Sentido', weight: WEIGHT.extraBold, size: 228, color: COLORS.yellow, tracking: 0.01, at: word('s5_sentido', 'sentido', -0.06)},
        ]}
      />
    </>
  );
};
