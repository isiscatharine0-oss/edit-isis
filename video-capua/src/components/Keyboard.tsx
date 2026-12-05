import React from 'react';
import { FONT } from '../theme';
import { SH, SW } from './Phone';

const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
export const KB_H = 290;

/** Teclado virtual genérico. `pressed` = tecla pressionada no momento (ou null). */
export const Keyboard: React.FC<{ show: number; pressed: string | null }> = ({ show, pressed }) => {
  if (show <= 0) return null;
  const kw = 33;
  const kh = 44;
  const gap = 6;
  const key = (label: string, x: number, y: number, w: number, id: string, dark = false) => {
    const on = pressed === id;
    return (
      <div key={id + x} style={{ position: 'absolute', left: x, top: y, width: w, height: kh }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: 6,
            background: on ? '#C8CCD2' : dark ? '#ABB0BA' : '#fff',
            boxShadow: '0 1px 0 rgba(0,0,0,.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: FONT,
            fontSize: label.length > 1 ? 15 : 22,
            fontWeight: label.length > 1 ? 600 : 500,
            color: dark && id === 'go' ? '#fff' : '#111',
            ...(id === 'go' ? { background: on ? '#1d4fd1' : '#2F6BFF', color: '#fff' } : {}),
          }}
        >
          {label}
        </div>
        {on && label.length === 1 && (
          <div
            style={{
              position: 'absolute',
              left: -8,
              top: -58,
              width: w + 16,
              height: 62,
              borderRadius: 10,
              background: '#fff',
              boxShadow: '0 4px 14px rgba(0,0,0,.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONT,
              fontSize: 32,
              fontWeight: 500,
              color: '#111',
            }}
          >
            {label}
          </div>
        )}
      </div>
    );
  };
  const keys: React.ReactNode[] = [];
  ROWS.forEach((row, r) => {
    const total = row.length * kw + (row.length - 1) * gap;
    const x0 = (SW - total) / 2;
    row.split('').forEach((c, i) => keys.push(key(c, x0 + i * (kw + gap), 12 + r * (kh + 12), kw, c)));
  });
  const y3 = 12 + 3 * (kh + 12);
  keys.push(key('123', 6, y3, 50, '123', true));
  keys.push(key('/', 62, y3, 40, '/', true));
  keys.push(key('.', 108, y3, 40, '.', true));
  keys.push(key('espaço', 154, y3, 130, ' '));
  keys.push(key('Ir', 290, y3, 94, 'go', true));
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: SH - KB_H * show,
        width: SW,
        height: KB_H,
        background: '#D3D6DC',
        zIndex: 8,
      }}
    >
      {keys}
    </div>
  );
};

/** Posição (centro) de uma tecla, para o indicador de toque. */
export function keyCenter(id: string): { x: number; y: number } {
  const kw = 33;
  const kh = 44;
  const gap = 6;
  for (let r = 0; r < ROWS.length; r++) {
    const i = ROWS[r].indexOf(id);
    if (i >= 0) {
      const total = ROWS[r].length * kw + (ROWS[r].length - 1) * gap;
      return { x: (SW - total) / 2 + i * (kw + gap) + kw / 2, y: SH - KB_H + 12 + r * (kh + 12) + kh / 2 };
    }
  }
  const y3 = SH - KB_H + 12 + 3 * (kh + 12) + kh / 2;
  if (id === 'go') return { x: 337, y: y3 };
  if (id === '.') return { x: 128, y: y3 };
  return { x: 219, y: y3 };
}
