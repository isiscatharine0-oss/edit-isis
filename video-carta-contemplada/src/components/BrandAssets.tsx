import React from 'react';
import { Img, staticFile } from 'remotion';
import { C } from '../theme';

/**
 * Assets de marca e ilustrações.
 * Logo: arquivo original do site (assets/brand/logo.png), sem alterações — apenas escala.
 * Carro e imóvel: ilustrações vetoriais (não são fotos). Para trocar por fotos licenciadas,
 * coloque PNG recortados em assets/images e preencha FOTOS abaixo.
 */
export const FOTOS: { carro?: string; casa?: string } = {
  // carro: 'assets/images/carro.png',
  // casa: 'assets/images/casa.png',
};

export const Logo: React.FC<{ w: number; style?: React.CSSProperties }> = ({ w, style }) => (
  <Img src={staticFile('assets/brand/logo.png')} style={{ width: w, height: (w * 260) / 560, ...style }} />
);

/** Logo sobre fundo vermelho: placa branca para preservar as cores originais da marca. */
export const LogoPlate: React.FC<{ w: number; style?: React.CSSProperties }> = ({ w, style }) => (
  <div
    style={{
      background: C.white,
      borderRadius: w * 0.09,
      padding: `${w * 0.05}px ${w * 0.08}px`,
      boxShadow: '0 20px 50px rgba(0,0,0,.25)',
      display: 'inline-flex',
      ...style,
    }}
  >
    <Logo w={w} />
  </div>
);

export const Moto: React.FC<{ w: number; style?: React.CSSProperties; modelo?: 'cb300f' | 'xr300l' }> = ({ w, style, modelo = 'cb300f' }) => {
  const ratio = modelo === 'cb300f' ? 893 / 746 : 424 / 488;
  return <Img src={staticFile(`assets/images/moto-${modelo}.png`)} style={{ width: w, height: w * ratio, ...style }} />;
};

