import React from 'react';
import { C, EASE_OUT, FONT, lerp, prog } from '../theme';
import { IcoLua, IcoRelogio } from './Icons';

export const DIAS = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'];

/**
 * Calendário semanal horizontal: vermelho = trabalho, verde suave = descanso.
 * at: entrada dos dias; fillAt: marcação (um dia por vez); variant muda a animação de entrada.
 */
export const WeekCalendar: React.FC<{
  t: number;
  dias: number[];
  at: number;
  fillAt: number;
  w?: number;
  variant?: number;
  legenda?: boolean;
  destaqueFolga?: number;
  rotulos?: string[];
}> = ({ t, dias, at, fillAt, w = 900, variant = 0, legenda = true, destaqueFolga, rotulos = DIAS }) => {
  const gap = 12;
  const cw = (w - gap * 6) / 7;
  const ch = cw * 1.12;
  return (
    <div style={{ position: 'relative', width: w, fontFamily: FONT }}>
      <div style={{ display: 'flex', gap }}>
        {rotulos.map((d, i) => {
          const a = prog(t, at + i * 0.05, at + i * 0.05 + 0.4, EASE_OUT);
          const f = prog(t, fillAt + i * 0.09, fillAt + i * 0.09 + 0.25, EASE_OUT);
          const trab = dias[i] === 1;
          const cor = trab ? C.red : C.green;
          const pulse =
            destaqueFolga !== undefined && !trab ? Math.max(0, Math.sin(Math.min(1, Math.max(0, (t - destaqueFolga) / 0.6)) * Math.PI)) : 0;
          const enter =
            variant === 0
              ? `translateY(${(1 - a) * -60}px)`
              : variant === 1
                ? `scale(${lerp(0.3, 1, a)})`
                : `perspective(600px) rotateY(${(1 - a) * 90}deg)`;
          return (
            <div
              key={i}
              style={{
                width: cw,
                height: ch,
                borderRadius: 22,
                background: f > 0 ? (trab ? C.red : C.greenSoft) : C.white,
                border: `3px solid ${f > 0 ? cor : C.gray}`,
                boxShadow: `0 12px 26px rgba(33,34,32,.10)${pulse > 0 ? `, 0 0 0 ${8 * pulse}px rgba(79,175,122,${0.35 * pulse})` : ''}`,
                opacity: a,
                transform: `${enter} scale(${1 + 0.08 * Math.sin(f * Math.PI) + 0.06 * pulse})`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              {d && <div style={{ fontSize: cw * 0.26, fontWeight: 800, color: f > 0 ? (trab ? C.white : C.green) : C.graphite, letterSpacing: '0.02em' }}>{d}</div>}
              <div style={{ opacity: f, transform: `scale(${lerp(0.4, 1, f)})`, height: cw * (d ? 0.34 : 0.46) }}>
                {trab ? <IcoRelogio s={cw * (d ? 0.34 : 0.46)} cor={C.white} sw={2.2} rot={t * 120} /> : <IcoLua s={cw * (d ? 0.34 : 0.46)} cor={C.green} sw={2.2} />}
              </div>
            </div>
          );
        })}
      </div>
      {legenda && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 40,
            marginTop: 18,
            fontSize: 28,
            fontWeight: 600,
            color: '#555',
            opacity: prog(t, fillAt + 0.7, fillAt + 1.0),
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ width: 24, height: 24, borderRadius: 7, background: C.red }} /> Trabalho
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ width: 24, height: 24, borderRadius: 7, background: C.greenSoft, border: `3px solid ${C.green}`, boxSizing: 'border-box' }} /> Descanso
          </span>
        </div>
      )}
    </div>
  );
};
