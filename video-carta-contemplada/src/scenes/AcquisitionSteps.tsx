import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, EASE, EASE_OUT, FONT, lerp, prog } from '../theme';
import { W } from '../data';
import { Carro, IcoCalendario, IcoCheck, IcoDocumento, IcoLupa, IcoMoeda, IcoTroca } from '../components/BrandAssets';
import { LightBg, Rise } from '../components/Motion';
import type { Cue } from '../components/SoundEffects';

const tPratica = W('aquisicao', 'prática');
const tPaga = W('aquisicao', 'paga');
const tAssume = W('aquisicao', 'assume');
const tAprov = W('aquisicao', 'aprovação');
const tCump = W('aquisicao', 'cumprimento');
const tUtil = W('aquisicao', 'utilizar');
const tBem = W('aquisicao', 'bem');

const PASSOS = [
  { n: 1, t: 'PAGAMENTO DO', b: 'VALOR INICIAL', at: tPaga - 0.15, sub: 'valor pago pela aquisição da cota' },
  { n: 2, t: 'ASSUMIR AS', b: 'PARCELAS RESTANTES', at: tAssume - 0.1, sub: 'pagamentos que faltam no contrato' },
  { n: 3, t: 'APROVAÇÃO DA', b: 'ADMINISTRADORA', at: tAprov - 0.15, sub: 'análise de documentos e transferência da cota' },
  { n: 4, t: 'UTILIZAÇÃO DO', b: 'CRÉDITO', at: tUtil - 0.15, sub: 'para comprar o bem, conforme o contrato' },
];
const TOP = 330;
const STEP_H = 205;
const tFlow = W('aquisicao', 'comprar') - 0.3;

export const aquisicaoCues: Cue[] = [
  { t: tPratica - 0.2, s: 'whoosh-curto', v: 0.35 },
  ...PASSOS.map((p) => ({ t: p.at, s: 'pop' as const, v: 0.4 })),
  { t: tAssume + 0.5, s: 'calendario', v: 0.4 },
  { t: tAprov + 0.4, s: 'documento', v: 0.45 },
  { t: tCump, s: 'documento', v: 0.35 },
  { t: tUtil + 0.4, s: 'whoosh-curto', v: 0.3 },
  ...[0, 1, 2, 3].map((i) => ({ t: tFlow + i * 0.16, s: 'tick' as const, v: 0.35 })),
  { t: tFlow + 0.7, s: 'confirmacao', v: 0.45 },
];

const Icone: React.FC<{ n: number; t: number; at: number }> = ({ n, t, at }) => {
  const cor = C.red;
  if (n === 1) return <IcoMoeda s={70} cor={cor} sw={1.8} />;
  if (n === 2) {
    const flip = Math.floor(Math.max(0, t - at - 0.6) / 0.45) % 4;
    return (
      <div style={{ position: 'relative' }}>
        <IcoCalendario s={70} cor={cor} sw={1.8} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 32, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 22, color: cor }}>{12 + flip}</div>
      </div>
    );
  }
  if (n === 3) {
    const k = Math.floor(Math.max(0, t - at) / 0.8) % 3;
    return [<IcoDocumento key={0} s={70} cor={cor} sw={1.8} />, <IcoLupa key={1} s={70} cor={cor} sw={1.8} />, <IcoTroca key={2} s={70} cor={cor} sw={1.8} />][k];
  }
  return <IcoCheck s={70} cor={cor} sw={2.4} />;
};

export const AcquisitionSteps: React.FC<{ t: number }> = ({ t }) => {
  const flow = prog(t, tFlow, tFlow + 0.7, EASE);
  const link = prog(t, tUtil + 0.2, tUtil + 1.1, EASE_OUT);
  return (
    <AbsoluteFill>
      <LightBg t={t} />
      <div style={{ position: 'absolute', left: 80, top: 190 }}>
        <Rise t={t} at={tPratica - 0.1} text="NA PRÁTICA" size={86} color={C.graphite} align="left" highlight={['PRÁTICA']} />
      </div>
      {/* linha do fluxo completo */}
      <div style={{ position: 'absolute', left: 129, top: TOP + 90, width: 6, height: (STEP_H * 3) * flow, background: C.red, borderRadius: 3 }} />
      {PASSOS.map((p, i) => {
        const a = prog(t, p.at, p.at + 0.45, EASE_OUT);
        const ok = prog(t, tFlow + i * 0.16, tFlow + i * 0.16 + 0.2);
        const y = TOP + i * STEP_H;
        return (
          <div key={i} style={{ position: 'absolute', left: 70, top: y, width: 870, height: 180, opacity: a, transform: `translateY(${(1 - a) * 50}px)`, fontFamily: FONT }}>
            <div
              style={{
                position: 'absolute',
                left: 90,
                right: 0,
                top: 0,
                bottom: 0,
                background: C.white,
                borderRadius: 28,
                boxShadow: '0 16px 40px rgba(33,34,32,.10)',
                border: `2px solid ${ok > 0 ? C.red : '#e6e2db'}`,
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: 18,
                top: 52,
                width: 84,
                height: 84,
                borderRadius: 42,
                background: ok > 0 ? C.red : C.graphite,
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 40,
                fontWeight: 900,
                boxShadow: '0 0 0 8px ' + C.off,
              }}
            >
              {ok > 0 ? <IcoCheck s={48} sw={3.2} /> : p.n}
            </div>
            <div style={{ position: 'absolute', left: 140, top: 26 }}>
              <div style={{ fontSize: 34, fontWeight: 600, color: '#555' }}>{p.t}</div>
              <div style={{ fontSize: 46, fontWeight: 900, color: C.graphite, lineHeight: 1.05 }}>{p.b}</div>
              <div style={{ fontSize: 28, fontWeight: 500, color: '#6b6d6a', marginTop: 8 }}>{p.sub}</div>
            </div>
            {p.n < 4 && (
              <div style={{ position: 'absolute', right: 34, top: 50 }}>
                <Icone n={p.n} t={t} at={p.at} />
              </div>
            )}
            {p.n === 4 && (
              // carta → carro
              <div style={{ position: 'absolute', right: 26, top: 34, width: 250, height: 110 }}>
                <div style={{ position: 'absolute', left: 0, top: 20, width: 84, height: 60, borderRadius: 10, background: C.red, color: '#fff', fontSize: 15, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', lineHeight: 1.05 }}>
                  CARTA
                </div>
                <div style={{ position: 'absolute', left: 90, top: 48, height: 4, width: 60 * link, background: C.red, borderRadius: 2 }} />
                <div style={{ position: 'absolute', left: 150, top: 22, opacity: prog(t, tUtil + 0.7, tUtil + 1.0), transform: `scale(${lerp(0.7, 1, prog(t, tUtil + 0.7, tUtil + 1.1, EASE_OUT))})` }}>
                  <Carro w={110} cor={C.graphite} />
                </div>
              </div>
            )}
          </div>
        );
      })}
      {/* aviso legal */}
      <div
        style={{
          position: 'absolute',
          left: 80,
          right: 80,
          top: TOP + 4 * STEP_H + 20,
          fontFamily: FONT,
          fontSize: 34,
          fontWeight: 600,
          color: C.graphite,
          textAlign: 'center',
          lineHeight: 1.3,
          opacity: prog(t, tAprov + 0.2, tAprov + 0.6),
        }}
      >
        Sujeito à aprovação e às condições
        <br />
        contratuais da administradora.
      </div>
    </AbsoluteFill>
  );
};
