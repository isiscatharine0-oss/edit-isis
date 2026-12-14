import TS from '../data/timestamps.json';
import ROT from '../data/roteiro.json';
import ENERGIA from '../data/energia.json';

export type Palavra = { w: string; s: number; e: number };
export type Trecho = { tag: string; texto: string; s: number; e: number; palavras: Palavra[] };
export type Cena = { id: string; inicio: number; fim: number; trechos: Trecho[] };

export type Colab = {
  id: string;
  tipo: string;
  setor: string;
  nome: string;
  funcao: string;
  dias: number[];
  diasTexto: string;
  entrada: string;
  intervalo: string[];
  saida: string;
  sabado: string[] | null;
  folgas: string;
};

export const NARRACAO = TS as unknown as { duracao: number; cenas: Cena[] };
export const ROTEIRO = ROT as unknown as { cenas: (Colab & { trechos: { tag: string; texto: string }[] })[] };
export const COLABS: Colab[] = ROTEIRO.cenas.filter((c) => c.tipo === 'colaborador');

export const FIM_NARRACAO = NARRACAO.duracao;
export const DURACAO = Math.ceil((FIM_NARRACAO + 3.2) * 30) / 30;

export const cena = (id: string): Cena => {
  const c = NARRACAO.cenas.find((x) => x.id === id);
  if (!c) throw new Error('cena ' + id);
  return c;
};

/** Trecho por tag (início/fim em segundos). */
export const tr = (id: string, tag: string): Trecho => {
  const t = cena(id).trechos.find((x) => x.tag === tag);
  if (!t) throw new Error(`trecho ${tag} em ${id}`);
  return t;
};
export const temTr = (id: string, tag: string) => !!cena(id).trechos.find((x) => x.tag === tag);

const limpa = (w: string) =>
  w
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]/g, '');

/** Início (s) da n-ésima ocorrência da palavra na cena (opcionalmente dentro de um trecho). */
export const W = (id: string, palavra: string, n = 0, tag?: string): number => {
  const alvo = limpa(palavra);
  let k = 0;
  for (const t of cena(id).trechos) {
    if (tag && t.tag !== tag) continue;
    for (const p of t.palavras) {
      if (limpa(p.w) === alvo) {
        if (k === n) return p.s;
        k++;
      }
    }
  }
  throw new Error(`palavra "${palavra}" não encontrada em ${id}`);
};

/** Energia da voz (0..1) no tempo t — usada para o movimento de fala do Capi. */
export const energia = (t: number): number => {
  const i = t * 30;
  const a = Math.floor(i);
  const f = i - a;
  const e = ENERGIA as number[];
  const v0 = e[a] ?? 0;
  const v1 = e[a + 1] ?? 0;
  return v0 + (v1 - v0) * f;
};
