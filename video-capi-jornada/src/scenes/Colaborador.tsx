import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, EASE, EASE_OUT, FONT, lerp, prog } from '../theme';
import { cena, Colab, temTr, tr } from '../data';
import { Rise } from '../components/Motion';
import { WeekCalendar } from '../components/WeekCalendar';
import { ICONE_SETOR, IcoCalendario, IcoLua, IcoRelogio, IcoRetorno, IcoSaida, IcoTalheres } from '../components/Icons';
import type { Cue } from '../components/SoundEffects';

/** Lado do Capi no cabeçalho (alterna entre colaboradores). */
export const ladoCapi = (idx: number): 'left' | 'right' => (idx % 2 === 0 ? 'right' : 'left');

/** Primeira palavra do trecho que seja "às"/"ao" (marca o 2º horário da frase). */
const marca = (id: string, tag: string) => {
  const t = tr(id, tag);
  const p = t.palavras.find((x) => /^(às|ao)$/i.test(x.w.replace(/[,.]/g, '')));
  return p ? p.s : t.s + (t.e - t.s) / 2;
};

export const tempos = (c: Colab) => {
  const ini = cena(c.id).inicio;
  const intro = temTr(c.id, 'intro') ? tr(c.id, 'intro') : null;
  const nome = tr(c.id, 'nome');
  return {
    ini,
    intro,
    nome: Math.max(nome.s - 0.1, ini + 0.15),
    dias: tr(c.id, 'dias').s,
    entrada: tr(c.id, 'manha').s,
    intervalo: marca(c.id, 'manha'),
    retorno: tr(c.id, 'tarde').s + 0.1,
    saida: marca(c.id, 'tarde'),
    sab: c.sabado ? tr(c.id, 'sab').s : null,
    folga: tr(c.id, 'folga').s,
  };
};

export const colabCues = (c: Colab): Cue[] => {
  const T = tempos(c);
  const cues: Cue[] = [
    { t: T.nome, s: 'pop', v: 0.5 },
    ...[0, 1, 2, 3, 4, 5, 6].map((i) => ({ t: T.dias + 0.3 + i * 0.09, s: 'clique' as const, v: 0.28 })),
    { t: T.entrada, s: 'relogio', v: 0.4 },
    { t: T.intervalo, s: 'toque', v: 0.4 },
    { t: T.retorno, s: 'relogio', v: 0.35 },
    { t: T.saida, s: 'toque', v: 0.4 },
    { t: T.folga + 0.1, s: 'confirmacao', v: 0.45 },
  ];
  if (T.intro) cues.push({ t: T.intro.s, s: 'whoosh-longo', v: 0.4 }, { t: T.intro.s + 0.2, s: 'impacto-suave', v: 0.4 });
  if (T.sab) cues.push({ t: T.sab, s: 'calendario', v: 0.45 });
  return cues;
};

const NOME_SETOR: Record<string, string> = {
  VENDAS: 'TIME DE VENDAS',
  ADMINISTRATIVO: 'TIME ADMINISTRATIVO',
};

/** Fundo claro com curvas suaves (varia levemente por colaborador). */
const Fundo: React.FC<{ t: number; idx: number }> = ({ t, idx }) => (
  <AbsoluteFill style={{ background: C.off, overflow: 'hidden' }}>
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      <path d={`M -80 ${1480 + Math.sin(t * 0.6) * 14} C 320 ${1380 + (idx % 3) * 30} 760 ${1600} 1160 ${1450}`} fill="none" stroke={C.red} strokeOpacity={0.14} strokeWidth={4} />
      <circle cx={idx % 2 ? 1180 : -100} cy={1720} r={420} fill={C.gray} opacity={0.7} />
      <circle cx={idx % 2 ? -120 : 1200} cy={90 + Math.cos(t * 0.4) * 10} r={260} fill="none" stroke={C.red} strokeOpacity={0.12} strokeWidth={40} />
    </svg>
  </AbsoluteFill>
);

