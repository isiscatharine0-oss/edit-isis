import React from 'react';
import { C, EASE_OUT, FONT, lerp, prog } from '../theme';
import { NoQuad, P, subquad } from './Camera';
import type { Painel } from '../data';

type Pt = [number, number];

/** quadriláteros da área branca dos painéis (px da imagem original) */
const QUADS: Record<string, { q: Pt[]; u0: number; v0: number; u1: number; v1: number; h: number }> = {
  // painel à esquerda (imagem 03): a cabeça do Capi cobre a borda direita
  '03': { q: [P(59, 389), P(572, 439), P(53, 799), P(566, 814)], u0: 0.05, v0: 0.05, u1: 0.86, v1: 0.94, h: 880 },
  // painel à direita (imagem 04): a mão do Capi cobre o canto inferior esquerdo
  '04': { q: [P(430, 494), P(892, 453), P(427, 819), P(892, 819)], u0: 0.06, v0: 0.06, u1: 0.95, v1: 0.94, h: 740 },
};

const Entra: React.FC<{ t: number; at: number; children: React.ReactNode; dy?: number; style?: React.CSSProperties }> = ({ t, at, children, dy = 28, style }) => {
  const a = prog(t, at - 0.05, at + 0.35, EASE_OUT);
  return <div style={{ opacity: a, transform: `translateY(${(1 - a) * dy}px) scale(${lerp(0.94, 1, a)})`, transformOrigin: 'left center', ...style }}>{children}</div>;
};

const Relogio: React.FC<{ s: number; cor: string }> = ({ s, cor }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={cor} strokeWidth={2.4} strokeLinecap="round">
    <circle cx="12" cy="12" r="9.5" />
    <path d="M12 6.5V12l3.5 2.2" />
  </svg>
);
const Cal: React.FC<{ s: number; cor: string }> = ({ s, cor }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={cor} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4.5" width="18" height="16" rx="2.5" />
    <path d="M3 9.5h18M8 2.5v4M16 2.5v4" />
  </svg>
);

export type TemposPainel = { nome: number; dias: number; p1: number; p2: number; sab: number | null; folgas: number };

export const PainelColab: React.FC<{ t: number; img: string; p: Painel; T: TemposPainel }> = ({ t, img, p, T }) => {
  const Q = QUADS[img];
  const W = 1000;
  const H = Q.h;
  const quad = subquad(Q.q, Q.u0, Q.v0, Q.u1, Q.v1);
  const k = img === '04' ? 0.9 : 1;
  const dir = img === '04'; // painel à direita: texto alinhado à direita (a mão do Capi fica no canto inferior esquerdo)
  const fNome = (p.nome.length > 8 ? 128 : 150) * k;
  const lin: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 16 * k, justifyContent: dir ? 'flex-end' : 'flex-start' };
  return (
    <NoQuad w={W} h={H} quad={quad}>
      <div style={{ width: W, height: H, fontFamily: FONT, color: C.graphite, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: dir ? 'flex-end' : 'flex-start', textAlign: dir ? 'right' : 'left', gap: 12 * k }}>
        <Entra t={t} at={T.nome - 0.15}>
          <span style={{ display: 'inline-block', background: C.red, color: C.white, fontWeight: 600, fontSize: 50 * k, letterSpacing: '0.08em', borderRadius: 999, padding: `${10 * k}px ${32 * k}px` }}>{p.setor}</span>
        </Entra>
        <Entra t={t} at={T.nome} dy={40}>
          <div style={{ fontWeight: 800, fontSize: fNome, lineHeight: 1, letterSpacing: '-0.01em' }}>{p.nome}</div>
        </Entra>
        <Entra t={t} at={T.dias}>
          <div style={{ ...lin, fontWeight: 500, fontSize: 66 * k }}>
            <Cal s={62 * k} cor={C.red} /> {p.dias}
          </div>
        </Entra>
        {[
          [p.p1, T.p1],
          [p.p2, T.p2],
        ].map(([txt, at], i) => (
          <Entra key={i} t={t} at={at as number}>
            <div style={{ ...lin, background: '#F1ECEC', borderRadius: 22 * k, padding: `${8 * k}px ${24 * k}px`, fontWeight: 700, fontSize: 80 * k, whiteSpace: 'nowrap' }}>
              <Relogio s={66 * k} cor={C.red} /> {txt as string}
            </div>
          </Entra>
        ))}
        {p.sab && T.sab !== null && (
          <Entra t={t} at={T.sab}>
            <div style={{ ...lin, fontSize: 72 * k, fontWeight: 700 }}>
              <span style={{ background: C.graphite, color: C.white, fontSize: 46 * k, fontWeight: 600, borderRadius: 14, padding: `${6 * k}px ${18 * k}px`, letterSpacing: '0.05em' }}>SÁBADO</span>
              {p.sab}
            </div>
          </Entra>
        )}
        <Entra t={t} at={T.folgas}>
          <div style={{ fontSize: 60 * k, fontWeight: 500, color: '#2F7D52' }}>
            <span style={{ fontWeight: 700 }}>Folgas:</span> {p.folgas}
          </div>
        </Entra>
      </div>
    </NoQuad>
  );
};
