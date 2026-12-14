import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, EASE, EASE_OUT, FONT, lerp, prog, track } from './theme';
import { Rise } from './components/Motion';
import { P } from './components/Camera';
import { PainelColab, TemposPainel } from './components/PainelColab';
import { fimFala, Linha, Wpref } from './data';
import type { Cue } from './components/SoundEffects';

export type Cam = { s: number; fx: number; fy: number };
export type Direcao = {
  cam: (t: number) => Cam;
  /** elementos presos à imagem (acompanham a câmera) */
  cena?: (t: number) => React.ReactNode;
  /** letterings na tela */
  hud?: (t: number) => React.ReactNode;
  cues: Cue[];
};

const K = (t: number, keys: [number, number][]) => track(t, keys, EASE);

// ---------- elementos comuns ----------
const Faixa: React.FC<{ t: number; at: number; top: number; children: React.ReactNode }> = ({ t, at, top, children }) => {
  const a = prog(t, at - 0.05, at + 0.35, EASE_OUT);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center', opacity: a, transform: `translateY(${(1 - a) * 36}px) scale(${lerp(0.9, 1, a)})` }}>
      {children}
    </div>
  );
};
const Pilula: React.FC<{ children: React.ReactNode; bg?: string; cor?: string; size?: number; peso?: number }> = ({ children, bg = C.red, cor = C.white, size = 46, peso = 700 }) => (
  <div style={{ background: bg, color: cor, fontFamily: FONT, fontWeight: peso, fontSize: size, borderRadius: 999, padding: `${size * 0.3}px ${size * 0.8}px`, boxShadow: '0 14px 30px rgba(0,0,0,.3)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 16 }}>
    {children}
  </div>
);
const Sombra: React.FC<{ t: number; at: number; de?: 'topo' | 'base' }> = ({ t, at, de = 'topo' }) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      background:
        de === 'topo'
          ? 'linear-gradient(180deg, rgba(33,34,32,.8) 0%, rgba(33,34,32,.4) 20%, rgba(33,34,32,0) 33%)'
          : 'linear-gradient(0deg, rgba(33,34,32,.85) 0%, rgba(33,34,32,.45) 20%, rgba(33,34,32,0) 36%)',
      opacity: prog(t, at - 0.3, at + 0.3),
    }}
  />
);
const Ponto: React.FC<{ cor: string }> = ({ cor }) => <span style={{ width: 22, height: 22, borderRadius: 11, background: cor, display: 'inline-block' }} />;

/** brilho sobre os quadradinhos do calendário (px da imagem original) */
const Quadradinhos: React.FC<{
  t: number;
  quads: [number, number, number, number][];
  acende: (i: number) => number;
  cor?: (i: number) => string;
  pulso?: number;
}> = ({ t, quads, acende, cor, pulso }) => (
  <>
    {quads.map(([x0, y0, x1, y1], i) => {
      const at = acende(i);
      const a = prog(t, at, at + 0.25, EASE_OUT);
      const p = pulso === undefined ? 0 : Math.max(0, Math.sin(Math.min(1, Math.max(0, (t - pulso - i * 0.05) / 0.5)) * Math.PI));
      const verde = cor ? cor(i) === 'verde' : i >= 5;
      const [X0, Y0] = P(x0, y0);
      const [X1, Y1] = P(x1, y1);
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: X0,
            top: Y0,
            width: X1 - X0,
            height: Y1 - Y0,
            borderRadius: 12,
            background: verde ? 'rgba(170,255,120,.5)' : 'rgba(255,130,130,.42)',
            boxShadow: `0 0 ${16 + 24 * p}px ${5 + 8 * p}px ${verde ? 'rgba(120,255,90,.55)' : 'rgba(255,60,60,.55)'}`,
            mixBlendMode: 'screen',
            opacity: a * (1 - 0.45 * prog(t, at + 1.2, at + 2)) + 0.4 * p,
          }}
        />
      );
    })}
  </>
);

// quadradinhos da imagem 01 e da imagem 02 (x0, y0, x1, y1)
const Q01: [number, number, number, number][] = [380, 447, 515, 585, 655, 728, 802].map((x, i) => [x, 627, [442, 510, 578, 648, 722, 797, 870][i], 701]);
const Q02X = [
  [468, 520],
  [524, 579],
  [584, 638],
  [642, 698],
  [702, 759],
  [764, 821],
  [826, 884],
];
const Q02: [number, number, number, number][] = Q02X.map(([a, b]) => {
  const k = (a - 468) / (884 - 468);
  return [a, lerp(594, 576, k), b, lerp(654, 640, k)];
});

