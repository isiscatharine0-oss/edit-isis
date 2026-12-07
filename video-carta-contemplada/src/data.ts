import TS from '../data/timestamps.json';

export type Palavra = { w: string; s: number; e: number };
export type Trecho = { texto: string; s: number; e: number; palavras: Palavra[] };
export type Cena = { id: string; inicio: number; fim: number; trechos: Trecho[] };

export const NARRACAO = TS as unknown as { duracao: number; cenas: Cena[] };

/** Tempo final do vídeo: narração + respiro para leitura da tela final. */
export const FIM_NARRACAO = NARRACAO.duracao;
export const DURACAO = Math.ceil((FIM_NARRACAO + 2.7) * 30) / 30;

const limpa = (w: string) =>
  w
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]/g, '');

export const cena = (id: string): Cena => {
  const c = NARRACAO.cenas.find((x) => x.id === id);
  if (!c) throw new Error('cena ' + id);
  return c;
};

/** Início (s) da n-ésima ocorrência da palavra na cena. */
export const W = (id: string, palavra: string, n = 0): number => {
  const alvo = limpa(palavra);
  let k = 0;
  for (const tr of cena(id).trechos) {
    for (const p of tr.palavras) {
      if (limpa(p.w) === alvo) {
        if (k === n) return p.s;
        k++;
      }
    }
  }
  throw new Error(`palavra "${palavra}" (${n}) não encontrada em ${id}`);
};

/** Fim (s) da n-ésima ocorrência. */
export const WE = (id: string, palavra: string, n = 0): number => {
  const alvo = limpa(palavra);
  let k = 0;
  for (const tr of cena(id).trechos) {
    for (const p of tr.palavras) {
      if (limpa(p.w) === alvo) {
        if (k === n) return p.e;
        k++;
      }
    }
  }
  throw new Error(`palavra "${palavra}" não encontrada em ${id}`);
};

export const todasPalavras = (): Palavra[] => NARRACAO.cenas.flatMap((c) => c.trechos.flatMap((t) => t.palavras));
