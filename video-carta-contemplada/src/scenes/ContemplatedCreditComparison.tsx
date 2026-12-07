import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, EASE, EASE_OUT, FONT, lerp, prog } from '../theme';
import { W } from '../data';
import { IcoCheck, IcoDocumento, IcoPessoa } from '../components/BrandAssets';
import { LightBg, Rise } from '../components/Motion';
import type { Cue } from '../components/SoundEffects';

const t0 = W('comparacao', 'carta');
const tPula = W('comparacao', 'pula');
const tEspera = W('comparacao', 'espera');
const tAdq = W('comparacao', 'adquirindo');
const tCota = W('comparacao', 'cota');
const tJa = W('comparacao', 'contemplada', 1);
const ini = W('comparacao', 'com');

const XS = [130, 320, 510, 700, 890];
const NOMES = [['CONTRATAÇÃO'], ['PARCELAS'], ['SORTEIO /', 'LANCE'], ['CONTEMPLAÇÃO'], ['CRÉDITO']];
const Y1 = 470;
const Y2 = 860;
const JUMP_A = tPula - 0.05;
const JUMP_B = tEspera + 0.2;

export const comparacaoCues: Cue[] = [
  { t: ini - 0.2, s: 'whoosh-curto', v: 0.35 },
  { t: JUMP_A, s: 'whoosh-longo', v: 0.45 },
  { t: JUMP_B, s: 'impacto-suave', v: 0.5 },
  { t: tEspera + 0.55, s: 'confirmacao', v: 0.35 },
  { t: tAdq + 0.1, s: 'documento', v: 0.45 },
  { t: tCota + 0.55, s: 'documento', v: 0.4 },
];

const Pin: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 -58 C -24 -58 -36 -40 -36 -23 C -36 3 0 20 0 20 C 0 20 36 3 36 -23 C 36 -40 24 -58 0 -58 Z" fill={C.red} stroke="#fff" strokeWidth={5} />
    <circle cy={-24} r={12} fill="#fff" />
  </g>
);

const Track: React.FC<{ y: number; t: number; at: number; done?: number[]; dim?: number[] }> = ({ y, t, at, done = [], dim = [] }) => {
  const draw = prog(t, at, at + 0.6, EASE);
  return (
    <>
      <line x1={XS[0]} y1={y} x2={lerp(XS[0], XS[4], draw)} y2={y} stroke={C.graphite} strokeWidth={14} strokeLinecap="round" />
      {XS.map((x, i) => {
        const on = prog(t, at + 0.1 * i, at + 0.1 * i + 0.3, EASE_OUT);
        const ok = done.includes(i);
        return (
          <g key={i} opacity={on * (dim.includes(i) ? 0.45 : 1)}>
            <circle cx={x} cy={y} r={26} fill={ok ? C.red : '#fff'} stroke={ok ? C.red : C.graphite} strokeWidth={6} />
            <text x={x} y={y + 70} textAnchor="middle" fontFamily="Montserrat" fontWeight={700} fontSize={22} fill={C.graphite}>
              {NOMES[i].map((l, k) => (
                <tspan key={k} x={x} dy={k ? 26 : 0}>
                  {l}
                </tspan>
              ))}
            </text>
          </g>
        );
      })}
    </>
  );
};

