import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, EASE, EASE_OUT, FONT, lerp, prog } from '../theme';
import { W } from '../data';
import { IcoCalendario, IcoCheck } from '../components/BrandAssets';
import { LightBg, Rise } from '../components/Motion';
import type { Cue } from '../components/SoundEffects';
import { getLength, getPointAtLength } from '@remotion/paths';

const tTrad = W('tradicional', 'consórcio');
const tComeca = W('tradicional', 'começa');
const tPagar = W('tradicional', 'pagar');
const tAguardar = W('tradicional', 'aguardar');
const tSorteado = W('tradicional', 'sorteado');
const tLance = W('tradicional', 'lance');
const tAcesso = W('tradicional', 'acesso');
const tCredito = W('tradicional', 'crédito');

/** Estrada em curvas: nós das etapas (coordenadas do vídeo). */
export const NODES = [
  { x: 205, y: 480 },
  { x: 290, y: 660 },
  { x: 200, y: 890 },
  { x: 285, y: 1165 },
  { x: 205, y: 1340 },
];

/** Curva suave (Catmull-Rom → Bézier) passando pelos pontos. */
export const smoothPath = (pts: { x: number; y: number }[]) => {
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C ${c1.x} ${c1.y} ${c2.x} ${c2.y} ${p2.x} ${p2.y}`;
  }
  return d;
};
export const ROAD = smoothPath([{ x: 250, y: 385 }, ...NODES, { x: 250, y: 1450 }]);
const ROAD_LEN = getLength(ROAD);
/** Comprimento do caminho até cada nó (por amostragem). */
const NODE_LEN = NODES.map((n) => {
  let best = 0;
  let bd = 1e9;
  for (let k = 0; k <= 600; k++) {
    const l = (ROAD_LEN * k) / 600;
    const p = getPointAtLength(ROAD, l)!;
    const d = (p.x - n.x) ** 2 + (p.y - n.y) ** 2;
    if (d < bd) {
      bd = d;
      best = l;
    }
  }
  return best;
});

const ETAPAS = [
  { n: '01', t: 'CONTRATAÇÃO', at: tComeca - 0.4 },
  { n: '02', t: 'PAGAMENTO DAS PARCELAS', at: tPagar - 0.1 },
  { n: '03', t: 'SORTEIO OU LANCE VENCEDOR', at: tAguardar },
  { n: '04', t: 'CONTEMPLAÇÃO', at: tAcesso - 0.35 },
  { n: '05', t: 'UTILIZAÇÃO DO CRÉDITO', at: tCredito - 0.1 },
];

export const tradicionalCues: Cue[] = [
  { t: tTrad - 0.2, s: 'whoosh-curto', v: 0.35 },
  ...ETAPAS.map((e) => ({ t: e.at, s: 'pop' as const, v: 0.35 })),
  { t: tPagar + 0.35, s: 'calendario', v: 0.45 },
  { t: tPagar + 0.85, s: 'calendario', v: 0.4 },
  { t: tPagar + 1.35, s: 'calendario', v: 0.35 },
  { t: tSorteado - 0.3, s: 'sorteio', v: 0.45 },
  { t: tSorteado + 0.75, s: 'clique', v: 0.5 },
  { t: tCredito + 0.2, s: 'confirmacao', v: 0.4 },
];

/** Posição do marcador: chega em cada nó quando a etapa entra; espera (oscila) na etapa 03. */
const markerIndex = (t: number) => {
  let k = 0;
  for (let i = 0; i < ETAPAS.length; i++) {
    if (t >= ETAPAS[i].at - 0.3) k = i + prog(t, ETAPAS[i].at - 0.3, ETAPAS[i].at + 0.15, EASE) - 1;
  }
  return Math.max(0, k);
};

const BOLAS = ['07', '23', '41', '15', '38', '52'];

export const TraditionalConsortiumTimeline: React.FC<{ t: number }> = ({ t }) => {
  const draw = prog(t, tTrad - 0.3, tComeca, EASE);
  const mi = markerIndex(t);
  const i0 = Math.floor(mi);
  const f = mi - i0;
  const L = lerp(NODE_LEN[Math.min(i0, 4)], NODE_LEN[Math.min(i0 + 1, 4)], f);
  const { x: mx, y: my } = getPointAtLength(ROAD, L)!;
  const espera = t > tAguardar && t < tAcesso - 0.35;
  const pulse = espera ? 0.5 + 0.5 * Math.sin(t * 7) : 0;
  return (
    <AbsoluteFill>
      <LightBg t={t} />
      <div style={{ position: 'absolute', left: 70, top: 150 }}>
        <Rise t={t} at={tTrad - 0.15} text="CONSÓRCIO" size={58} weight={700} color={C.graphite} align="left" ls={0.06} />
        <Rise t={t} at={tTrad + 0.15} text="TRADICIONAL" size={96} color={C.red} align="left" />
      </div>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        <path d={ROAD} stroke={C.graphite} strokeWidth={58} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${draw} 1`} />
        <path d={ROAD} stroke="#fff" strokeOpacity={0.85} strokeWidth={4} fill="none" strokeDasharray="18 22" opacity={draw >= 1 ? 1 : 0} />
        {NODES.map((n, i) => {
          const on = prog(t, ETAPAS[i].at - 0.1, ETAPAS[i].at + 0.25, EASE_OUT);
          return (
            <g key={i} opacity={0.35 + 0.65 * on}>
              <circle cx={n.x} cy={n.y} r={34} fill={on >= 1 && mi >= i ? C.red : '#fff'} stroke={C.red} strokeWidth={6} />
              <text x={n.x} y={n.y + 11} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={28} fill={on >= 1 && mi >= i ? '#fff' : C.red}>
                {ETAPAS[i].n}
              </text>
            </g>
          );
        })}
        {/* marcador */}
        <g transform={`translate(${mx} ${my - 4 - pulse * 10})`} opacity={prog(t, ETAPAS[0].at - 0.2, ETAPAS[0].at)}>
          <circle r={espera ? 52 + pulse * 10 : 0} fill={C.red} opacity={0.15} />
          <path d="M0 -62 C -26 -62 -40 -42 -40 -24 C -40 4 0 24 0 24 C 0 24 40 4 40 -24 C 40 -42 26 -62 0 -62 Z" fill={C.red} stroke="#fff" strokeWidth={5} />
          <circle cy={-26} r={13} fill="#fff" />
        </g>
      </svg>
      {/* rótulos das etapas */}
      {ETAPAS.map((e, i) => {
        const p = prog(t, e.at, e.at + 0.4, EASE_OUT);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 410,
              top: NODES[i].y - 62,
              width: 590,
              opacity: p,
              transform: `translateX(${(1 - p) * 60}px)`,
              fontFamily: FONT,
            }}
          >
            <div style={{ fontSize: 30, fontWeight: 800, color: C.red, letterSpacing: '0.14em' }}>ETAPA {e.n}</div>
            <div style={{ fontSize: 46, fontWeight: 800, color: C.graphite, lineHeight: 1.08, marginTop: 4 }}>{e.t}</div>
          </div>
        );
      })}
      {/* extras: calendários (etapa 02) */}
      <div style={{ position: 'absolute', left: 410, top: NODES[1].y + 86, display: 'flex', gap: 16 }}>
        {[0, 1, 2, 3].map((k) => {
          const p = prog(t, tPagar + 0.35 + k * 0.5, tPagar + 0.6 + k * 0.5, EASE_OUT);
          return (
            <div key={k} style={{ position: 'relative', opacity: p, transform: `scale(${lerp(0.6, 1, p)})` }}>
              <IcoCalendario s={56} cor={C.graphite} sw={1.8} />
              <div style={{ position: 'absolute', right: -6, bottom: -4, width: 26, height: 26, borderRadius: 13, background: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <IcoCheck s={18} sw={3.2} />
              </div>
            </div>
          );
        })}
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: C.silver, alignSelf: 'center', opacity: prog(t, tPagar + 2.2, tPagar + 2.5) }}>…</div>
      </div>
      {/* extras: números de sorteio (etapa 03) — um selecionado */}
      <div style={{ position: 'absolute', left: 410, top: NODES[2].y + 86, display: 'flex', gap: 10 }}>
        {BOLAS.map((n, k) => {
          const p = prog(t, tSorteado - 0.3 + k * 0.08, tSorteado - 0.05 + k * 0.08, EASE_OUT);
          const sel = k === 2 && t > tSorteado + 0.75;
          return (
            <div
              key={k}
              style={{
                width: 60,
                height: 60,
                borderRadius: 30,
                background: sel ? C.red : '#fff',
                border: `3px solid ${sel ? C.red : C.silver}`,
                color: sel ? '#fff' : C.graphite,
                fontFamily: FONT,
                fontWeight: 800,
                fontSize: 25,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                opacity: p * (sel || t < tSorteado + 0.75 ? 1 : 0.45),
                transform: `scale(${sel ? 1.15 : lerp(0.5, 1, p)})`,
              }}
            >
              {n}
            </div>
          );
        })}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 410,
          top: NODES[2].y + 156,
          fontFamily: FONT,
          fontSize: 26,
          fontWeight: 600,
          color: '#6b6d6a',
          opacity: prog(t, tLance, tLance + 0.3),
        }}
      >
        Lance vencedor, conforme as regras do grupo
      </div>
    </AbsoluteFill>
  );
};
