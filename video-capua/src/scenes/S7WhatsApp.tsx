import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { C, EASE_OUT, FONT, FPS, prog, track } from '../theme';
import { SoftBackground, Stage } from '../components/Stage';
import { Browser, WEB_TOP } from '../components/Browser';
import { PageView, Tap } from '../components/Page';
import { Caption, Chip, Sfx, StepTitle } from '../components/Text';
import { HOME_CHUNKS, SITE } from '../site';
import { SH, SW } from '../components/Phone';

// Mensagem pré-preenchida pelo próprio botão flutuante do site (atributo data-wa).
const MSG = 'Olá! Vim pelo site da Cápua Consórcios.';
const GREEN = '#25D366';

/** Simulação genérica da conversa aberta pelo link do site — a mensagem NÃO é enviada. */
const Chat: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const p = prog(t, at, at + 0.45, EASE_OUT);
  const pulse = 0.5 + 0.5 * Math.sin((t - at) * 7);
  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 4, transform: `translateY(${(1 - p) * SH}px)`, background: '#EFEAE2', fontFamily: FONT }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: SW, height: 112, background: '#fff', borderBottom: '1px solid #e2e2e2' }}>
        <div style={{ position: 'absolute', left: 14, top: 62, display: 'flex', alignItems: 'center', gap: 10 }}>
          <svg width="12" height="20" viewBox="0 0 12 20">
            <path d="M10 2 2 10l8 8" fill="none" stroke="#1d1d1f" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div style={{ width: 40, height: 40, borderRadius: 20, background: '#fff', border: '1px solid #ddd', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Img src={staticFile('site/icone-192.png')} style={{ width: 34, height: 34 }} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16, color: '#111' }}>Cápua Consórcios</div>
            <div style={{ fontWeight: 500, fontSize: 12.5, color: '#666' }}>(75) 99210-4682</div>
          </div>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 130, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: '#fff', borderRadius: 8, padding: '5px 12px', fontSize: 12.5, fontWeight: 600, color: '#555' }}>Hoje</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 92, background: '#F6F6F6', display: 'flex', alignItems: 'flex-start', padding: '12px 10px 0', boxSizing: 'border-box', gap: 8 }}>
        <div
          style={{
            flex: 1,
            minHeight: 44,
            borderRadius: 22,
            background: '#fff',
            border: '1px solid #ddd',
            padding: '11px 16px',
            fontSize: 15,
            fontWeight: 500,
            color: '#111',
            lineHeight: 1.35,
          }}
        >
          {MSG}
        </div>
        <div
          style={{
            width: 46,
            height: 46,
            borderRadius: 23,
            background: GREEN,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: `0 0 0 ${pulse * 8}px rgba(37,211,102,.25)`,
          }}
        >
          <svg width="20" height="20" viewBox="0 0 20 20">
            <path d="M2 10 18 2l-4 16-4-6-8-2z" fill="#fff" />
          </svg>
        </div>
      </div>
    </div>
  );
};

export const S7WhatsApp: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const TAP_WA = 1.75;
  const OPEN = TAP_WA + 0.3;
  const WA_C = { x: SITE.waFloat.x + 29, y: WEB_TOP + SITE.waFloat.y + 29 };
  const z = track(t, [[0, 1.5], [0.5, 1.0], [0.75, 1.0], [1.25, 1.9], [OPEN + 0.1, 1.9], [OPEN + 0.7, 1.15], [4.4, 1.15], [4.9, 1.75], [6.4, 1.8]]);
  const fx = track(t, [[0.75, 195], [1.25, 300], [OPEN + 0.1, 300], [OPEN + 0.7, 195], [4.4, 195], [4.9, 220]]);
  const fy = track(t, [[0, 560], [0.5, 422], [0.75, 422], [1.25, 700], [OPEN + 0.1, 700], [OPEN + 0.7, 422], [4.4, 422], [4.9, 760]]);
  const ring = (t * 1.4) % 1;
  const ringOn = t > 0.9 && t < TAP_WA;

  return (
    <AbsoluteFill>
      <SoftBackground />
      <StepTitle t={t} n="06" title="Fale com a equipe" at={0.1} />
      <Stage z={z} fx={fx} fy={fy}>
        <Browser>
          <PageView
            chunks={HOME_CHUNKS}
            scroll={2700}
            header
            wa
            fixed={
              ringOn ? (
                <div
                  style={{
                    position: 'absolute',
                    left: SITE.waFloat.x + 29 - 29 - ring * 22,
                    top: SITE.waFloat.y + 29 - 29 - ring * 22,
                    width: 58 + ring * 44,
                    height: 58 + ring * 44,
                    borderRadius: '50%',
                    border: `3px solid rgba(37,211,102,${1 - ring})`,
                  }}
                />
              ) : null
            }
          >
            <Img src={staticFile('site/typing/ent-5.png')} style={{ position: 'absolute', left: 0, top: SITE.entrada, width: 390, height: SITE.entStripH }} />
            <Img
              src={staticFile('site/typing/form-25.png')}
              style={{ position: 'absolute', left: SITE.formClip.x, top: SITE.formClip.y, width: SITE.formClip.w, height: SITE.formClip.h }}
            />
          </PageView>
        </Browser>
        <Tap t={t} x={WA_C.x} y={WA_C.y} at={TAP_WA} />
        {t >= OPEN && <Chat t={t} at={OPEN} />}
      </Stage>
      <Caption t={t} text="Atendimento direto pelo WhatsApp." at={OPEN + 0.5} accent={[3]} sub="(75) 99210-4682" />
      <Chip t={t} text="Simulação · nenhuma mensagem enviada" at={4.6} top={1615} />
      <Sfx at={0.9} name="destaque" volume={0.3} />
      <Sfx at={TAP_WA} name="toque" />
      <Sfx at={OPEN} name="whoosh" volume={0.4} />
    </AbsoluteFill>
  );
};
