import React from 'react';
import { C, EASE_OUT, FONT, prog } from '../theme';
import { NARRACAO, Palavra } from '../data';

type Bloco = { palavras: Palavra[]; s: number; e: number };

/** Agrupa a narração em blocos curtos (até 4 palavras / ~24 caracteres), quebrando na pontuação. */
const blocos: Bloco[] = (() => {
  const out: Bloco[] = [];
  for (const c of NARRACAO.cenas) {
    for (const tr of c.trechos) {
      let cur: Palavra[] = [];
      const fecha = () => {
        if (cur.length) out.push({ palavras: cur, s: cur[0].s, e: cur[cur.length - 1].e });
        cur = [];
      };
      tr.palavras.forEach((p, i) => {
        const len = cur.map((x) => x.w).join(' ').length + p.w.length;
        if (cur.length >= 4 || (cur.length >= 2 && len > 24)) fecha();
        cur.push(p);
        const resto = tr.palavras.length - i - 1;
        if (/[,.?!:]$/.test(p.w) && !(resto === 1)) fecha();
      });
      fecha();
    }
  }
  // cada bloco fica na tela até o início do próximo (sem buracos curtos)
  for (let i = 0; i < out.length - 1; i++) {
    const gap = out[i + 1].s - out[i].e;
    out[i].e = gap < 0.6 ? out[i + 1].s : out[i].e + 0.3;
  }
  out[out.length - 1].e += 0.8;
  return out;
})();

const limpa = (w: string) => w.replace(/[,.:]$/, '');

/**
 * Legendas sincronizadas palavra a palavra. y = topo do bloco (px). Ficam dentro da área segura
 * do Instagram (longe da faixa inferior e da coluna direita de botões).
 */
export const AnimatedCaptions: React.FC<{ t: number; y: (t: number) => number; hidden?: (t: number) => boolean }> = ({ t, y, hidden }) => {
  const b = blocos.find((x) => t >= x.s - 0.05 && t < x.e);
  if (!b || (hidden && hidden(t))) return null;
  const p = prog(t, b.s - 0.05, b.s + 0.15, EASE_OUT);
  return (
    <div
      style={{
        position: 'absolute',
        left: 70,
        width: 880,
        top: y(t),
        display: 'flex',
        justifyContent: 'center',
        zIndex: 40,
        opacity: p,
        transform: `translateY(${(1 - p) * 14}px)`,
      }}
    >
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 48,
          lineHeight: 1.25,
          color: C.white,
          background: 'rgba(33,34,32,.9)',
          borderRadius: 22,
          padding: '12px 22px',
          textAlign: 'center',
          boxShadow: '0 10px 30px rgba(0,0,0,.25)',
          maxWidth: 880,
        }}
      >
        {b.palavras.map((w, i) => {
          const dita = t >= w.s;
          const ativa = t >= w.s && t < w.e + 0.05;
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                margin: '0 6px',
                padding: '0 6px',
                borderRadius: 10,
                background: ativa ? C.red : 'transparent',
                opacity: dita ? 1 : 0.55,
              }}
            >
              {limpa(w.w)}
            </span>
          );
        })}
      </div>
    </div>
  );
};
