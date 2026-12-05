import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, EASE, EASE_OUT, FONT, FPS, prog, track } from '../theme';
import { Words, Sfx } from '../components/Text';
import { Browser } from '../components/Browser';
import { PageView } from '../components/Page';
import { HOME_CHUNKS } from '../site';
import { Stage } from '../components/Stage';

// Ícones de traço (desenhados com stroke-dashoffset)
const ICONS: Record<string, string> = {
  carro: 'M8 40 L14 26 Q16 21 22 21 L50 21 Q56 21 59 26 L66 36 L72 38 Q76 39 76 44 L76 52 L8 52 Z M20 52 a7 7 0 1 0 14 0 M52 52 a7 7 0 1 0 14 0 M18 36 L62 36',
  moto: 'M14 52 a11 11 0 1 0 0.1 0 M64 52 a11 11 0 1 0 0.1 0 M14 52 L30 34 L46 34 L56 52 M44 34 L52 22 L60 22 M30 34 L26 26 L18 26',
  casa: 'M8 38 L40 12 L72 38 M16 32 L16 66 L64 66 L64 32 M33 66 L33 46 L47 46 L47 66',
};

const Word: React.FC<{ t: number; at: number; label: string; icon: string; y: number }> = ({ t, at, label, icon, y }) => {
  const p = prog(t, at, at + 0.45, EASE_OUT);
  const d = prog(t, at + 0.05, at + 0.7, EASE);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <svg width={120} height={110} viewBox="0 0 80 74" style={{ opacity: p }}>
        <path d={ICONS[icon]} fill="none" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d} />
      </svg>
      <div style={{ overflow: 'hidden', paddingBottom: 10 }}>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 150,
            letterSpacing: -4,
            color: '#fff',
            lineHeight: 1,
            transform: `translateY(${(1 - p) * 105}%)`,
            whiteSpace: 'nowrap',
          }}
        >
          {label}
        </div>
      </div>
    </div>
  );
};

export const S1Gancho: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  // Grupo de palavras sobe quando o smartphone entra
  const up = prog(t, 5.1, 5.9);
  const wordsOut = prog(t, 5.25, 5.75);
  const phoneY = track(t, [[5.3, 1500], [6.45, 0]], EASE_OUT);
  const sweep = prog(t, 0, 1.1, EASE_OUT);
  return (
    <AbsoluteFill style={{ background: C.red, overflow: 'hidden' }}>
      {/* formas curvas */}
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        <circle cx={1080} cy={0} r={300 + 380 * sweep} fill="none" stroke="#fff" strokeOpacity={0.14} strokeWidth={2} />
        <circle cx={1080} cy={0} r={200 + 330 * sweep} fill={C.redDeep} fillOpacity={0.55} />
        <circle cx={0} cy={1920} r={420 + 420 * sweep} fill="none" stroke="#fff" strokeOpacity={0.12} strokeWidth={2} />
        <circle cx={0} cy={1920} r={300 + 360 * sweep} fill={C.redDeep} fillOpacity={0.5} />
        <path
          d="M -50 1500 C 300 1300 760 1700 1130 1380"
          fill="none"
          stroke="#fff"
          strokeOpacity={0.2}
          strokeWidth={3}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - prog(t, 0.3, 2.2)}
        />
      </svg>

      <div style={{ position: 'absolute', inset: 0, transform: `translateY(${-up * 260}px) scale(${1 - up * 0.25})`, transformOrigin: '50% 30%', opacity: 1 - wordsOut }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 440, display: 'flex', justifyContent: 'center' }}>
          <div
            style={{
              fontFamily: FONT,
              fontWeight: 600,
              fontSize: 34,
              letterSpacing: 10,
              color: 'rgba(255,255,255,.85)',
              opacity: prog(t, 0.3, 0.8),
              transform: `translateY(${(1 - prog(t, 0.3, 0.8, EASE_OUT)) * 20}px)`,
            }}
          >
            VOCÊ SABIA?
          </div>
        </div>
        <div style={{ position: 'absolute', left: 50, right: 50, top: 520, display: 'flex', justifyContent: 'center' }}>
          <Words t={t} text="Dê o primeiro passo para conquistar" at={0.9} size={70} color="#fff" stagger={0.09} />
        </div>
        <Word t={t} at={3.65} label="CARRO" icon="carro" y={820} />
        <Word t={t} at={4.3} label="MOTO" icon="moto" y={1030} />
        <Word t={t} at={4.95} label="CASA" icon="casa" y={1240} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1480, display: 'flex', justifyContent: 'center' }}>
          <Words t={t} text="sem sair de casa." at={5.35} size={54} weight={500} color="#fff" />
        </div>
      </div>

      {t > 5.3 && (
        <div style={{ position: 'absolute', inset: 0, transform: `translateY(${phoneY}px)` }}>
          <Stage z={1}>
            <Browser>
              <PageView chunks={HOME_CHUNKS} scroll={0} header wa />
            </Browser>
          </Stage>
        </div>
      )}

      <Sfx at={0.05} name="whoosh" volume={0.35} />
      <Sfx at={3.65} name="destaque" volume={0.3} />
      <Sfx at={4.3} name="destaque" volume={0.3} />
      <Sfx at={4.95} name="destaque" volume={0.3} />
      <Sfx at={5.1} name="whoosh" volume={0.4} />
    </AbsoluteFill>
  );
};
