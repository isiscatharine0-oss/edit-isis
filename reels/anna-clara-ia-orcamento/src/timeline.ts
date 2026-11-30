import edit from '../data/edit.json';

export type Edit = typeof edit;
export const EDIT = edit as Edit;
export const DURATION_S = EDIT.duration;

/**
 * Roteiro visual (tempos em segundos na linha do tempo JÁ EDITADA).
 * split = altura do painel superior em px (o restante é Anna). 'full' = Anna em tela cheia.
 * Os tempos foram ancorados nas palavras da fala (data/edit.json → captions[].words[]).
 */
export type SceneId =
  | 'casoReal' | 'memo' | 'gate' | 'outrosCasos' | 'full' | 'agenda' | 'auditoria' | 'orcamento'
  | 'mentalidade' | 'pessoaVsTec' | 'ralo' | 'conta' | 'ano2027' | 'iaCrucial' | 'niveis';

export type Scene = {id: SceneId; start: number; end: number; split: number | 'full'; light?: boolean};

export const SCENES: Scene[] = [
  {id: 'casoReal', start: 0.0, end: 2.05, split: 1000},            // "O empresário bilionário pediu pra que…"
  {id: 'memo', start: 2.05, end: 7.1, split: 1080},                 // "…todo funcionário líder que provasse…"
  {id: 'gate', start: 7.1, end: 9.15, split: 1040},                 // "antes de pedir pra contratar mais gente"
  {id: 'outrosCasos', start: 9.15, end: 11.05, split: 1040},        // "Isso tem acontecido o tempo todo"
  {id: 'full', start: 11.05, end: 14.75, split: 'full'},            // "e muita empresa ainda não parou pra fazer uma conta básica"
  {id: 'agenda', start: 14.75, end: 17.7, split: 1000},             // "O que pode ser automatizado no dia a dia?"
  {id: 'auditoria', start: 17.7, end: 23.35, split: 1060},          // "Quais são as tarefas que a sua equipe faz hoje…"
  {id: 'orcamento', start: 23.35, end: 25.4, split: 1000, light: true}, // "Isso precisa entrar no orçamento da tua empresa"
  {id: 'mentalidade', start: 25.4, end: 28.65, split: 1040},        // "…começar na mudança de mentalidade da tua equipe"
  {id: 'pessoaVsTec', start: 28.65, end: 33.3, split: 1060},        // "…tarefa repetitiva enquanto a tecnologia poderia estar fazendo"
  {id: 'ralo', start: 33.3, end: 36.15, split: 1000},               // "você está deixando o dinheiro cair pelo ralo"
  {id: 'full', start: 36.15, end: 39.65, split: 'full'},            // "E toda vez que o empresário… sente essa falta"
  {id: 'conta', start: 39.65, end: 40.95, split: 1040, light: true},// "e a conta chega."
  {id: 'full', start: 40.95, end: 43.05, split: 'full'},            // "Mas você, que está vendo esse vídeo,"
  {id: 'ano2027', start: 43.05, end: 45.3, split: 980},             // "vai mudar o seu orçamento em 2027"
  {id: 'iaCrucial', start: 45.3, end: 47.95, split: 1000},          // "vai colocar a IA como ponto crucial"
  {id: 'niveis', start: 47.95, end: DURATION_S, split: 1080},       // "…decisão de todos os seus níveis: empresa, liderança e gestão"
];

export const TRANSITION = 0.32; // s — tempo de animação da divisória entre cenas

const splitPx = (s: Scene) => (s.split === 'full' ? 0 : s.split);

/** Altura atual do painel superior (anima entre cenas) */
export const splitAt = (now: number) => {
  const i = Math.max(0, SCENES.findIndex((s) => now >= s.start && now < s.end));
  const cur = SCENES[i === -1 ? SCENES.length - 1 : i];
  const prev = SCENES[i - 1];
  const target = splitPx(cur);
  if (!prev) return target;
  const k = Math.min(1, (now - cur.start) / TRANSITION);
  const e = 1 - Math.pow(1 - k, 3);
  return splitPx(prev) + (target - splitPx(prev)) * e;
};

/** Efeitos sonoros pontuais (segundos na linha do tempo editada) */
export const SFX: {at: number; src: string; vol: number}[] = [
  {at: 0.0, src: 'pop_low', vol: 0.35},
  {at: 1.95, src: 'whoosh', vol: 0.22},
  {at: 3.4, src: 'tick', vol: 0.25},     // marca-texto no memorando
  {at: 7.0, src: 'whoosh', vol: 0.2},
  {at: 7.92, src: 'pop', vol: 0.28},     // "contratar"
  {at: 9.1, src: 'whoosh', vol: 0.2},
  {at: 9.6, src: 'pop_low', vol: 0.28},
  {at: 14.7, src: 'whoosh', vol: 0.2},
  {at: 15.76, src: 'pop', vol: 0.24},    // "automatizado"
  {at: 17.65, src: 'whoosh', vol: 0.18},
  {at: 20.4, src: 'tick', vol: 0.2},
  {at: 21.1, src: 'tick', vol: 0.2},
  {at: 21.8, src: 'tick', vol: 0.2},
  {at: 22.46, src: 'chime', vol: 0.18},  // "tecnologia"
  {at: 23.3, src: 'whoosh', vol: 0.18},
  {at: 24.32, src: 'pop', vol: 0.3},     // "orçamento" — nova linha
  {at: 25.35, src: 'whoosh', vol: 0.18},
  {at: 27.64, src: 'chime', vol: 0.16},  // "mentalidade"
  {at: 28.6, src: 'whoosh', vol: 0.18},
  {at: 31.7, src: 'pop', vol: 0.24},     // "tecnologia"
  {at: 33.25, src: 'whoosh_down', vol: 0.2},
  {at: 34.26, src: 'coins', vol: 0.32},  // "dinheiro"
  {at: 39.6, src: 'printer', vol: 0.35},
  {at: 40.32, src: 'impact', vol: 0.35}, // "a conta chega"
  {at: 42.6, src: 'riser', vol: 0.22},
  {at: 44.4, src: 'impact', vol: 0.28},  // "2027"
  {at: 45.68, src: 'pop', vol: 0.26},    // "Inteligência Artificial"
  {at: 47.34, src: 'tick', vol: 0.25},   // "crucial"
  {at: 47.9, src: 'whoosh', vol: 0.18},
  {at: 50.96, src: 'pop_low', vol: 0.26},// "empresa"
  {at: 51.64, src: 'pop_low', vol: 0.26},// "liderança"
  {at: 52.56, src: 'pop', vol: 0.28},    // "gestão"
  {at: 53.05, src: 'chime', vol: 0.2},   // assinatura
];