const Node: React.FC<{ t: number; at: number; x: number; label: string; hora: string; Icone: React.FC<{ s: number; cor?: string; sw?: number; rot?: number }>; small?: boolean }> = ({
  t,
  at,
  x,
  label,
  hora,
  Icone,
  small,
}) => {
  const a = prog(t, at - 0.1, at + 0.35, EASE_OUT);
  const on = t >= at;
  return (
    <div style={{ position: 'absolute', left: x - 140, top: 0, width: 280, textAlign: 'center', fontFamily: FONT, opacity: a, transform: `translateY(${(1 - a) * 30}px)` }}>
      <div
        style={{
          width: 100,
          height: 100,
          borderRadius: 50,
          margin: '0 auto',
          background: on ? C.red : C.white,
          border: `4px solid ${C.red}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: on ? '0 12px 26px rgba(167,11,23,.3)' : 'none',
          transform: `scale(${1 + 0.12 * Math.sin(prog(t, at, at + 0.35) * Math.PI)})`,
        }}
      >
        <Icone s={54} cor={on ? C.white : C.red} sw={2} rot={(t - at) * 160} />
      </div>
      <div style={{ marginTop: 16, fontSize: 25, fontWeight: 700, letterSpacing: '0.1em', color: '#666' }}>{label}</div>
      <div style={{ marginTop: 2, fontSize: small ? 40 : 56, fontWeight: 800, color: C.graphite, whiteSpace: 'nowrap', letterSpacing: '-0.01em' }}>{hora}</div>
    </div>
  );
};

export const Colaborador: React.FC<{ t: number; c: Colab; idx: number }> = ({ t, c, idx }) => {
  const T = tempos(c);
  const lado = ladoCapi(idx);
  const alinhar = lado === 'right' ? 'left' : 'right';
  const Icone = ICONE_SETOR[c.setor];
  const v = idx % 3;
  const tag = prog(t, T.nome - 0.25, T.nome + 0.15, EASE_OUT);
  const XS = [180, 413, 647, 880];
  const linha = Math.max(prog(t, T.entrada, T.intervalo, EASE), 0) * (1 / 3) + prog(t, T.intervalo, T.retorno, EASE) * (1 / 3) + prog(t, T.retorno, T.saida, EASE) * (1 / 3);
  const yBloco = 1175;
  const sabA = T.sab !== null ? prog(t, T.sab - 0.1, T.sab + 0.35, EASE_OUT) : 0;
  const folA = prog(t, T.folga - 0.1, T.folga + 0.35, EASE_OUT);
  const yFolga = c.sabado ? yBloco + 135 : yBloco;
  const headerIn = T.intro ? T.nome : -1;
  return (
    <AbsoluteFill>
      <Fundo t={t} idx={idx} />
      {/* Abertura do setor (Vendas / Administrativo) */}
      {T.intro && (
        <div style={{ position: 'absolute', left: 420, right: 40, top: 760, opacity: 1 - prog(t, T.nome - 0.4, T.nome - 0.1) }}>
          <div
            style={{
              width: 130,
              height: 130,
              borderRadius: 34,
              background: C.red,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${lerp(0.3, 1, prog(t, T.intro.s, T.intro.s + 0.4, EASE_OUT))}) rotate(${(1 - prog(t, T.intro.s, T.intro.s + 0.5, EASE_OUT)) * -30}deg)`,
              boxShadow: '0 20px 40px rgba(167,11,23,.3)',
              marginBottom: 30,
            }}
          >
            <Icone s={76} sw={2} />
          </div>
          <Rise t={t} at={T.intro.s + 0.1} text={(NOME_SETOR[c.setor] || c.setor).split(' ').slice(0, -1).join(' ')} size={62} weight={600} color={C.graphite} align="left" />
          <Rise t={t} at={T.intro.s + 0.3} text={(NOME_SETOR[c.setor] || c.setor).split(' ').slice(-1)[0]} size={104} weight={800} color={C.red} align="left" />
        </div>
      )}
      {/* Cabeçalho: setor, nome e função */}
      <div style={{ position: 'absolute', [alinhar]: 70, top: 160, width: 690, textAlign: alinhar, fontFamily: FONT, opacity: headerIn > 0 ? prog(t, headerIn - 0.3, headerIn) : 1 } as React.CSSProperties}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12,
            background: C.red,
            color: C.white,
            borderRadius: 999,
            padding: '10px 24px 10px 14px',
            fontSize: 26,
            fontWeight: 700,
            letterSpacing: '0.12em',
            opacity: tag,
            transform: `translateY(${(1 - tag) * -20}px)`,
          }}
        >
          <span style={{ width: 40, height: 40, borderRadius: 20, background: 'rgba(255,255,255,.18)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icone s={26} sw={2.2} />
          </span>
          {c.setor}
        </div>
        <div style={{ marginTop: 14 }}>
          <Rise t={t} at={T.nome} text={c.nome} size={112} weight={800} color={C.graphite} align={alinhar} stagger={0} ls={-0.01} />
        </div>
        <div style={{ marginTop: 6, fontSize: 42, fontWeight: 500, color: '#555', opacity: prog(t, T.nome + 0.3, T.nome + 0.6), transform: `translateX(${(1 - prog(t, T.nome + 0.3, T.nome + 0.7, EASE_OUT)) * (alinhar === 'left' ? -40 : 40)}px)` }}>
          {c.funcao}
        </div>
      </div>
      {/* Calendário semanal */}
      <div style={{ position: 'absolute', left: 90, top: 560 }}>
        <WeekCalendar t={t} dias={c.dias} at={T.dias - 0.15} fillAt={T.dias + 0.3} variant={v} destaqueFolga={T.folga} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 790, textAlign: 'center', fontFamily: FONT }}>
        <Rise t={t} at={T.dias + 0.1} text={c.diasTexto} size={50} weight={700} color={C.graphite} />
      </div>
      {/* Linha do tempo do dia */}
      <div style={{ position: 'absolute', left: 0, top: 890, width: 1080, height: 230 }}>
        <div style={{ position: 'absolute', left: XS[0], top: 48, width: XS[3] - XS[0], height: 6, borderRadius: 3, background: C.gray, opacity: prog(t, T.entrada - 0.2, T.entrada) }} />
        <div style={{ position: 'absolute', left: XS[0], top: 48, width: (XS[3] - XS[0]) * linha, height: 6, borderRadius: 3, background: C.red }} />
        <Node t={t} at={T.entrada} x={XS[0]} label="ENTRADA" hora={c.entrada} Icone={IcoRelogio} />
        <Node t={t} at={T.intervalo} x={XS[1]} label="INTERVALO" hora={`${c.intervalo[0]} às ${c.intervalo[1]}`} Icone={IcoTalheres} small />
        <Node t={t} at={T.retorno} x={XS[2]} label="RETORNO" hora={c.intervalo[1]} Icone={IcoRetorno} />
        <Node t={t} at={T.saida} x={XS[3]} label="SAÍDA" hora={c.saida} Icone={IcoSaida} />
      </div>
      {/* Sábado (quando aplicável) */}
      {c.sabado && sabA > 0 && (
        <div
          style={{
            position: 'absolute',
            left: 90,
            width: 900,
            top: yBloco,
            height: 112,
            borderRadius: 28,
            background: C.white,
            boxShadow: '0 16px 36px rgba(33,34,32,.10)',
            display: 'flex',
            alignItems: 'center',
            gap: 26,
            padding: '0 34px',
            boxSizing: 'border-box',
            opacity: sabA,
            transform: `translateX(${(1 - sabA) * 120}px)`,
            fontFamily: FONT,
            borderLeft: `14px solid ${C.red}`,
          }}
        >
          <IcoCalendario s={58} cor={C.red} sw={2} />
          <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: '0.12em', color: '#666' }}>SÁBADO</div>
          <div style={{ fontSize: 58, fontWeight: 800, color: C.graphite, marginLeft: 'auto' }}>
            {c.sabado[0]} às {c.sabado[1]}
          </div>
        </div>
      )}
      {/* Folgas */}
      {folA > 0 && (
        <div
          style={{
            position: 'absolute',
            left: 90,
            width: 900,
            top: yFolga,
            height: 112,
            borderRadius: 28,
            background: C.greenSoft,
            border: `3px solid ${C.green}`,
            display: 'flex',
            alignItems: 'center',
            gap: 26,
            padding: '0 34px',
            boxSizing: 'border-box',
            opacity: folA,
            transform: `scale(${lerp(0.85, 1, folA)})`,
            fontFamily: FONT,
          }}
        >
          <IcoLua s={54} cor={C.green} sw={2.2} />
          <div>
            <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: '0.14em', color: C.green }}>FOLGAS</div>
            <div style={{ fontSize: 46, fontWeight: 800, color: C.graphite, lineHeight: 1.1 }}>{c.folgas}</div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
