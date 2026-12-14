import ROT from '../data/roteiro.json';
import ATU from '../data/atuacao.json';
import f01 from '../data/fala-c01.json';
import f02 from '../data/fala-c02.json';
import f03 from '../data/fala-c03.json';
import f04 from '../data/fala-c04.json';
import f05 from '../data/fala-c05.json';
import f06 from '../data/fala-c06.json';
import f07 from '../data/fala-c07.json';
import f08 from '../data/fala-c08.json';
import f09 from '../data/fala-c09.json';
import f10 from '../data/fala-c10.json';
import f11 from '../data/fala-c11.json';
import f12 from '../data/fala-c12.json';
import f13 from '../data/fala-c13.json';
import f14 from '../data/fala-c14.json';
import f15 from '../data/fala-c15.json';
import f16 from '../data/fala-c16.json';
import f17 from '../data/fala-c17.json';
import f18 from '../data/fala-c18.json';
import f19 from '../data/fala-c19.json';

export const FPS = 30;
export type Palavra = { w: string; s: number; e: number };
export type Fala = { id: string; duracao: number; palavras: Palavra[] };
export type Painel = { setor: string; nome: string; dias: string; p1: string; p2: string; sab: string | null; folgas: string };
export type Plano = { img: string; t0: number; t1: number };
export type CenaDef = { id: string; img: string; fala: string; painel?: Painel };

const FALAS: Record<string, Fala> = { c01: f01, c02: f02, c03: f03, c04: f04, c05: f05, c06: f06, c07: f07, c08: f08, c09: f09, c10: f10, c11: f11, c12: f12, c13: f13, c14: f14, c15: f15, c16: f16, c17: f17, c18: f18, c19: f19 } as unknown as Record<string, Fala>;
const PLANOS = ATU as unknown as Record<string, { planos: Record<string, Plano> }>;
export const CENAS = (ROT as unknown as { cenas: CenaDef[] }).cenas;

export type Linha = {
  id: string;
  def: CenaDef;
  fala: Fala;
  /** início da cena no vídeo (s) */
  S: number;
  /** atraso da fala dentro da cena (s): fala começa em S + OFF */
  OFF: number;
  dur: number;
  planos: { nome: string; ini: number; fim: number; src: string }[];
  /** tempo global de uma palavra da fala (n-ésima ocorrência, opcionalmente após um tempo) */
  W: (palavra: string, n?: number, depois?: number) => number;
};

const limpa = (w: string) => w.toLowerCase().replace(/[^a-záéíóúâêôãõçà0-9-]/g, '');

let S = 0;
export const LINHA: Linha[] = CENAS.map((def) => {
  const fala = FALAS[def.id];
  const pls = PLANOS[def.id].planos;
  const t0 = Math.min(...Object.values(pls).map((p) => p.t0));
  const t1 = Math.max(...Object.values(pls).map((p) => p.t1));
  const OFF = -t0;
  const ini = S;
  const l: Linha = {
    id: def.id,
    def,
    fala,
    S: ini,
    OFF,
    dur: t1 - t0,
    planos: Object.entries(pls).map(([nome, p]) => ({ nome, ini: ini + OFF + p.t0, fim: ini + OFF + p.t1, src: `planos/${def.id}-${nome}.mp4` })),
    W: (palavra, n = 0, depois = -1) => {
      const ws = fala.palavras.filter((p) => limpa(p.w) === limpa(palavra) && p.s >= depois);
      const p = ws[Math.min(n, ws.length - 1)];
      if (!p) throw new Error(`${def.id}: palavra "${palavra}" não encontrada`);
      return ini + OFF + p.s;
    },
  };
  S += l.dur;
  return l;
});

export const DURACAO = Math.ceil(S * FPS) / FPS;
export const cena = (id: string) => LINHA.find((l) => l.id === id)!;
/** início da palavra que começa com o prefixo (para nomes) */
export const Wpref = (l: Linha, pref: string) => {
  const p = l.fala.palavras.find((x) => limpa(x.w).startsWith(limpa(pref)));
  return l.S + l.OFF + (p ? p.s : 0);
};
/** fim da fala (global) */
export const fimFala = (l: Linha) => l.S + l.OFF + l.fala.palavras[l.fala.palavras.length - 1].e;
