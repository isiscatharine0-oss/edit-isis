import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { C, EASE, EASE_OUT, FONT, lerp, prog, track } from '../theme';
import { W } from '../data';
import { K, Phone, PHONE_H, PHONE_W, SW } from '../components/Phone';
import { BrowserBar, Highlight, Shot, Tap, URL, WEB_TOP } from '../components/Site';
import { RedBg } from '../components/Motion';
import { Mascote } from '../components/BrandAssets';
import type { Cue } from '../components/SoundEffects';
import CAP from '../../data/captura-site.json';
import CARTA from '../../data/captura-carta.json';

const S = W('site', 'olha');
const tSite = W('site', 'site');
const tDiv = W('site', 'diversas');
const tCartas = W('site', 'cartas');
const tValores = W('site', 'valores');
const tCred = W('site', 'crédito');
const tEnt = W('site', 'entradas');
const tParc = W('site', 'parcelas');

// roteiro de navegação (s)
const T_TYPE_A = S + 0.15;
const T_TYPE_B = S + 0.95;
const T_HOME = S + 1.2;
const T_MENU = tSite + 0.1;
const T_ITEM = T_MENU + 0.75;
const T_CONT = T_ITEM + 0.3;
const T_TAB = tDiv - 0.05;
const T_LIST = T_TAB + 0.15;
const T_SCROLL_A = T_LIST + 0.35;
const T_SCROLL_B = tCartas + 0.75;
const T_ROW = T_SCROLL_B + 0.1;
const T_CHECK = tValores - 0.75;
const T_FOOT = T_CHECK + 0.12;

const menuBtn = CAP.menuBtn;
const item = CAP.menuItens[0];
const aba = CAP.abas[1];
const SCROLL = CARTA.scrollY; // 508
const ROW_Y = CARTA.linha.y; // linha 1211 (coordenada do documento)
const ROW_H = 43;
const FOOT_Y = 711;

export const siteCues: Cue[] = [
  { t: S - 0.35, s: 'whoosh-longo', v: 0.4 },
  ...Array.from({ length: 8 }, (_, i) => ({ t: T_TYPE_A + i * 0.1, s: 'tick' as const, v: 0.22 })),
  { t: T_MENU, s: 'toque', v: 0.5 },
  { t: T_ITEM, s: 'toque', v: 0.5 },
  { t: T_TAB, s: 'toque', v: 0.5 },
  { t: T_SCROLL_A, s: 'whoosh-curto', v: 0.25 },
  { t: T_ROW, s: 'pop', v: 0.3 },
  { t: T_CHECK, s: 'clique', v: 0.6 },
  { t: T_FOOT + 0.1, s: 'notificacao', v: 0.35 },
  { t: tCred - 0.1, s: 'impacto-suave', v: 0.45 },
  { t: tEnt - 0.1, s: 'impacto-suave', v: 0.4 },
  { t: tParc - 0.1, s: 'impacto-suave', v: 0.4 },
];

// posição do celular no quadro (zoom 1)
const PX = 540 - PHONE_W / 2;
const PY = 790 - PHONE_H / 2;
const sx = (x: number) => PX + 16 + x * K; // tela (CSS px) → vídeo
const sy = (y: number) => PY + 16 + y * K;

const PAINEIS = [
  { at: tCred - 0.1, label: 'CRÉDITO', pre: 'R$', valor: '19.062,00', exp: 'valor destinado à aquisição do bem, conforme o contrato' },
  { at: tEnt - 0.1, label: 'ENTRADA', pre: 'R$', valor: '9.150,00', exp: 'valor inicial anunciado para a aquisição da cota' },
  { at: tParc - 0.1, label: 'PRAZO E PARCELA', pre: '', valor: '', exp: 'pagamentos restantes do contrato' },
];

