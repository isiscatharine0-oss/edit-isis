import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, EASE, EASE_OUT, FONT, lerp, prog } from '../theme';
import { W } from '../data';
import { Carro, Casa, Moto } from '../components/BrandAssets';
import { RedBg, Rise } from '../components/Motion';
import type { Cue } from '../components/SoundEffects';

const tCarro = W('hook', 'carro');
const tMoto = W('hook', 'moto');
const tImovel = W('hook', 'imóvel');
const tSem = W('hook', 'sem');
const tNem = W('hook', 'nem');
const tSorteado = W('hook', 'sorteado');
const tCons = W('hook', 'consórcio');
const tJunta = tSem - 0.25; // objetos se reorganizam

export const hookCues: Cue[] = [
  { t: 0.12, s: 'impacto-suave', v: 0.55 },
  { t: tCarro - 0.35, s: 'whoosh-curto', v: 0.45 },
  { t: tMoto - 0.05, s: 'pop', v: 0.5 },
  { t: tImovel - 0.05, s: 'pop', v: 0.5 },
  { t: tJunta - 0.1, s: 'whoosh-longo', v: 0.35 },
  { t: tSem, s: 'impacto-suave', v: 0.45 },
  { t: tNem, s: 'impacto-suave', v: 0.45 },
  { t: tSorteado, s: 'clique', v: 0.4 },
];

const Label: React.FC<{ t: number; at: number; small: string; big: string; align: 'left' | 'right'; out: number }> = ({ t, at, small, big, align, out }) => (
  <div style={{ textAlign: align }}>
    <Rise t={t} at={at} text={small} size={58} weight={700} align={align} out={out} />
    <Rise t={t} at={at + 0.06} text={big} size={118} align={align} out={out} />
  </div>
);

export const HookScene: React.FC<{ t: number }> = ({ t }) => {
  const j = prog(t, tJunta, tJunta + 0.6, EASE);
  const enter = (at: number, from: number) => lerp(from, 0, prog(t, at - 0.2, at + 0.35, EASE_OUT));
  const vis = (at: number) => prog(t, at - 0.2, at + 0.1);
  const roda = (t - tCarro) * -420;

  // layout A (ziguezague) → layout B (linha inferior)
  const car = { x: lerp(60, 70, j) + enter(tCarro, -900), y: lerp(560, 1110, j), w: lerp(500, 360, j) };
  const moto = { x: lerp(650, 455, j) + enter(tMoto, 700), y: lerp(780, 1010, j), w: lerp(330, 210, j) };
  const casa = { x: lerp(60, 690, j), y: lerp(1090, 1040, j) + enter(tImovel, 500), w: lerp(430, 290, j) };

  return (
    <AbsoluteFill>
      <RedBg t={t} />
      {/* Pergunta de abertura */}
      <div style={{ position: 'absolute', left: 60, right: 60, top: 250 }}>
        <Rise t={t} at={0.15} text="COMO COMPRAR?" size={128} stagger={0.1} out={tJunta - 0.2} />
      </div>
      {/* chão sutil */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1350, height: 2, background: 'rgba(255,255,255,.12)', opacity: j }} />
      {/* objetos */}
      <div style={{ position: 'absolute', left: car.x, top: car.y, opacity: vis(tCarro) }}>
        <Carro w={car.w} cor={C.white} roda={roda} />
      </div>
      <div style={{ position: 'absolute', left: moto.x, top: moto.y, opacity: vis(tMoto), filter: 'drop-shadow(0 30px 30px rgba(0,0,0,.35))' }}>
        <Moto w={moto.w} />
      </div>
      <div style={{ position: 'absolute', left: casa.x, top: casa.y, opacity: vis(tImovel), filter: 'drop-shadow(0 20px 30px rgba(0,0,0,.3))' }}>
        <Casa w={casa.w} />
      </div>
      {/* rótulos (layout A) */}
      <div style={{ position: 'absolute', right: 70, top: 600 }}>
        <Label t={t} at={tCarro} small="SEU" big="CARRO" align="right" out={tJunta - 0.15} />
      </div>
      <div style={{ position: 'absolute', left: 70, top: 860 }}>
        <Label t={t} at={tMoto} small="SUA" big="MOTO" align="left" out={tJunta - 0.15} />
      </div>
      <div style={{ position: 'absolute', right: 70, top: 1140 }}>
        <Label t={t} at={tImovel} small="SEU" big="IMÓVEL" align="right" out={tJunta - 0.15} />
      </div>
      {/* Layout B: mensagens principais */}
      <div style={{ position: 'absolute', left: 50, right: 50, top: 330 }}>
        <Rise t={t} at={tSem} text="SEM PRECISAR" size={104} />
        <Rise t={t} at={tSem + 0.25} text="FINANCIAR" size={136} />
      </div>
      <div style={{ position: 'absolute', left: 50, right: 50, top: 640, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Rise t={t} at={tNem} text="NEM ESPERAR PELO" size={86} weight={800} />
        <div
          style={{
            marginTop: 18,
            background: C.white,
            borderRadius: 20,
            padding: '6px 34px',
            transform: `scale(${lerp(0.6, 1, prog(t, tSorteado - 0.1, tSorteado + 0.3, EASE_OUT))})`,
            opacity: prog(t, tSorteado - 0.1, tSorteado + 0.1),
          }}
        >
          <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 124, color: C.red, letterSpacing: '-0.02em' }}>SORTEIO</span>
        </div>
      </div>
      {/* "em um consórcio?" fecha a pergunta */}
      <div style={{ position: 'absolute', left: 50, right: 50, top: 930, opacity: 0.9 }}>
        <Rise t={t} at={tCons - 0.1} text="EM UM CONSÓRCIO?" size={56} weight={700} />
      </div>
    </AbsoluteFill>
  );
};
