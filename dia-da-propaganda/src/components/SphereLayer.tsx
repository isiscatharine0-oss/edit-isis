import React from 'react';
import {useCurrentFrame} from 'remotion';
import {sphereAt} from '../config/choreography';
import {Sphere} from './Sphere';

/** A personagem: esfera persistente das cenas 01 a 06 (estado vindo da coreografia). */
export const SphereLayer: React.FC = () => {
  const f = useCurrentFrame();
  const s = sphereAt(f);
  if (s.opacity <= 0) return null;
  return <Sphere {...s} />;
};