/** ponteiro de segundos girando sobre um relógio da imagem */
const Ponteiro: React.FC<{ t: number; cx: number; cy: number; r: number; vel?: number }> = ({ t, cx, cy, r, vel = 60 }) => {
  const [X, Y] = P(cx, cy);
  const R = r * 1.148;
  const a = ((t * vel) % 360) * (Math.PI / 180);
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      <line x1={X} y1={Y} x2={X + Math.sin(a) * R} y2={Y - Math.cos(a) * R} stroke={C.red} strokeWidth={5} strokeLinecap="round" />
      <circle cx={X} cy={Y} r={9} fill={C.red} />
    </svg>
  );
};

// ---------- cenas ----------
const c01 = (l: Linha): Direcao => {
  const corte = l.planos[1].ini;
  const tDez = l.W('dezesseis');
  const tNova = l.W('nova');
  return {
    cam: (t) =>
      t < corte
        ? {
            s: K(t, [
              [l.S, 1.0],
              [l.W('tudo') - 0.2, 1.08],
              [l.W('novidade') - 0.3, 1.08],
              [l.W('novidade') + 0.4, 1.32],
              [corte, 1.36],
            ]),
            fx: 540,
            fy: K(t, [
              [l.S, 1000],
              [l.W('novidade') - 0.3, 900],
              [l.W('novidade') + 0.4, 760],
            ]),
          }
        : {
            s: K(t, [
              [corte, 1.4],
              [tDez - 0.4, 1.3],
              [tDez + 0.6, 1.0],
              [tNova - 0.2, 1.0],
              [l.S + l.dur, 1.06],
            ]),
            fx: K(t, [
              [corte, 300],
              [tDez - 0.4, 320],
              [tDez + 0.6, 540],
            ]),
            fy: K(t, [
              [corte, 820],
              [tDez - 0.4, 820],
              [tDez + 0.6, 960],
            ]),
          },
    cena: (t) => (t >= corte ? <Quadradinhos t={t} quads={Q01} acende={(i) => tDez + 0.3 + i * 0.16} pulso={tNova} /> : null),
    hud: (t) => (
      <>
        <Sombra t={t} at={tDez} />
        <div style={{ position: 'absolute', left: 60, right: 60, top: 150, textAlign: 'center', filter: 'drop-shadow(0 6px 18px rgba(0,0,0,.45))' }}>
          <Rise t={t} at={tNova - 0.1} text="NOVA JORNADA" size={104} weight={800} color={C.white} />
          <Rise t={t} at={l.W('jornada') - 0.05} text="DE TRABALHO" size={72} weight={700} color={C.white} />
        </div>
        <Faixa t={t} at={tDez} top={405}>
          <Pilula>A partir de 16/12/2026</Pilula>
        </Faixa>
      </>
    ),
    cues: [
      { t: l.S + 0.2, s: 'whoosh-longo', v: 0.35 },
      { t: l.W('fala,'), s: 'comemoracao', v: 0.35 },
      { t: l.W('novidade'), s: 'riser', v: 0.25 },
      { t: corte - 0.15, s: 'whoosh-curto', v: 0.4 },
      { t: tDez, s: 'pop', v: 0.45 },
      ...Q01.map((_, i) => ({ t: tDez + 0.3 + i * 0.16, s: 'clique' as const, v: 0.26 })),
      { t: tNova - 0.1, s: 'impacto-suave', v: 0.5 },
    ],
  };
};