export const ContemplatedCreditComparison: React.FC<{ t: number }> = ({ t }) => {
  // caminho tradicional: marcador avança devagar e fica esperando na etapa 03
  const m1 = lerp(XS[0], XS[2], prog(t, ini + 0.4, t0 + 1.6, EASE));
  const wait = t > t0 + 1.6 ? 0.5 + 0.5 * Math.sin(t * 6) : 0;
  // caminho carta contemplada: salto por cima da espera
  const jp = prog(t, JUMP_A, JUMP_B, EASE);
  const preX = lerp(XS[0], XS[1], prog(t, t0 + 0.2, JUMP_A - 0.1, EASE));
  const m2x = t < JUMP_A ? preX : lerp(XS[1], XS[3], jp);
  const m2y = Y2 - (t < JUMP_A ? 0 : Math.sin(jp * Math.PI) * 130);
  const landed = t >= JUMP_B;
  const transf = prog(t, tAdq + 0.1, tCota + 0.4, EASE);
  const tIn = prog(t, tAdq - 0.4, tAdq, EASE_OUT);
  return (
    <AbsoluteFill>
      <LightBg t={t} />
      {/* títulos dos dois caminhos */}
      <div style={{ position: 'absolute', left: 80, top: 260, fontFamily: FONT }}>
        <Rise t={t} at={ini - 0.1} text="CONSÓRCIO TRADICIONAL" size={56} weight={800} color={C.graphite} align="left" />
      </div>
      <div style={{ position: 'absolute', left: 80, top: 600, fontFamily: FONT }}>
        <Rise t={t} at={t0} text="CARTA CONTEMPLADA" size={70} color={C.red} align="left" />
      </div>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        <Track y={Y1} t={t} at={ini} />
        <Track y={Y2} t={t} at={t0 + 0.1} done={landed ? [2, 3] : []} dim={landed ? [2] : []} />
        {/* espera no tradicional */}
        <g opacity={prog(t, ini + 0.3, ini + 0.6)}>
          <circle cx={m1} cy={Y1 - 30} r={40 + wait * 14} fill={C.red} opacity={0.12 * (t > t0 + 1.6 ? 1 : 0)} />
          <Pin x={m1} y={Y1 - 8} s={0.85} />
        </g>
        {/* arco do salto */}
        {t >= JUMP_A && (
          <path
            d={`M ${XS[1]} ${Y2 - 20} Q ${XS[2]} ${Y2 - 270} ${XS[3]} ${Y2 - 20}`}
            stroke={C.red}
            strokeWidth={5}
            strokeDasharray="4 16"
            strokeLinecap="round"
            fill="none"
            pathLength={1}
            opacity={0.7 * (1 - prog(t, tAdq, tAdq + 0.4))}
          />
        )}
        <g opacity={prog(t, t0 + 0.1, t0 + 0.4)}>
          <Pin x={m2x} y={m2y - 8} s={landed ? 1 + 0.12 * Math.sin(prog(t, JUMP_B, JUMP_B + 0.3) * Math.PI) : 1} />
        </g>
      </svg>
      {/* rótulo "pula a espera" */}
      <div
        style={{
          position: 'absolute',
          left: XS[2] - 160,
          top: Y2 + 128,
          width: 320,
          textAlign: 'center',
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 32,
          color: C.red,
          letterSpacing: '0.08em',
          opacity: prog(t, JUMP_A, JUMP_A + 0.2) * (1 - prog(t, tEspera + 0.3, tEspera + 0.5)),
        }}
      >
        SEM A ESPERA
      </div>
      {/* frase principal */}
      <div style={{ position: 'absolute', left: 60, right: 60, top: 1010, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20 }}>
        <div style={{ opacity: prog(t, tEspera + 0.5, tEspera + 0.8), transform: `scale(${lerp(0.5, 1, prog(t, tEspera + 0.5, tEspera + 0.8, EASE_OUT))})` }}>
          <div style={{ width: 84, height: 84, borderRadius: 42, background: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <IcoCheck s={56} sw={3} />
          </div>
        </div>
        <div>
          <Rise t={t} at={tEspera + 0.5} text="A CONTEMPLAÇÃO" size={62} weight={900} color={C.graphite} align="left" />
          <Rise t={t} at={tEspera + 0.7} text="JÁ ACONTECEU." size={62} weight={900} color={C.red} align="left" />
        </div>
      </div>
      {/* transferência da cota entre titulares */}
      <div style={{ position: 'absolute', left: 80, width: 880, top: 1150, height: 290, opacity: tIn, fontFamily: FONT }}>
        {[
          { x: 0, label: 'TITULAR ATUAL' },
          { x: 580, label: 'NOVO TITULAR' },
        ].map((p, i) => (
          <div key={i} style={{ position: 'absolute', left: p.x, top: 0, width: 300, textAlign: 'center' }}>
            <div style={{ width: 130, height: 130, borderRadius: 65, margin: '0 auto', background: i ? C.red : C.graphite, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <IcoPessoa s={74} sw={1.8} />
            </div>
            <div style={{ marginTop: 14, fontSize: 28, fontWeight: 800, color: C.graphite, letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>{p.label}</div>
          </div>
        ))}
        <div style={{ position: 'absolute', left: 280, right: 280, top: 64, height: 4, background: C.silver, borderRadius: 2 }} />
        <div
          style={{
            position: 'absolute',
            left: lerp(235, 525, transf),
            top: 4 - Math.sin(transf * Math.PI) * 40,
            width: 120,
            height: 120,
            borderRadius: 20,
            background: C.white,
            border: `4px solid ${C.red}`,
            boxShadow: '0 14px 30px rgba(0,0,0,.18)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <IcoDocumento s={54} cor={C.red} sw={2} />
          <div style={{ fontSize: 22, fontWeight: 900, color: C.red, marginTop: 2 }}>COTA</div>
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 226, textAlign: 'center', fontSize: 34, fontWeight: 700, color: '#555', opacity: prog(t, tJa - 0.2, tJa + 0.2) }}>
          transferência de uma cota <b style={{ color: C.red }}>já contemplada</b>
        </div>
      </div>
    </AbsoluteFill>
  );
};
