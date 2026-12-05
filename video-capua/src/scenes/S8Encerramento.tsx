import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { C, EASE_OUT, FONT, FPS, prog, track } from '../theme';
import { Stage } from '../components/Stage';
import { Browser } from '../components/Browser';
import { PageView } from '../components/Page';
import { Sfx, Words } from '../components/Text';
import { HOME_CHUNKS } from '../site';

export const S8Encerramento: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const wipe = prog(t, 0, 0.6, EASE_OUT);
  const phoneY = track(t, [[0.25, 1300], [1.15, 400]], EASE_OUT);
  const logo = prog(t, 0.45, 0.95, EASE_OUT);
  const url = prog(t, 2.2, 2.6, EASE_OUT);
  const btn = prog(t, 2.75, 3.2, EASE_OUT);
  const TAP = 4.55;
  const press = t > TAP && t < TAP + 0.2 ? 1 - 0.06 * Math.sin(((t - TAP) / 0.2) * Math.PI) : 1;
  const ring = prog(t, TAP, TAP + 0.7, EASE_OUT);
  const arcs = prog(t, 0.1, 1.4, EASE_OUT);

  return (
    <AbsoluteFill style={{ background: C.off }}>
      <AbsoluteFill style={{ background: C.red, clipPath: `circle(${wipe * 1300}px at 540px 1100px)` }}>
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
          <circle cx={540} cy={1500} r={520 + 120 * arcs} fill={C.redDeep} fillOpacity={0.55} />
          <circle cx={540} cy={1500} r={640 + 160 * arcs} fill="none" stroke="#fff" strokeOpacity={0.14} strokeWidth={2} />
          <circle cx={540} cy={1500} r={780 + 200 * arcs} fill="none" stroke="#fff" strokeOpacity={0.08} strokeWidth={2} />
          <circle cx={1080} cy={0} r={260 * arcs} fill={C.redDeep} fillOpacity={0.5} />
        </svg>

        {/* Smartphone com a página inicial */}
        <AbsoluteFill style={{ transform: `translateY(${phoneY}px) scale(0.6)`, transformOrigin: '540px 1015px' }}>
          <Stage z={1}>
            <Browser>
              <PageView chunks={HOME_CHUNKS} scroll={0} header wa />
            </Browser>
          </Stage>
        </AbsoluteFill>

        {/* Logo original, sobre cartão branco */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 120, display: 'flex', justifyContent: 'center' }}>
          <div
            style={{
              background: '#fff',
              borderRadius: 44,
              padding: '34px 56px',
              boxShadow: '0 24px 60px rgba(60,0,5,.35)',
              opacity: logo,
              transform: `scale(${0.85 + 0.15 * logo})`,
            }}
          >
            <Img src={staticFile('site/logo.png')} style={{ width: 340, height: 340 * (260 / 560), display: 'block' }} />
          </div>
        </div>

        <div style={{ position: 'absolute', left: 40, right: 40, top: 450, display: 'flex', justifyContent: 'center' }}>
          <Words t={t} text="Sua próxima conquista começa aqui." at={1.0} size={74} color="#fff" stagger={0.08} maxWidth={940} />
        </div>

        <div style={{ position: 'absolute', left: 0, right: 0, top: 655, display: 'flex', justifyContent: 'center', opacity: url, transform: `translateY(${(1 - url) * 20}px)` }}>
          <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 44, color: '#fff', letterSpacing: 0.5, borderBottom: '3px solid rgba(255,255,255,.5)', paddingBottom: 6 }}>
            capuaconsorcios.com.br
          </div>
        </div>

        <div style={{ position: 'absolute', left: 0, right: 0, top: 770, display: 'flex', justifyContent: 'center' }}>
          <div style={{ position: 'relative', opacity: btn, transform: `scale(${(0.7 + 0.3 * btn) * press})` }}>
            {t > TAP && (
              <div
                style={{
                  position: 'absolute',
                  left: -ring * 40,
                  top: -ring * 40,
                  right: -ring * 40,
                  bottom: -ring * 40,
                  borderRadius: 80,
                  border: `4px solid rgba(255,255,255,${1 - ring})`,
                }}
              />
            )}
            <div
              style={{
                fontFamily: FONT,
                fontWeight: 800,
                fontSize: 46,
                letterSpacing: 3,
                color: C.red,
                background: '#fff',
                borderRadius: 70,
                padding: '30px 64px',
                display: 'flex',
                alignItems: 'center',
                gap: 22,
                boxShadow: '0 20px 50px rgba(60,0,5,.35)',
              }}
            >
              ACESSE AGORA
              <svg width="38" height="38" viewBox="0 0 24 24">
                <path d="M4 12h15M13 5l7 7-7 7" fill="none" stroke={C.red} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
        </div>
      </AbsoluteFill>
      <Sfx at={0.05} name="whoosh" volume={0.4} />
      <Sfx at={0.45} name="impacto" volume={0.45} />
      <Sfx at={2.75} name="destaque" volume={0.3} />
      <Sfx at={TAP} name="toque" volume={0.6} />
    </AbsoluteFill>
  );
};
