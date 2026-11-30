import React from 'react';
import {useCurrentFrame} from 'remotion';
import {EDIT} from './timeline';
import {C, FONT, FPS, p} from './ui';

/**
 * Legendas sincronizadas: até 2 linhas, Archivo, branco com palavras estratégicas em amarelo.
 * Movimento só nas palavras-chave (leve "pop" no momento em que são ditas).
 * centerY: posição vertical (segue a divisória; em tela cheia fica abaixo do rosto).
 */
export const Captions: React.FC<{centerY: number}> = ({centerY}) => {
  const frame = useCurrentFrame();
  const now = frame / FPS;
  const cap = EDIT.captions.find((c) => now >= c.start && now < c.end);
  if (!cap) return null;
  const kIn = p(now, cap.start, 0.18);
  return (
    <div
      style={{
        position: 'absolute', left: 90, right: 150, top: centerY, transform: `translateY(-50%) translateY(${(1 - kIn) * 14}px)`,
        display: 'flex', justifyContent: 'center', opacity: kIn, pointerEvents: 'none',
      }}
    >
      <div
        style={{
          fontFamily: FONT, fontWeight: 900, fontSize: 56, lineHeight: 1.36, letterSpacing: -0.3, wordSpacing: 4, textAlign: 'center',
          color: C.white, maxWidth: 840, textWrap: 'balance' as never,
        }}
      >
        <span style={{background: C.graphite, padding: '4px 18px 6px', borderRadius: 14, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', boxShadow: '0 8px 24px rgba(0,0,0,0.25)'}}>
        {cap.words.map((w, i) => {
          const said = now >= w.s - 0.04;
          const k = p(now, w.s - 0.04, 0.22);
          const bump = w.hi ? 1 + Math.sin(k * Math.PI) * 0.12 : 1;
          return (
            <React.Fragment key={i}>
              <span
                style={{
                  display: 'inline-block',
                  color: w.hi && said ? C.yellow : C.white,
                  opacity: said ? 1 : 0.78,
                  transform: `scale(${bump})`,
                }}
              >
                {w.t}
              </span>{' '}
            </React.Fragment>
          );
        })}
        </span>
      </div>
    </div>
  );
};
