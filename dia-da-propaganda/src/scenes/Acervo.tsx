import React from 'react';
import {useCurrentFrame} from 'remotion';
import {CampaignFrame, Rect, Swap} from '../components/CampaignFrame';
import {Wire} from '../components/Wire';
import {ARCHIVE, archiveCam} from '../config/choreography';
import {CLIPS} from '../config/media';
import {COLORS} from '../config/theme';
import {cue, seg, sec, word} from '../config/timeline';
import {EASE, keys, prog} from '../lib/anim';
import {voiceLevel} from '../lib/voice';

/*
 * ACERVO PUBLICITÁRIO EM MOVIMENTO — estrutura contínua das cenas 03, 04 e 05.
 *
 *   CENA 03 (HISTÓRIA)   linhas saem da esfera -> setas -> molduras com campanhas ANTIGAS
 *   CENA 04 (EVOLUÇÃO)   as MESMAS molduras recebem campanhas RECENTES por máscara;
 *                        ritmo acelera; a composição se expande revelando novos materiais
 *   CENA 05 (RECOLHER)   molduras se recolhem e as linhas voltam para a esfera (movimento inverso)
 */

// ---------- layout (px, quadro 1080x1920 — dentro da área segura do Reels) ----------
const SY = ARCHIVE.sphereY;
const SR = ARCHIVE.sphereSize / 2;
const LAYOUT = {
  hero: {x: 90, y: 470, w: 900, h: 500} as Rect,
  r2L: {x: 90, y: 1004, w: 435, h: 242} as Rect,
  r2R: {x: 555, y: 1004, w: 435, h: 242} as Rect,
  r3L: {x: 90, y: 1280, w: 435, h: 242} as Rect,
  r3R: {x: 555, y: 1280, w: 435, h: 242} as Rect,
};

// ---------- tempos ----------
const S3 = cue('s3_mas');
const WIRES_AT = cue('s3_mas', 'start', 1.15);
const HERO_OPEN = cue('s3_mas', 'start', 1.85);
const RADIO = {from: cue('s3_radio', 'start', -0.15), to: cue('s3_radio', 'end', 0.3)};
const JORNAIS = cue('s3_jornais', 'start', -0.05);
const TV = cue('s3_tv', 'start', -0.05);
const RUAS = cue('s3_ruas', 'start', -0.05);
const TELAS = cue('s3_telas', 'start', -0.05);
const E = cue('s4_epoca', 'start', 0.1);
const ACEL = word('s4_agora', 'acelerar', -0.1);
const EXPLORAR = cue('s4_explorar', 'start', -0.1);
export const COLLAPSE = cue('s5_automatica', 'start', -0.45);

// ---------- programa de cada moldura ----------
// CENA 03 = antigas | CENA 04 = recentes (troca dentro da própria moldura)
const PROGRAM: Record<'hero' | 'r2L' | 'r2R' | 'r3L' | 'r3R', {openAt: number; items: Swap[]}> = {
  hero: {
    openAt: HERO_OPEN,
    items: [
      {clip: CLIPS.cidadeAerea, at: cue('s3_mas', 'start', 2.45)}, // "...transformar ideias em comunicação"
      {clip: CLIPS.retratoPortao, at: JORNAIS, dir: 'up'}, // jornais
      {clip: CLIPS.tvDemocratas, at: TV, dir: 'left'}, // televisão
      {clip: CLIPS.estudantesRua, at: RUAS, dir: 'up'}, // ruas
      {clip: CLIPS.samba, at: TELAS + sec(0.35), dir: 'right'}, // telas
      // CENA 04 — recentes
      {clip: CLIPS.selfieRua, at: E, dir: 'up', dur: 20},
      {clip: CLIPS.luzesAvenida, at: ACEL, dir: 'left', dur: 10},
      {clip: CLIPS.parque, at: EXPLORAR + sec(0.25), dir: 'up', dur: 18},
    ],
  },
  r2L: {
    openAt: RUAS + sec(0.35),
    items: [
      {clip: CLIPS.estradaAerea, at: RUAS + sec(0.6)},
      {clip: CLIPS.futebol, at: E + sec(0.3), dir: 'up', dur: 18},
      {clip: CLIPS.danca, at: ACEL + sec(0.22), dir: 'left', dur: 10},
    ],
  },
  r2R: {
    openAt: TELAS,
    items: [
      {clip: CLIPS.sorrisoChapeu, at: TELAS + sec(0.2)},
      {clip: CLIPS.bale, at: E + sec(0.5), dir: 'up', dur: 18},
      {clip: CLIPS.noiteAerea, at: ACEL + sec(0.44), dir: 'left', dur: 10},
    ],
  },
  r3L: {openAt: EXPLORAR + sec(0.55), items: [{clip: CLIPS.paiFilha, at: EXPLORAR + sec(0.8)}]},
  r3R: {openAt: EXPLORAR + sec(0.7), items: [{clip: CLIPS.turma, at: EXPLORAR + sec(0.95)}]},
};

