import React from 'react';
import {Audio, interpolate, Sequence, staticFile} from 'remotion';
import {AUDIO} from './config/media';
import {cue, NARRATION_SRC, sec, T, word} from './config/timeline';
import {ACERVO_CUES as A} from './scenes/Acervo';
import {voiceLevel} from './lib/voice';

/*
 * DIREÇÃO DE ÁUDIO
 * narração sempre em primeiro plano | trilha com "ducking" pela voz | efeitos sutis e pontuais
 * Áudios originais das campanhas: silenciados (ver CampaignFrame). Som ambiente da gravação
 * real: pontual, baixo (ver Scene06Revelacao).
 */
const MUSIC = 0.28;
const SFX: [string, number, number][] = [
  // [efeito, frame, volume]
  ['esfera-ativacao', cue('s1_oi', 'start', -1.2), 0.32],
  ['esfera-pulso', cue('s1_oi', 'start', -0.02), 0.28],
  ['traco', cue('s1_card', 'start', -0.1), 0.12],
  ['traco', cue('s1_texto', 'start', -0.1), 0.12],
  ['traco', cue('s1_video', 'start', -0.1), 0.12],
  ['traco', cue('s1_ideias', 'start', -0.1), 0.12],
  ['ondas', cue('s2_comando', 'start', 0.2), 0.14],
  ['esfera-pulso', word('s2_comando', 'pronto', 0.02), 0.26],
  ['lettering', word('s2_quase', 'quase', -0.06), 0.16],
  ['lettering', word('s2_quase', 'pronto', -0.06), 0.22],
  ['linhas-expansao', A.WIRES_AT - 4, 0.2],
  ['moldura', A.HERO_OPEN, 0.16],
  ['ondas', A.radio ? cue('s3_radio', 'start', -0.2) : 0, 0.12],
  ['troca', A.JORNAIS - 2, 0.12],
  ['troca', A.TV - 2, 0.12],
  ['troca', A.RUAS - 2, 0.12],
  ['moldura', A.RUAS + sec(0.35), 0.12],
  ['moldura', A.TELAS, 0.12],
  ['troca', A.E - 2, 0.15],
  ['troca', A.ACEL - 2, 0.1],
  ['linhas-expansao', A.EXPLORAR, 0.14],
  ['moldura', A.EXPLORAR + sec(0.55), 0.1],
  ['recolhimento', A.COLLAPSE - 2, 0.22],
  ['lettering', word('s5_ideia', 'pense', -0.06), 0.12],
  ['lettering', word('s5_ideia', 'ideia', -0.06), 0.18],
  ['lettering', word('s5_sentido', 'traga', -0.08), 0.12],
  ['lettering', word('s5_sentido', 'sentido', -0.06), 0.18],
  ['transicao-real', T.zoomOutStart, 0.3],
  ['lettering', T.humanEnd + sec(0.25), 0.1],
  ['assinatura', cue('s7_criado', 'start', -0.04), 0.26],
];

export const SoundDesign: React.FC = () => (
  <>
    <Audio src={staticFile(NARRATION_SRC)} volume={1} />
    <Audio
      src={AUDIO.music}
      volume={(f) => {
        const duck = 1 - 0.42 * Math.min(1, voiceLevel(f) * 1.3);
        const tail = interpolate(f, [T.end - 30, T.end], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return MUSIC * duck * tail;
      }}
    />
    {SFX.map(([name, at, vol], i) => (
      <Sequence key={i} from={Math.max(0, at)} durationInFrames={sec(4)} layout="none">
        <Audio src={AUDIO.sfx(name)} volume={vol} />
      </Sequence>
    ))}
  </>
);
