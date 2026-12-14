import React from 'react';
import { AbsoluteFill, Audio, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { C, EASE, FONT, lerp, prog } from './theme';
import { DURACAO, FPS, LINHA } from './data';
import { Camera } from './components/Camera';
import { Cue, SoundEffects } from './components/SoundEffects';
import { direcao } from './Cenas';

const DIR = LINHA.map((l, i) => direcao(l, i));

/** troca de setor: cortina grafite com o nome do setor */
const SETOR: Record<string, string> = {
  c03: 'VENDAS',
  c08: 'ADMINISTRATIVO',
  c13: 'FINANCEIRO',
  c14: 'SUPERVISÃO DAS MOTOS',
  c15: 'SERVIÇOS GERAIS',
};

const CortinaSetor: React.FC<{ t: number; at: number; nome: string }> = ({ t, at, nome }) => {
  const d = 1.4;
  const p = prog(t, at - d / 2, at + d / 2, (x) => x);
  if (p <= 0 || p >= 1) return null;
  const entra = Math.min(1, p / 0.35);
  const sai = Math.max(0, (p - 0.65) / 0.35);
  const ee = EASE(entra);
  const es = EASE(sai);
  const x0 = lerp(1300, 0, ee) + lerp(0, -1500, es);
  const txt = prog(t, at - d / 2 + 0.25, at - d / 2 + 0.45) * (1 - prog(t, at + d / 2 - 0.4, at + d / 2 - 0.25));
  return (
    <AbsoluteFill style={{ zIndex: 50 }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        <path d={`M ${x0} 0 L ${x0 + 1350} 0 Q ${x0 + 1550} 960 ${x0 + 1350} 1920 L ${x0} 1920 Q ${x0 - 200} 960 ${x0} 0 Z`} fill={C.graphite} />
        <path d={`M ${x0} 0 Q ${x0 - 200} 960 ${x0} 1920`} stroke={C.red} strokeWidth={26} fill="none" />
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 860, textAlign: 'center', fontFamily: FONT, color: C.white, opacity: txt }}>
        <div style={{ fontSize: 34, fontWeight: 500, letterSpacing: '0.2em', color: '#BDBDBD' }}>SETOR</div>
        <div style={{ fontSize: nome.length > 14 ? 72 : 96, fontWeight: 800, marginTop: 10 }}>{nome}</div>
        <div style={{ width: 120, height: 10, background: C.red, borderRadius: 5, margin: '24px auto 0' }} />
      </div>
    </AbsoluteFill>
  );
};

/** corte rápido com flash e desfoque de movimento */
const Flash: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const k = 1 - Math.min(1, Math.abs(t - at) / 0.14);
  if (k <= 0) return null;
  return <AbsoluteFill style={{ background: C.white, opacity: 0.55 * k, zIndex: 40 }} />;
};

export const Video: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const cues: Cue[] = DIR.flatMap((d) => d.cues);
  LINHA.slice(1).forEach((l) => cues.push({ t: l.S - (SETOR[l.id] ? 0.5 : 0.12), s: SETOR[l.id] ? 'whoosh-longo' : 'whoosh-curto', v: 0.35 }));
  return (
    <AbsoluteFill style={{ background: C.graphite }}>
      {LINHA.map((l, i) => {
        const d = DIR[i];
        const from = Math.round(l.S * FPS);
        const to = Math.round((l.S + l.dur) * FPS);
        // entrada com deslize rápido (whip) quando não há cortina de setor
        const whip = i > 0 && !SETOR[l.id] ? 1 - prog(t, l.S, l.S + 0.28, EASE) : 0;
        const cam = d.cam(t);
        return (
          <Sequence key={l.id} from={from} durationInFrames={to - from} name={l.id}>
            <AbsoluteFill style={{ transform: `translateX(${whip * 220}px)`, filter: whip > 0.02 ? `blur(${whip * 14}px)` : undefined }}>
              <Camera s={cam.s} fx={cam.fx} fy={cam.fy}>
                {l.planos.map((p) => (
                  <Sequence key={p.nome} from={Math.round((p.ini - l.S) * FPS)} durationInFrames={Math.round((p.fim - p.ini) * FPS)}>
                    <OffthreadVideo src={staticFile(p.src)} muted />
                  </Sequence>
                ))}
                {d.cena && d.cena(t)}
              </Camera>
              {d.hud && d.hud(t)}
            </AbsoluteFill>
            <Sequence from={Math.round(l.OFF * FPS)}>
              <Audio src={staticFile(`audio/${l.id}.wav`)} />
            </Sequence>
          </Sequence>
        );
      })}
      {LINHA.slice(1).map((l) => (SETOR[l.id] ? <CortinaSetor key={l.id} t={t} at={l.S} nome={SETOR[l.id]} /> : <Flash key={l.id} t={t} at={l.S} />))}
      <Audio
        src={staticFile('audio/trilha.wav')}
        volume={(fr) => interpolate(fr / FPS, [0, 0.5, 1.2, DURACAO - 3, DURACAO - 1.5, DURACAO], [0.42, 0.42, 0.13, 0.13, 0.35, 0], { extrapolateRight: 'clamp' })}
      />
      <SoundEffects cues={cues} />
    </AbsoluteFill>
  );
};
