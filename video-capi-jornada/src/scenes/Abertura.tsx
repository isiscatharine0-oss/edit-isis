import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, EASE_OUT, FONT, lerp, prog } from '../theme';
import { tr, W } from '../data';
import { RedBg, Rise } from '../components/Motion';
import { WeekCalendar } from '../components/WeekCalendar';
import { IcoCalendario, IcoLua, IcoRelogio } from '../components/Icons';
import type { Cue } from '../components/SoundEffects';

const ID = 'abertura';
const tAlo = tr(ID, 'alo').s;
const tData = tr(ID, 'data').s;
const t16 = W(ID, '16');
const tJornada = W(ID, 'jornada');
const tEscala = tr(ID, 'escala').s;
const t42 = W(ID, '42');
const tCinco = W(ID, 'cinco');
const tDois = W(ID, 'dois');
const tBora = tr(ID, 'bora').s;

export const aberturaCues: Cue[] = [
  { t: 0.15, s: 'whoosh-longo', v: 0.45 },
  { t: tAlo, s: 'comemoracao', v: 0.5 },
  { t: tData - 0.1, s: 'whoosh-curto', v: 0.35 },
  { t: t16, s: 'pop', v: 0.5 },
  { t: tEscala, s: 'impacto-suave', v: 0.55 },
  { t: t42, s: 'pop', v: 0.45 },
  ...[0, 1, 2, 3, 4, 5, 6].map((i) => ({ t: tCinco - 0.2 + i * 0.09, s: 'clique' as const, v: 0.3 })),
  { t: tCinco, s: 'pop', v: 0.4 },
  { t: tDois, s: 'confirmacao', v: 0.45 },
  { t: tBora, s: 'comemoracao', v: 0.45 },
];

const Stat: React.FC<{ t: number; at: number; big: string; small: string; cor: string; Icone: React.FC<{ s: number; cor?: string; sw?: number }> }> = ({ t, at, big, small, cor, Icone }) => {
  const a = prog(t, at - 0.1, at + 0.35, EASE_OUT);
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 20,
        background: C.white,
        borderRadius: 26,
        padding: '16px 26px',
        boxShadow: '0 16px 36px rgba(0,0,0,.22)',
        opacity: a,
        transform: `translateX(${(1 - a) * 160}px) scale(${lerp(0.9, 1, a)})`,
        fontFamily: FONT,
      }}
    >
      <div style={{ width: 70, height: 70, borderRadius: 35, background: cor, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icone s={42} sw={2.2} />
      </div>
      <div style={{ fontSize: 62, fontWeight: 800, color: cor === C.green ? C.green : C.red, letterSpacing: '-0.02em' }}>{big}</div>
      <div style={{ fontSize: 30, fontWeight: 600, color: C.graphite, lineHeight: 1.1, whiteSpace: 'pre-line' }}>{small}</div>
    </div>
  );
};

export const Abertura: React.FC<{ t: number }> = ({ t }) => {
  const sai1 = tData - 0.3;
  const pill = prog(t, t16 - 0.1, t16 + 0.3, EASE_OUT);
  const calA = prog(t, tEscala + 0.4, tEscala + 0.8, EASE_OUT);
  return (
    <AbsoluteFill>
      <RedBg t={t} />
      {/* 1: novidade */}
      <div style={{ position: 'absolute', left: 60, right: 60, top: 200 }}>
        <Rise t={t} at={tAlo} text="NOVIDADE PARA O" size={78} weight={700} out={sai1} />
        <Rise t={t} at={tAlo + 0.2} text="TIME CÁPUA!" size={120} weight={800} out={sai1} />
      </div>
      {/* 2: nova jornada */}
      <div style={{ position: 'absolute', left: 60, right: 60, top: 170 }}>
        <Rise t={t} at={tJornada - 0.4} text="NOVA JORNADA" size={92} weight={800} />
        <Rise t={t} at={tJornada - 0.2} text="DE TRABALHO" size={66} weight={600} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 360, textAlign: 'center' }}>
        <Rise t={t} at={tEscala} text="ESCALA" size={80} weight={600} />
        <Rise t={t} at={tEscala + 0.15} text="5X2" size={196} weight={800} ls={-0.02} />
      </div>
      {/* data de início */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: lerp(430, 650, prog(t, tEscala - 0.2, tEscala + 0.3)), display: 'flex', justifyContent: 'center', opacity: pill }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            background: C.white,
            color: C.red,
            borderRadius: 999,
            padding: '14px 34px',
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 44,
            boxShadow: '0 14px 30px rgba(0,0,0,.25)',
            transform: `scale(${lerp(0.6, 1, pill)})`,
          }}
        >
          <IcoCalendario s={46} cor={C.red} sw={2.4} /> A PARTIR DE 16/12/2026
        </div>
      </div>
      {/* calendário 5 + 2 (ilustrativo, sem dias específicos) */}
      <div
        style={{
          position: 'absolute',
          left: 70,
          top: 760,
          width: 940,
          padding: '26px 20px 20px',
          boxSizing: 'border-box',
          borderRadius: 34,
          background: C.white,
          boxShadow: '0 24px 50px rgba(0,0,0,.25)',
          opacity: calA,
          transform: `translateY(${(1 - calA) * 80}px)`,
        }}
      >
        <WeekCalendar t={t} dias={[1, 1, 1, 1, 1, 0, 0]} at={tEscala + 0.5} fillAt={tCinco - 0.2} w={900} variant={1} rotulos={['', '', '', '', '', '', '']} />
      </div>
      {/* números da jornada */}
      <div style={{ position: 'absolute', left: 380, right: 50, top: 1040, display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-end' }}>
        <Stat t={t} at={t42} big="42h" small={'SEMANAIS'} cor={C.redDeep} Icone={IcoCalendario} />
        <Stat t={t} at={tCinco} big="5" small={'DIAS DE\nTRABALHO'} cor={C.red} Icone={IcoRelogio} />
        <Stat t={t} at={tDois} big="2" small={'DIAS DE\nDESCANSO'} cor={C.green} Icone={IcoLua} />
      </div>
    </AbsoluteFill>
  );
};