/** Carro (vista lateral) — ilustração vetorial institucional. Proporção 600×250. */
export const Carro: React.FC<{ w: number; cor?: string; style?: React.CSSProperties; roda?: number }> = ({ w, cor = C.red, style, roda = 0 }) => {
  if (FOTOS.carro) return <Img src={staticFile(FOTOS.carro)} style={{ width: w, ...style }} />;
  const id = 'c' + cor.replace('#', '');
  const Wheel = ({ x }: { x: number }) => (
    <g transform={`translate(${x} 196)`}>
      <circle r="44" fill="#151615" />
      <circle r="40" fill="#262725" />
      <circle r="27" fill={`url(#rim${id})`} />
      <g transform={`rotate(${roda})`}>
        {[0, 72, 144, 216, 288].map((a) => (
          <rect key={a} x="-3.5" y="-25" width="7" height="22" rx="3" fill="#8f9294" transform={`rotate(${a})`} />
        ))}
      </g>
      <circle r="7" fill="#d9dbdc" />
    </g>
  );
  return (
    <svg width={w} height={(w * 250) / 600} viewBox="0 0 600 250" style={style}>
      <defs>
        <linearGradient id={`b${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={cor} stopOpacity="1" />
          <stop offset=".55" stopColor={cor} />
          <stop offset="1" stopColor="#000" stopOpacity=".55" />
        </linearGradient>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3b4a55" />
          <stop offset="1" stopColor="#1b2229" />
        </linearGradient>
        <radialGradient id={`rim${id}`}>
          <stop offset="0" stopColor="#e6e7e8" />
          <stop offset="1" stopColor="#9a9d9f" />
        </radialGradient>
      </defs>
      <ellipse cx="305" cy="238" rx="270" ry="9" fill="#000" opacity=".18" />
      <path
        d="M28 178 C28 158 38 146 64 141 L148 129 C186 98 228 74 290 70 L382 70 C428 72 458 92 500 124 L548 133 C572 138 582 152 582 172 L582 190 C582 199 576 204 566 204 L516 204 C514 172 492 152 470 152 C442 152 424 174 424 204 L194 204 C194 174 176 152 150 152 C124 152 104 174 104 204 L44 204 C34 204 28 198 28 188 Z"
        fill={`url(#b${id})`}
      />
      <path d="M170 128 C202 102 238 86 288 84 L332 84 L332 128 Z" fill={`url(#g${id})`} />
      <path d="M344 84 L380 84 C414 86 440 100 466 124 L344 128 Z" fill={`url(#g${id})`} />
      <path d="M180 124 C206 104 236 92 276 90" stroke="#fff" strokeOpacity=".22" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M60 156 C200 146 420 146 572 158" stroke="#fff" strokeOpacity=".28" strokeWidth="3" fill="none" />
      <path d="M338 132 L338 196" stroke="#000" strokeOpacity=".25" strokeWidth="2" />
      <rect x="300" y="144" width="22" height="5" rx="2.5" fill="#fff" opacity=".55" />
      <path d="M548 142 L578 150 L578 164 L556 160 Z" fill="#fff5d6" />
      <path d="M30 160 L48 156 L48 170 L30 172 Z" fill="#ff5a5a" opacity=".9" />
      <Wheel x={150} />
      <Wheel x={470} />
    </svg>
  );
};

/** Imóvel — ilustração vetorial (casa moderna). Proporção 520×400. */
export const Casa: React.FC<{ w: number; style?: React.CSSProperties }> = ({ w, style }) => {
  if (FOTOS.casa) return <Img src={staticFile(FOTOS.casa)} style={{ width: w, ...style }} />;
  return (
    <svg width={w} height={(w * 400) / 520} viewBox="0 0 520 400" style={style}>
      <defs>
        <linearGradient id="parede" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e9e6e1" />
        </linearGradient>
        <linearGradient id="vidro" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5d7380" />
          <stop offset="1" stopColor="#24313a" />
        </linearGradient>
      </defs>
      <ellipse cx="260" cy="388" rx="250" ry="10" fill="#000" opacity=".16" />
      {/* volume principal */}
      <rect x="40" y="150" width="270" height="236" fill="url(#parede)" />
      <path d="M22 158 L175 52 L328 158 Z" fill={C.graphite} />
      <path d="M40 158 L175 66 L310 158 Z" fill="#2e2f2d" />
      {/* volume lateral */}
      <rect x="300" y="200" width="190" height="186" fill="#f3f0eb" />
      <rect x="290" y="186" width="212" height="20" rx="3" fill={C.graphite} />
      <rect x="320" y="232" width="150" height="96" rx="4" fill="url(#vidro)" />
      <path d="M395 232 L395 328" stroke="#fff" strokeOpacity=".5" strokeWidth="3" />
      <path d="M330 240 L360 240" stroke="#fff" strokeOpacity=".35" strokeWidth="4" strokeLinecap="round" />
      {/* porta e janelas */}
      <rect x="140" y="270" width="70" height="116" rx="4" fill={C.red} />
      <circle cx="198" cy="330" r="4" fill="#f4d6d8" />
      <rect x="66" y="214" width="56" height="64" rx="4" fill="url(#vidro)" />
      <rect x="226" y="214" width="56" height="64" rx="4" fill="url(#vidro)" />
      <circle cx="175" cy="120" r="20" fill="url(#vidro)" />
      <rect x="30" y="382" width="470" height="6" rx="3" fill="#cfcac2" />
    </svg>
  );
};

/* ------------------------------ Ícones (traço) ------------------------------ */
type IP = { s: number; cor?: string; sw?: number };
const Ico: React.FC<IP & { children: React.ReactNode }> = ({ s, cor = C.white, sw = 2.2, children }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={cor} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);
export const IcoCalendario: React.FC<IP> = (p) => (
  <Ico {...p}>
    <rect x="3" y="5" width="18" height="16" rx="2.5" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </Ico>
);
export const IcoDocumento: React.FC<IP> = (p) => (
  <Ico {...p}>
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
    <path d="M14 3v5h5M9 13h6M9 17h6" />
  </Ico>
);
export const IcoCheck: React.FC<IP> = (p) => (
  <Ico {...p}>
    <path d="M5 12.5l4.2 4.2L19 7" />
  </Ico>
);
export const IcoMoeda: React.FC<IP> = (p) => (
  <Ico {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M15 9.2c-.6-1-1.7-1.5-3-1.5-1.8 0-3 .9-3 2.2 0 3 6 1.6 6 4.4 0 1.4-1.3 2.3-3.1 2.3-1.4 0-2.6-.6-3.1-1.7M12 6v1.7M12 16.6v1.6" />
  </Ico>
);
export const IcoLupa: React.FC<IP> = (p) => (
  <Ico {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-4-4" />
  </Ico>
);
export const IcoTroca: React.FC<IP> = (p) => (
  <Ico {...p}>
    <path d="M4 8h13l-3.5-3.5M20 16H7l3.5 3.5" />
  </Ico>
);
export const IcoPessoa: React.FC<IP> = (p) => (
  <Ico {...p}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c1.2-4 4.4-6 8-6s6.8 2 8 6" />
  </Ico>
);
export const IcoGlobo: React.FC<IP> = (p) => (
  <Ico {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z" />
  </Ico>
);
/** Ícone genérico de mensagem direta (avião de papel). */
export const IcoDirect: React.FC<IP> = (p) => (
  <Ico {...p}>
    <path d="M21 3L10 14M21 3l-7 18-4-7-7-4z" />
  </Ico>
);
/** Balão de conversa com telefone (genérico, remete a WhatsApp sem usar a marca registrada). */
export const IcoWhats: React.FC<IP> = (p) => (
  <Ico {...p}>
    <path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.4z" />
    <path d="M9 8.6c0 3.4 2.9 6.4 6.4 6.4l.9-1.6-2-1-.9.9c-1-.4-2.2-1.6-2.6-2.6l.9-.9-1-2z" />
  </Ico>
);

/**
 * Mascote oficial da Cápua (arquivo enviado pela marca, sem alterações — só escala e movimento).
 * Entra com mola, "respira" levemente enquanto está em cena e sai deslizando.
 */
export const MASCOTE_RATIO = 1433 / 1011;
export const Mascote: React.FC<{ t: number; at: number; out?: number; w: number; from?: 'left' | 'bottom'; style?: React.CSSProperties }> = ({
  t,
  at,
  out = 1e9,
  w,
  from = 'left',
  style,
}) => {
  const d = t - at;
  if (d < 0 || t > out + 0.5) return null;
  // easeOutBack (mola com leve overshoot)
  const x = Math.min(1, d / 0.55);
  const c = 1.6;
  const back = 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
  const sai = Math.min(1, Math.max(0, (t - out) / 0.45));
  const saiE = sai * sai;
  const bob = Math.sin(d * 2.6) * 6;
  const tilt = Math.sin(d * 1.9) * 1.6;
  const off = from === 'left' ? `translateX(${(1 - back) * -w * 1.1 - saiE * w * 1.3}px)` : `translateY(${(1 - back) * w * 1.2 + saiE * w * 1.4}px)`;
  return (
    <div
      style={{
        position: 'absolute',
        width: w,
        height: w * MASCOTE_RATIO,
        transform: `${off} translateY(${bob}px) rotate(${tilt}deg)`,
        transformOrigin: '50% 100%',
        filter: 'drop-shadow(0 28px 36px rgba(0,0,0,.35))',
        zIndex: 30,
        ...style,
      }}
    >
      <Img src={staticFile('assets/brand/mascote.png')} style={{ width: w, height: w * MASCOTE_RATIO }} />
    </div>
  );
};
