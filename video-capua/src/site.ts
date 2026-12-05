// Geometria das capturas reais do site (CSS px, viewport mobile 390 × 844).
// Valores medidos com Playwright em capuaconsorcios.com.br (ver tools/captura.js).
import home from '../public/site/home.json';

export type Chunk = { src: string; y: number; h: number };

export const HOME_CHUNKS: Chunk[] = home.chunks;

export const SITE = {
  headerH: 69,
  menuBtn: { x: 350, y: 34 }, // centro, coordenadas da área web
  menuPanelH: 387, // painel do menu aberto (abaixo do header)
  menuItems: {
    cartas: { x: 20, y: 76, w: 350, h: 51 },
    consorcios: { x: 20, y: 179, w: 350, h: 51 },
  },
  waFloat: { x: 314, y: 668, w: 58, h: 58 }, // fixo, coordenadas da área web (744 de altura)
  objetivos: home.secs['#objetivos'].y,
  objCards: home.objCards as { x: number; y: number; w: number; h: number }[],
  depoimentos: home.secs['#depoimentos'].y,
  depCards: home.depCards as { x: number; y: number; w: number; h: number }[],
  entrada: 2142, // topo da seção "Quanto você tem de entrada?"
  entInput: { x: 48, y: 2554, w: 294, h: 57 },
  entStripH: 1431,
  calcResult: { x: 48, y: 2763, w: 168, h: 53 },
  formClip: { x: 20, y: 3152, w: 350, h: 205 },
  nameField: { x: 48, y: 3162, w: 294, h: 52 },
  phoneField: { x: 48, y: 3225, w: 294, h: 52 },
  checkbox: { x: 52, y: 3290, w: 13, h: 13 },
  sendBtn: { x: 48, y: 3357, w: 208, h: 49 },
};

// Página /consorcio-de-carro/
export const CARRO = {
  title: { x: 20, y: 200, w: 350, h: 135 },
  simular: { x: 20, y: 482, w: 262, h: 50 },
};

// Página /contempladas/ (aba "Cartas contempladas")
export const CONT = {
  voltar: { x: 0, y: 0, w: 390, h: 35 },
  tabCartas: { x: 143, y: 285, w: 160, h: 45 },
  card1: { x: 27, y: 409, w: 335, h: 95 },
  credito: { x: 39, y: 440, w: 94, h: 32 },
  entrada: { x: 39, y: 472, w: 100, h: 22 },
  parcelas: { x: 141, y: 472, w: 68, h: 22 },
  tabela: { x: 12, y: 1152, w: 378, h: 380 },
};