const c02 = (l: Linha): Direcao => {
  const tEsc = l.W('escala');
  const t42 = l.W('quarenta');
  const t5 = l.W('cinco', 1);
  const t2 = l.W('dois', 1);
  const tVem = l.W('vem');
  return {
    cam: (t) => ({
      s: K(t, [
        [l.S, 1.25],
        [tEsc - 0.3, 1.18],
        [tEsc + 0.6, 1.02],
        [tVem - 0.2, 1.02],
        [l.S + l.dur, 1.2],
      ]),
      fx: K(t, [
        [l.S, 380],
        [tEsc + 0.6, 560],
        [tVem - 0.2, 560],
        [l.S + l.dur, 360],
      ]),
      fy: K(t, [
        [l.S, 900],
        [tEsc + 0.6, 960],
        [tVem - 0.2, 960],
        [l.S + l.dur, 850],
      ]),
    }),
    cena: (t) => (
      <>
        <Quadradinhos t={t} quads={Q02} acende={(i) => (i < 5 ? t5 + i * 0.14 : t2 + (i - 5) * 0.18)} pulso={tVem - 0.6} />
        <Ponteiro t={t} cx={729} cy={939} r={92} />
      </>
    ),
    hud: (t) => (
      <>
        <Sombra t={t} at={tEsc} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', filter: 'drop-shadow(0 6px 18px rgba(0,0,0,.5))' }}>
          <Rise t={t} at={tEsc - 0.05} text="ESCALA" size={70} weight={700} color={C.white} />
          <Rise t={t} at={tEsc + 0.2} text="5×2" size={170} weight={800} color={C.white} />
        </div>
        <Sombra t={t} at={t42} de="base" />
        <div style={{ position: 'absolute', left: 60, right: 60, top: 1440, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
          {[
            [t5, <><Ponto cor={C.red} /> 5 dias de trabalho</>],
            [t2, <><Ponto cor="#5FD16A" /> 2 dias de folga</>],
            [t42, <>42 horas semanais</>],
          ].map(([at, txt], i) => {
            const a = prog(t, (at as number) - 0.05, (at as number) + 0.35, EASE_OUT);
            return (
              <div key={i} style={{ opacity: a, transform: `translateX(${(1 - a) * -80}px)` }}>
                <Pilula bg={i === 2 ? C.white : C.red} cor={i === 2 ? C.red : C.white} size={48}>
                  {txt as React.ReactNode}
                </Pilula>
              </div>
            );
          })}
        </div>
      </>
    ),
    cues: [
      { t: tEsc, s: 'impacto-suave', v: 0.5 },
      { t: t42, s: 'pop', v: 0.45 },
      ...[0, 1, 2, 3, 4].map((i) => ({ t: t5 + i * 0.14, s: 'clique' as const, v: 0.26 })),
      { t: t2, s: 'confirmacao', v: 0.4 },
      { t: tVem, s: 'whoosh-curto', v: 0.3 },
    ],
  };
};

const colab = (l: Linha, idx: number): Direcao => {
  const p = l.def.painel!;
  const esq = l.def.img === '03'; // painel à esquerda
  const tn = Wpref(l, p.nome.slice(0, 4));
  const das = l.fala.palavras.filter((x) => x.w.toLowerCase() === 'das').map((x) => l.S + l.OFF + x.s);
  const tAos = l.fala.palavras.find((x) => x.w === 'Aos');
  const dias = l.fala.palavras.find((x) => /^(segunda|terça)$/i.test(x.w));
  const fim = fimFala(l);
  const T: TemposPainel = {
    nome: tn,
    dias: dias ? l.S + l.OFF + dias.s : tn + 0.6,
    p1: das[0],
    p2: das[1] ?? das[0] + 1.2,
    sab: tAos ? l.S + l.OFF + tAos.s : null,
    folgas: fim + 0.1,
  };
  // centro do painel e do rosto (px do vídeo)
  const painel = esq ? P(312, 600) : P(660, 640);
  const rosto = esq ? P(725, 690) : P(240, 690);
  const v = idx % 4;
  const s0 = [1.45, 1.25, 1.35, 1.15][v];
  const fim0 = l.S + l.dur;
  const mx = (a: number, b: number, k: number) => a + (b - a) * k;
  return {
    cam: (t) => {
      // começa perto do Capi (nome), abre para o painel nos horários, termina com leve aproximação
      const k = K(t, [
        [l.S, 0],
        [tn + 0.3, 0],
        [T.dias + 0.2, 1],
      ]);
      const s = K(t, [
        [l.S, s0],
        [tn + 0.3, s0 - 0.05],
        [T.dias + 0.2, 1.22],
        [fim, 1.24],
        [fim0, 1.3],
      ]);
      const fx = mx(rosto[0], painel[0] * 0.66 + rosto[0] * 0.34, k);
      const fy = mx(rosto[1] + 80, painel[1] + 40, k);
      return { s, fx, fy };
    },
    cena: (t) => <PainelColab t={t} img={l.def.img} p={p} T={T} />,
    cues: [
      { t: tn - 0.1, s: 'pop', v: 0.45 },
      { t: T.dias, s: 'tick', v: 0.35 },
      { t: T.p1, s: 'clique', v: 0.35 },
      { t: T.p2, s: 'clique', v: 0.35 },
      ...(T.sab ? [{ t: T.sab, s: 'calendario' as const, v: 0.4 }] : []),
      { t: T.folgas, s: 'confirmacao', v: 0.38 },
    ],
  };
};

const c16 = (l: Linha): Direcao => {
  const tSeg = l.W('segunda');
  const tSab = l.W('sábados');
  const tTer = l.W('terça');
  const tDom = l.W('domingos', 0, tTer - l.S - l.OFF);
  const DIAS = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'];
  const troca = tTer + 0.2;
  return {
    cam: (t) => ({
      s: K(t, [
        [l.S, 1.1],
        [tSeg, 1.02],
        [l.S + l.dur, 1.08],
      ]),
      fx: K(t, [
        [l.S, 600],
        [tSeg, 600],
        [l.S + l.dur, 620],
      ]),
      fy: 900,
    }),
    cena: (t) => (
      <>
        {Q02.map(([x0, y0, x1, y1], i) => {
          const folgaA = i >= 5;
          const folgaB = i === 0 || i === 6;
          const k = prog(t, troca + i * 0.06, troca + i * 0.06 + 0.3, EASE);
          const verde = k < 0.5 ? folgaA : folgaB;
          const flip = Math.abs(Math.cos(k * Math.PI));
          const [X0, Y0] = P(x0, y0);
          const [X1, Y1] = P(x1, y1);
          const a = prog(t, l.S + 0.1, l.S + 0.4);
          return (
            <React.Fragment key={i}>
              <div
                style={{
                  position: 'absolute',
                  left: X0 - 1,
                  top: Y0 - 1,
                  width: X1 - X0 + 2,
                  height: Y1 - Y0 + 2,
                  borderRadius: 12,
                  opacity: a,
                  transform: `scaleX(${flip})`,
                  background: verde ? 'linear-gradient(180deg,#7BE04A,#4CB52A)' : 'linear-gradient(180deg,#E5121E,#B90A14)',
                  boxShadow: 'inset 0 -6px 8px rgba(0,0,0,.18), inset 0 4px 6px rgba(255,255,255,.35)',
                }}
              />
              <div style={{ position: 'absolute', left: X0, width: X1 - X0, top: Y0 - 50, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 24, color: C.graphite, opacity: a }}>
                {DIAS[i]}
              </div>
            </React.Fragment>
          );
        })}
        <Ponteiro t={t} cx={729} cy={939} r={92} />
      </>
    ),
    hud: (t) => (
      <>
        <Sombra t={t} at={tSeg} de="base" />
        <div style={{ position: 'absolute', left: 50, right: 50, top: 1400, display: 'flex', flexDirection: 'column', gap: 26 }}>
          {[
            ['SEGUNDA A SEXTA', 'Folgas: sábado e domingo', tSeg, tSab],
            ['TERÇA A SÁBADO', 'Folgas: domingo e segunda', tTer, tDom],
          ].map(([a, b, at, at2], i) => {
            const k = prog(t, (at as number) - 0.05, (at as number) + 0.35, EASE_OUT);
            const k2 = prog(t, (at2 as number) - 0.05, (at2 as number) + 0.35, EASE_OUT);
            const ativo = i === 0 ? t < troca : t >= troca;
            return (
              <div key={i} style={{ opacity: k * (ativo ? 1 : 0.55), transform: `translateY(${(1 - k) * 30}px)`, background: C.white, borderRadius: 26, padding: '18px 30px', boxShadow: '0 14px 30px rgba(0,0,0,.3)', fontFamily: FONT, borderLeft: `14px solid ${ativo ? C.red : C.gray}` }}>
                <div style={{ fontWeight: 800, fontSize: 54, color: C.graphite }}>{a}</div>
                <div style={{ fontWeight: 500, fontSize: 40, color: '#2F7D52', opacity: k2 }}>{b}</div>
              </div>
            );
          })}
        </div>
      </>
    ),
    cues: [
      { t: tSeg, s: 'pop', v: 0.4 },
      { t: tSab, s: 'confirmacao', v: 0.35 },
      { t: tTer, s: 'pop', v: 0.4 },
      ...Q02.map((_, i) => ({ t: troca + i * 0.06, s: 'clique' as const, v: 0.22 })),
      { t: tDom, s: 'confirmacao', v: 0.35 },
    ],
  };
};

const c17 = (l: Linha): Direcao => {
  const tAt = l.W('atenção,');
  const tQ = l.W('quinze');
  const tAlt = l.W('alternados');
  const [CX, CY] = P(702, 533);
  const R = 195 * 1.148;
  return {
    cam: (t) => ({
      s: K(t, [
        [l.S, 1.0],
        [tAt - 0.2, 1.0],
        [tAt + 0.3, 1.38],
        [tAt + 1.6, 1.38],
        [tQ - 0.5, 1.05],
        [l.S + l.dur, 1.08],
      ]),
      fx: K(t, [
        [l.S, 540],
        [tAt + 0.3, 330],
        [tAt + 1.6, 330],
        [tQ - 0.5, 560],
      ]),
      fy: K(t, [
        [l.S, 900],
        [tAt + 0.3, 760],
        [tAt + 1.6, 760],
        [tQ - 0.5, 860],
      ]),
    }),
    cena: (t) => {
      // a área vermelha (um quarto) é coberta e revelada em sentido horário enquanto ele fala dos 15 minutos
      const k = prog(t, tQ, tQ + 1.4, EASE);
      const ang = 90 * k;
      const a0 = (ang - 90) * (Math.PI / 180);
      const xa = CX + R * Math.cos(a0);
      const ya = CY + R * Math.sin(a0);
      const cobre = `M ${CX} ${CY} L ${xa} ${ya} A ${R} ${R} 0 0 1 ${CX + R} ${CY} Z`;
      const [mx, my] = P(814, 449);
      return (
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
          {k < 1 && <path d={cobre} fill="#EFEAEA" />}
          {k < 1 && (
            <>
              <line x1={CX} y1={CY - R * 0.93} x2={CX} y2={CY - R * 0.79} stroke="#2a2a2a" strokeWidth={11} strokeLinecap="round" />
              <line x1={CX + R * 0.79} y1={CY} x2={CX + R * 0.93} y2={CY} stroke="#2a2a2a" strokeWidth={11} strokeLinecap="round" />
              <line x1={CX} y1={CY} x2={mx} y2={my} stroke="#2a2a2a" strokeWidth={15} strokeLinecap="round" />
              <circle cx={CX} cy={CY} r={17} fill={C.red} />
            </>
          )}
          {k > 0 && k < 1 && <line x1={CX} y1={CY} x2={xa} y2={ya} stroke={C.white} strokeWidth={6} />}
        </svg>
      );
    },
    hud: (t) => (
      <>
        <Sombra t={t} at={tAt} de="base" />
        <Faixa t={t} at={tAt} top={1420}>
          <Pilula bg={C.graphite} size={44}>AOS SÁBADOS</Pilula>
        </Faixa>
        <Faixa t={t} at={tQ} top={1530}>
          <Pilula size={60} peso={800}>15 MINUTOS DE PAUSA</Pilula>
        </Faixa>
        <Faixa t={t} at={tAlt} top={1660}>
          <Pilula bg={C.white} cor={C.graphite} size={42} peso={500}>Em horários alternados</Pilula>
        </Faixa>
      </>
    ),
    cues: [
      { t: tAt, s: 'notificacao', v: 0.5 },
      { t: tQ, s: 'relogio', v: 0.5 },
      { t: tQ + 1.4, s: 'confirmacao', v: 0.35 },
      { t: tAlt, s: 'clique', v: 0.35 },
    ],
  };
};

const c18 = (l: Linha): Direcao => {
  const tM = l.W('mudança');
  const itens: [string, number][] = [
    ['Descanso', l.W('descansar,')],
    ['Saúde', l.W('saúde,')],
    ['Família', l.W('família')],
    ['Lazer', l.W('viver')],
  ];
  const tQ = l.W('queremos');
  return {
    cam: (t) => ({
      s: K(t, [
        [l.S, 1.3],
        [tQ - 0.3, 1.15],
        [tQ + 1.2, 1.0],
        [l.S + l.dur, 1.05],
      ]),
      fx: K(t, [
        [l.S, 470],
        [l.S + l.dur, 540],
      ]),
      fy: K(t, [
        [l.S, 620],
        [tQ + 1.2, 900],
      ]),
    }),
    hud: (t) => (
      <>
        <Sombra t={t} at={tM} />
        <div style={{ position: 'absolute', left: 40, right: 40, top: 140, textAlign: 'center', filter: 'drop-shadow(0 6px 18px rgba(0,0,0,.55))' }}>
          <Rise t={t} at={l.W('tempo') - 0.1} text="MAIS TEMPO" size={110} weight={800} color={C.white} />
          <Rise t={t} at={l.W('tempo') + 0.15} text="PARA VOCÊ" size={78} weight={700} color={C.white} />
        </div>
        <Sombra t={t} at={itens[0][1]} de="base" />
        <div style={{ position: 'absolute', left: 30, right: 30, top: 1640, display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap' }}>
          {itens.map(([txt, at], i) => {
            const a = prog(t, at - 0.05, at + 0.3, EASE_OUT);
            return (
              <div key={i} style={{ opacity: a, transform: `scale(${lerp(0.6, 1, a)})` }}>
                <Pilula bg={i % 2 ? C.white : C.red} cor={i % 2 ? C.red : C.white} size={40}>
                  {txt}
                </Pilula>
              </div>
            );
          })}
        </div>
      </>
    ),
    cues: [...itens.map(([, at]) => ({ t: at, s: 'pop' as const, v: 0.4 })), { t: l.W('tempo'), s: 'whoosh-curto', v: 0.3 }],
  };
};

const c19 = (l: Linha): Direcao => {
  const tFim = fimFala(l);
  const tLogo = l.S + 0.4;
  const tSuc = l.W('sucesso.');
  return {
    cam: (t) => ({
      s: K(t, [
        [l.S, 1.0],
        [l.W('afinal,') - 0.2, 1.0],
        [l.W('afinal,') + 0.5, 1.25],
        [l.W('abraço') - 0.4, 1.25],
        [l.W('abraço'), 1.0],
      ]),
      fx: 540,
      fy: K(t, [
        [l.S, 960],
        [l.W('afinal,') + 0.5, 900],
        [l.W('abraço'), 960],
      ]),
    }),
    hud: (t) => {
      const a = prog(t, tLogo, tLogo + 0.6, EASE_OUT) * (1 - prog(t, l.W('afinal,') - 0.2, l.W('afinal,') + 0.1)) + prog(t, l.W('abraço') - 0.2, l.W('abraço') + 0.4, EASE_OUT);
      return (
        <>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 170, display: 'flex', justifyContent: 'center', opacity: Math.min(1, a), transform: `translateY(${(1 - Math.min(1, a)) * -30}px)` }}>
            <div style={{ background: C.white, borderRadius: 30, padding: '24px 54px', boxShadow: '0 18px 40px rgba(0,0,0,.18)' }}>
              <Img src={staticFile('brand/logo.png')} style={{ height: 150, display: 'block' }} />
            </div>
          </div>
          <div style={{ position: 'absolute', left: 50, right: 50, top: 450, textAlign: 'center' }}>
            <Rise t={t} at={tFim - 0.2} text="JUNTOS, CONSTRUÍMOS" size={64} weight={800} color={C.graphite} />
            <Rise t={t} at={tFim + 0.1} text="NOVAS CONQUISTAS." size={82} weight={800} color={C.red} />
          </div>
          <Faixa t={t} at={tSuc - 0.1} top={1640}>
            <div style={{ opacity: 1 - prog(t, l.W('afinal,') + 1.5, l.W('afinal,') + 1.9) }}>
              <Pilula>Nova jornada a partir de 16/12/2026</Pilula>
            </div>
          </Faixa>
        </>
      );
    },
    cues: [
      { t: tLogo, s: 'whoosh-longo', v: 0.3 },
      { t: l.W('abraço'), s: 'comemoracao', v: 0.45 },
      { t: tFim, s: 'impacto-suave', v: 0.45 },
    ],
  };
};

export const direcao = (l: Linha, idx: number): Direcao => {
  switch (l.id) {
    case 'c01':
      return c01(l);
    case 'c02':
      return c02(l);
    case 'c16':
      return c16(l);
    case 'c17':
      return c17(l);
    case 'c18':
      return c18(l);
    case 'c19':
      return c19(l);
    default:
      return colab(l, idx);
  }
};

export { EASE };