export const WebsiteNavigation: React.FC<{ t: number }> = ({ t }) => {
  // câmera: zoom e ponto de foco (coordenadas da tela do celular)
  const z = track(t, [
    [S - 0.3, 0.92],
    [S + 0.5, 1],
    [T_ROW - 0.3, 1],
    [T_ROW + 0.4, 1.5],
    [T_CHECK + 0.3, 1.5],
    [tValores - 0.1, 1.38],
  ]);
  const fy = track(t, [
    [T_ROW - 0.3, 422],
    [T_ROW + 0.4, WEB_TOP + ROW_Y - SCROLL + 20],
    [T_CHECK + 0.3, WEB_TOP + ROW_Y - SCROLL + 20],
    [tValores - 0.1, 760],
  ]);
  const fx = track(t, [
    [T_ROW - 0.3, 195],
    [T_ROW + 0.4, 195],
    [T_CHECK + 0.3, 195],
    [tValores - 0.1, 195],
  ]);
  const ty = track(t, [
    [T_ROW - 0.3, 790],
    [T_ROW + 0.4, 820],
    [T_CHECK + 0.3, 820],
    [tValores - 0.1, 535],
  ]);
  const enter = prog(t, S - 0.4, S + 0.35, EASE_OUT);
  const fvx = sx(fx);
  const fvy = sy(fy);
  const tx = 540 - fvx * z;
  const tyy = ty - fvy * z + (1 - enter) * 900;

  const scroll = track(t, [
    [T_SCROLL_A, 0],
    [T_SCROLL_B, SCROLL],
  ]);
  const foot = prog(t, T_FOOT, T_FOOT + 0.3, EASE_OUT);

  return (
    <AbsoluteFill>
      <RedBg t={t} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: `translate(${tx}px, ${tyy}px) scale(${z})` }}>
        <div style={{ position: 'absolute', left: PX, top: PY }}>
          <Phone>
            {/* página em branco antes de carregar */}
            <div style={{ position: 'absolute', inset: 0, background: '#fff' }} />
            <Shot src="home-topo.png" opacity={prog(t, T_HOME - 0.1, T_HOME + 0.1)} />
            <Shot src="home-menu.png" opacity={prog(t, T_MENU + 0.05, T_MENU + 0.2)} />
            <Shot src="cont-topo.png" opacity={prog(t, T_CONT, T_CONT + 0.15)} />
            {t >= T_LIST - 0.05 && (
              <Shot src="cont-lista.png" h={1700} scroll={scroll} opacity={prog(t, T_LIST - 0.05, T_LIST + 0.1)}>
                <Highlight t={t} box={{ x: 4, y: ROW_Y, w: 382, h: ROW_H - 3 }} at={T_ROW} out={T_FOOT + 1.2} />
                {t >= T_CHECK + 0.05 && (
                  <Img src={staticFile('assets/website/sel-linha.png')} style={{ position: 'absolute', left: 0, top: ROW_Y - 1, width: SW, height: ROW_H }} />
                )}
                <Tap t={t} x={CARTA.checkbox.x} y={ROW_Y + 20} at={T_CHECK} />
              </Shot>
            )}
            {/* rodapé fixo com o resumo da carta selecionada (captura real) */}
            {foot > 0 && (
              <Img
                src={staticFile('assets/website/sel-rodape.png')}
                style={{ position: 'absolute', left: 0, top: FOOT_Y + (1 - foot) * 140, width: SW, height: 133, zIndex: 3 }}
              />
            )}
            <BrowserBar url={URL} typing={prog(t, T_TYPE_A, T_TYPE_B)} caret={t < T_HOME} loading={prog(t, T_TYPE_B, T_HOME)} />
            <Tap t={t} x={menuBtn.x + menuBtn.w / 2} y={WEB_TOP + menuBtn.y + menuBtn.h / 2} at={T_MENU} />
            <Tap t={t} x={110} y={WEB_TOP + item.y + item.h / 2} at={T_ITEM} />
            <Tap t={t} x={aba.x + aba.w / 2} y={WEB_TOP + aba.y + aba.h / 2} at={T_TAB} />
            {t > T_ITEM - 0.1 && t < T_ITEM + 0.5 && (
              <Highlight t={t} box={{ x: item.x, y: WEB_TOP + item.y, w: item.w, h: item.h }} at={T_ITEM - 0.25} out={T_ITEM + 0.15} r={8} />
            )}
            {t > T_TAB - 0.4 && t < T_TAB + 0.6 && (
              <Highlight t={t} box={{ x: aba.x, y: WEB_TOP + aba.y, w: aba.w, h: aba.h }} at={T_TAB - 0.35} out={T_TAB + 0.25} r={6} />
            )}
          </Phone>
        </div>
      </div>
      {/* mascote apresenta o site no "Olha só!" */}
      <Mascote t={t} at={S - 0.15} out={tSite + 0.15} w={330} style={{ left: -6, top: 1010 }} />
      {/* valores saltando da tela */}
      {PAINEIS.map((p, i) => {
        const a = prog(t, p.at, p.at + 0.4, EASE_OUT);
        if (a <= 0) return null;
        const y = 752 + i * 234;
        const fromY = 470; // posição do rodapé na tela
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 60,
              width: 900,
              top: lerp(fromY, y, a),
              height: 222,
              borderRadius: 30,
              background: i === 0 ? C.white : C.graphite,
              boxShadow: '0 24px 60px rgba(0,0,0,.35)',
              transform: `scale(${lerp(0.4, 1, a)})`,
              transformOrigin: '50% 0',
              opacity: Math.min(1, a * 2),
              fontFamily: FONT,
              padding: '22px 36px',
              boxSizing: 'border-box',
              color: i === 0 ? C.graphite : C.white,
            }}
          >
            <div style={{ fontSize: 32, fontWeight: 800, letterSpacing: '0.12em', color: i === 0 ? C.red : C.silver }}>{p.label}</div>
            <div style={{ fontWeight: 900, letterSpacing: '-0.02em', lineHeight: 1.0, marginTop: 4, whiteSpace: 'nowrap' }}>
              {i < 2 ? (
                <>
                  <span style={{ fontSize: 64, marginRight: 14 }}>{p.pre}</span>
                  <span style={{ fontSize: 120 }}>{p.valor}</span>
                </>
              ) : (
                <>
                  <span style={{ fontSize: 112 }}>52x</span>
                  <span style={{ fontSize: 50, fontWeight: 600, margin: '0 16px' }}>de</span>
                  <span style={{ fontSize: 64, marginRight: 12 }}>R$</span>
                  <span style={{ fontSize: 112 }}>379,00</span>
                </>
              )}
            </div>
            <div style={{ fontSize: 26, fontWeight: 500, marginTop: 8, opacity: 0.85, whiteSpace: 'nowrap' }}>{p.exp}</div>
          </div>
        );
      })}
      {/* identificação da carta */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          top: 684,
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 30,
          letterSpacing: '0.1em',
          color: C.white,
          background: C.red,
          borderRadius: 999,
          padding: '10px 26px',
          opacity: prog(t, tCred - 0.1, tCred + 0.2),
          boxShadow: '0 10px 30px rgba(0,0,0,.25)',
        }}
      >
        CARTA 1211 · LISTA DO SITE EM 07/12/2026
      </div>
    </AbsoluteFill>
  );
};
