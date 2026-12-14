import React from 'react';
import { Audio, Sequence, staticFile } from 'remotion';
import { FPS } from '../theme';

export type Som =
  | 'whoosh-curto'
  | 'whoosh-longo'
  | 'impacto-suave'
  | 'bass-hit'
  | 'clique'
  | 'toque'
  | 'pop'
  | 'riser'
  | 'tick'
  | 'confirmacao'
  | 'documento'
  | 'calendario'
  | 'preenchimento'
  | 'sorteio'
  | 'notificacao'
  | 'assinatura'
  | 'comemoracao'
  | 'relogio';

export type Cue = { t: number; s: Som; v?: number };

/** Efeitos sonoros pontuais, cada um ligado a um evento visual da cena. */
export const SoundEffects: React.FC<{ cues: Cue[] }> = ({ cues }) => (
  <>
    {cues
      .filter((c) => c.t >= 0)
      .map((c, i) => (
        <Sequence key={i} from={Math.round(c.t * FPS)} durationInFrames={Math.round(3 * FPS)} layout="none">
          <Audio src={staticFile(`assets/audio/sfx/${c.s}.wav`)} volume={c.v ?? 0.5} />
        </Sequence>
      ))}
  </>
);

/** Sequência de tiques para contadores. */
export const ticks = (a: number, b: number, n: number, v = 0.25): Cue[] =>
  Array.from({ length: n }, (_, i) => ({ t: a + ((b - a) * i) / Math.max(1, n - 1), s: 'tick' as Som, v }));