// recolhimento (cena 05): de baixo para cima, depois as linhas
const COLLAPSE_AT = {r3L: COLLAPSE, r3R: COLLAPSE + 2, r2L: COLLAPSE + 5, r2R: COLLAPSE + 7, hero: COLLAPSE + 10};
const WIRES_BACK = COLLAPSE + 16;

export const ACERVO_RANGE = {from: S3, to: WIRES_BACK + 30};

// trechos "T" que conectam uma linha de molduras à seguinte
const branch = (fromY: number, toY: number, xs: number[]) =>
  xs.map((x) => [
    [540, fromY],
    [540, fromY + (toY - fromY) / 2],
    [x, fromY + (toY - fromY) / 2],
    [x, toY - 6],
  ]) as [number, number][][];

export const Acervo: React.FC = () => {
  const f = useCurrentFrame();
  if (f < ACERVO_RANGE.from || f > ACERVO_RANGE.to) return null;
  const L = LAYOUT;
  const {scale, off} = archiveCam(f);
  const o = ARCHIVE.exploreOrigin;
  // "rádio": as linhas viram onda sonora guiada pela voz
  const radioEnv = prog(f, RADIO.from, RADIO.from + 10, EASE.out) * (1 - prog(f, RADIO.to - 8, RADIO.to + 4, EASE.inOut));
  const wave = {amp: radioEnv * (10 + 30 * voiceLevel(f)), phase: (f - RADIO.from) * 0.42};
  // "jornais": régua editorial dupla (cabeçalho de página) sobre a moldura principal
  const rule = prog(f, JORNAIS + 2, JORNAIS + 18, EASE.inOut) - prog(f, TV - 4, TV + 10, EASE.inOut);
  // ponto de partida das linhas = borda da esfera (no espaço não escalado)
  const sx0 = 540 - SR + 4;
  const sx1 = 540 + SR - 4;
  const emph = [TELAS + sec(0.3)];

  return (
    <div style={{position: 'absolute', inset: 0, transform: `translateY(${off}px) scale(${scale})`, transformOrigin: `${o.x}px ${o.y}px`}}>
      {/* linhas da esfera às molduras */}
      <Wire points={[[sx0, SY], [L.hero.x, SY], [L.hero.x, L.hero.y - 8]]} frame={f} at={WIRES_AT} dur={26} arrow retractAt={WIRES_BACK} retractDur={22} wave={wave} />
      <Wire points={[[sx1, SY], [L.hero.x + L.hero.w, SY], [L.hero.x + L.hero.w, L.hero.y - 8]]} frame={f} at={WIRES_AT} dur={26} arrow retractAt={WIRES_BACK} retractDur={22} wave={{...wave, phase: wave.phase + 1.3}} />
      {rule > 0 && (
        <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
          {[438, 446].map((yy, i) => (
            <line key={i} x1={540 - 380 * rule} x2={540 + 380 * rule} y1={yy} y2={yy} stroke={COLORS.offWhite} strokeOpacity={i ? 0.45 : 0.8} strokeWidth={i ? 1 : 2} />
          ))}
        </svg>
      )}
      {/* conexões entre linhas de molduras */}
      {branch(L.hero.y + L.hero.h, L.r2L.y, [L.r2L.x + L.r2L.w / 2, L.r2R.x + L.r2R.w / 2]).map((pts, i) => (
        <Wire key={'b2' + i} points={pts} frame={f} at={RUAS + sec(0.05) + i * 6} dur={14} arrow width={1.6} retractAt={COLLAPSE + 4} retractDur={12} />
      ))}
      {branch(L.r2L.y + L.r2L.h, L.r3L.y, [L.r3L.x + L.r3L.w / 2, L.r3R.x + L.r3R.w / 2]).map((pts, i) => (
        <Wire key={'b3' + i} points={pts} frame={f} at={EXPLORAR + sec(0.35) + i * 5} dur={14} arrow width={1.6} retractAt={COLLAPSE - 2} retractDur={12} />
      ))}
      {(Object.keys(PROGRAM) as (keyof typeof PROGRAM)[]).map((k) => (
        <CampaignFrame key={k} rect={L[k]} frame={f} openAt={PROGRAM[k].openAt} items={PROGRAM[k].items} collapseAt={COLLAPSE_AT[k]} emphasisAt={emph} />
      ))}
    </div>
  );
};

export const ACERVO_CUES = {S3, WIRES_AT, HERO_OPEN, JORNAIS, TV, RUAS, TELAS, E, ACEL, EXPLORAR, COLLAPSE, WIRES_BACK, radio: seg('s3_radio')};
