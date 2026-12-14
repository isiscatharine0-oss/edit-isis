import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { C, EASE_OUT, FONT, lerp, prog } from '../theme';
import { tr, W, FIM_NARRACAO } from '../data';
import { RedBg, Rise } from '../components/Motion';
import { IcoCoracao, IcoFamilia, IcoLua, IcoSol } from '../components/Icons';
import type { Cue } from '../components/SoundEffects';

const ID = 'encerramento';
const tGost = tr(ID, 'gostaram').s;
const tTempo = tr(ID, 'tempo').s;
const tDesc = W(ID, 'descansar');
const tFam = W(ID, 'familia');
const tCuidar = W(ID, 'cuidar');
const tEtapa = tr(ID, 'etapa').s;
const tConto = tr(ID, 'conto').s;
const tAbraco = tr(ID, 'abraco').s;
export const tLogo = tConto - 0.1;

export const encerramentoHops = [tGost + 0.1, tConto + 0.2, tAbraco + 0.1, FIM_NARRACAO + 0.3];

export const encerramentoCues: Cue[] = [
  { t: tGost, s: 'comemoracao', v: 0.5 },
  { t: tTempo, s: 'whoosh-curto', v: 0.35 },
  { t: tDesc, s: 'pop', v: 0.4 },
  { t: tFam, s: 'pop', v: 0.4 },
  { t: tCuidar, s: 'pop', v: 0.4 },
  { t: tEtapa, s: 'riser', v: 0.35 },
  { t: tLogo, s: 'impacto-suave', v: 0.5 },
  { t: tAbraco, s: 'comemoracao', v: 0.5 },
];

const Bolha: React.FC<{ t: number; at: number; x: number; y: number; cor: string; Icone: React.FC<{ s: number; cor?: string; sw?: number }>; rotulo: string; out: number }> = ({
  t,
  at,
  x,
  y,
  cor,
  Icone,
  rotulo,
  out,
}) => {
  const a = prog(t, at - 0.05, at + 0.4, EASE_OUT) * (1 - prog(t, out, out + 0.35));
  const fl = Math.sin((t - at) * 2.1) * 8;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y + fl,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 10,
        opacity: a,
        transform: `scale(${lerp(0.3, 1, a)})`,
        fontFamily: FONT,
      }}
    >
      <div style={{ width: 150, height: 150, borderRadius: 75, background: C.white, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 16px 34px rgba(0,0,0,.25)' }}>
        <Icone s={84} cor={cor} sw={2} />
      </div>
      <div style={{ fontSize: 30, fontWeight: 700, color: C.white, letterSpacing: '0.06em' }}>{rotulo}</div>
    </div>
  );
};

/** Confete leve (retângulos e círculos nas cores da marca). */
const Confete: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const d = t - at;
  if (d < 0 || d > 4) return null;
  const o = 1 - prog(t, at + 3, at + 4);
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, opacity: o }}>
      {Array.from({ length: 46 }, (_, i) => {
        const r = (n: number) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
        const x = r(1) * 1080 + Math.sin(d * 2 + i) * 30;
        const y = -60 + d * (260 + r(2) * 260);
        const cor = [C.white, C.off2, C.gray, C.graphite][i % 4];
        return r(3) > 0.5 ? (
          <rect key={i} x={x} y={y} width={16} height={28} fill={cor} transform={`rotate(${d * 200 * (r(4) - 0.5) + r(5) * 180} ${x + 8} ${y + 14})`} />
        ) : (
          <circle key={i} cx={x} cy={y} r={9} fill={cor} />
        );
      })}
    </svg>
  );
};

export const Encerramento: React.FC<{ t: number }> = ({ t }) => {
  const sai = tEtapa - 0.2;
  const logo = prog(t, tLogo, tLogo + 0.5, EASE_OUT);
  return (
    <AbsoluteFill>
      <RedBg t={t} />
      <Confete t={t} at={tGost} />
      <Confete t={t} at={tAbraco} />
      <div style={{ position: 'absolute', left: 60, right: 60, top: 170 }}>
        <Rise t={t} at={tGost} text="GOSTARAM DA" size={70} weight={700} out={tTempo - 0.2} />
        <Rise t={t} at={tGost + 0.15} text="NOVIDADE?" size={120} weight={800} out={tTempo - 0.2} />
      </div>
      <div style={{ position: 'absolute', left: 60, right: 60, top: 170 }}>
        <Rise t={t} at={tTempo} text="MAIS TEMPO PARA VOCÊ." size={66} weight={800} out={sai} />
        <div style={{ height: 14 }} />
        <Rise t={t} at={tFam + 0.4} text="MAIS QUALIDADE DE VIDA." size={66} weight={800} out={sai} />
      </div>
      <Bolha t={t} at={tDesc} x={60} y={560} cor={C.red} Icone={IcoLua} rotulo="DESCANSO" out={sai} />
      <Bolha t={t} at={tFam} x={860 - 30} y={560} cor={C.red} Icone={IcoFamilia} rotulo="FAMÍLIA" out={sai} />
      <Bolha t={t} at={tCuidar} x={60} y={1040} cor={C.red} Icone={IcoCoracao} rotulo="SAÚDE" out={sai} />
      <Bolha t={t} at={tCuidar + 0.35} x={860 - 30} y={1040} cor={C.red} Icone={IcoSol} rotulo="LAZER" out={sai} />
      <div style={{ position: 'absolute', left: 60, right: 60, top: 170 }}>
        <Rise t={t} at={tEtapa} text="UMA NOVA ETAPA" size={92} weight={800} />
        <Rise t={t} at={tEtapa + 0.25} text="PARA O TIME CÁPUA." size={70} weight={700} />
      </div>
      {/* logo */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 1330,
          display: 'flex',
          justifyContent: 'center',
          opacity: logo,
          transform: `translateY(${(1 - logo) * 60}px)`,
        }}
      >
        <div style={{ background: C.white, borderRadius: 30, padding: '26px 56px', boxShadow: '0 20px 44px rgba(0,0,0,.28)' }}>
          <Img src={staticFile('assets/brand/logo.png')} style={{ height: 160, display: 'block' }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
