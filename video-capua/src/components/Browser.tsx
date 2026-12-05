import React from 'react';
import { FONT } from '../theme';
import { SW, SH } from './Phone';

export const WEB_TOP = 100;
export const WEB_H = SH - WEB_TOP;

/** Navegador móvel genérico: barra de endereço + área web. */
export const Browser: React.FC<{
  children?: React.ReactNode;
  url?: string;
  editing?: boolean;
  typed?: string;
  selected?: boolean;
  caretOn?: boolean;
  progress?: number | null;
}> = ({ children, url = 'capuaconsorcios.com.br', editing, typed = '', selected, caretOn, progress }) => {
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 0, width: SW, height: WEB_TOP, background: '#fff', zIndex: 3 }}>
        <div
          style={{
            position: 'absolute',
            left: 12,
            top: 53,
            width: SW - 24,
            height: 40,
            borderRadius: 14,
            background: editing ? '#fff' : '#EEF0F2',
            boxShadow: editing ? '0 0 0 2px #2F6BFF inset' : 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: editing ? 'flex-start' : 'center',
            padding: '0 14px',
            boxSizing: 'border-box',
            fontFamily: FONT,
            fontSize: 15.5,
            fontWeight: 500,
            color: '#1d1d1f',
            gap: 6,
          }}
        >
          {!editing && (
            <svg width="11" height="14" viewBox="0 0 11 14">
              <rect x="0.5" y="6" width="10" height="7.5" rx="1.6" fill="#555" />
              <path d="M2.6 6V4.2a2.9 2.9 0 0 1 5.8 0V6" fill="none" stroke="#555" strokeWidth="1.5" />
            </svg>
          )}
          {editing ? (
            <span style={{ display: 'flex', alignItems: 'center' }}>
              {selected ? (
                <span style={{ background: 'rgba(47,107,255,.25)', padding: '1px 0' }}>{url}</span>
              ) : (
                <span>{typed}</span>
              )}
              <span style={{ width: 2, height: 20, background: '#2F6BFF', marginLeft: 1, opacity: caretOn ? 1 : 0 }} />
            </span>
          ) : (
            <span>{url}</span>
          )}
          {!editing && (
            <svg style={{ position: 'absolute', right: 14 }} width="16" height="16" viewBox="0 0 16 16">
              <path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9" fill="none" stroke="#555" strokeWidth="1.6" strokeLinecap="round" />
              <path d="M12.6 1.6v3.2H9.4" fill="none" stroke="#555" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </div>
        {progress != null && progress > 0 && progress < 1 && (
          <div style={{ position: 'absolute', left: 0, bottom: 0, height: 3, width: SW * progress, background: '#2F6BFF', borderRadius: 2 }} />
        )}
      </div>
      <div style={{ position: 'absolute', left: 0, top: WEB_TOP, width: SW, height: WEB_H, overflow: 'hidden', background: '#fff' }}>
        {children}
      </div>
    </>
  );
};
