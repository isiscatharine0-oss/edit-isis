// Identidade visual — Mercado Comunicação (paleta de referência do briefing).
// Se os arquivos oficiais da marca tiverem códigos diferentes, altere SOMENTE aqui.
export const COLORS = {
  black: '#090909',
  yellow: '#FFBF00',
  orange: '#F28B16',
  offWhite: '#F5EFE5',
  brown: '#42210C',
} as const;

export const FONTS = {
  // Display: Barlow Semi Condensed (levemente condensada) — letterings de impacto
  display: '"Barlow Semi Condensed", "Barlow", sans-serif',
  // Texto de apoio: Barlow
  text: '"Barlow", sans-serif',
} as const;

export const WEIGHT = {light: 300, regular: 400, medium: 500, bold: 700, extraBold: 800, black: 900} as const;

export const VIDEO = {width: 1080, height: 1920, fps: 30} as const;

// Área segura para Instagram Reels (interface do app: topo, legenda/rodapé e botões à direita)
export const SAFE = {top: 250, bottom: 1500, left: 90, right: 990} as const;
export const CENTER_X = VIDEO.width / 2;
