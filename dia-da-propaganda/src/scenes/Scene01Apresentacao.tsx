import React from 'react';
import {useCurrentFrame} from 'remotion';
import {LineIcon} from '../components/LineIcons';
import {cue} from '../config/timeline';

/*
 * CENA 01 — APRESENTAÇÃO DA IA
 * A esfera (camada persistente, ver Main) nasce do preto e fala.
 * Aqui: elementos lineares que acompanham "criar um card", "formular um texto",
 * "montar um vídeo", "organizar ideias" — um de cada vez, ao redor da esfera.
 */
export const Scene01Apresentacao: React.FC = () => {
  const f = useCurrentFrame();
  const card = cue('s1_card', 'start', -0.08);
  const texto = cue('s1_texto', 'start', -0.08);
  const video = cue('s1_video', 'start', -0.08);
  const ideias = cue('s1_ideias', 'start', -0.08);
  return (
    <>
      <LineIcon name="card" x={236} y={500} frame={f} at={card} out={texto + 4} />
      <LineIcon name="texto" x={846} y={540} frame={f} at={texto} out={video + 4} />
      <LineIcon name="video" x={840} y={1262} frame={f} at={video} out={ideias + 4} />
      <LineIcon name="ideias" x={238} y={1250} frame={f} at={ideias} out={cue('s1_ideias', 'end', 0.45)} />
    </>
  );
};
