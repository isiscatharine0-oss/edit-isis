import {staticFile} from 'remotion';

/*
 * Todos os caminhos de arquivos do projeto.
 * Campanhas: materiais REAIS enviados pela Mercado (preparados por scripts/prepare-media.sh).
 * A separação "antiga / recente" foi feita pela linguagem visual de cada peça
 * (ver README). Se a agência indicar outra ordem, troque aqui.
 */
export type Clip = {src: string; in: number; aspect: number; label: string};

const v = (file: string) => staticFile(`media/${file}`);

export const CAMPAIGNS = {
  feiraCinematografica: {file: v('antiga-feira-cinematografica.mp4'), aspect: 1206 / 546, era: 'antiga'},
  skolMicareta: {file: v('antiga-skol-micareta.mp4'), aspect: 720 / 338, era: 'antiga'},
  feiraCidadeTrabalho: {file: v('recente-feira-cidade-trabalho.mp4'), aspect: 1206 / 648, era: 'recente'},
  feiraSegueEmFrente: {file: v('recente-feira-segue-em-frente.mp4'), aspect: 1206 / 670, era: 'recente'},
} as const;

type Key = keyof typeof CAMPAIGNS;
const clip = (k: Key, inSec: number, label: string): Clip => ({src: CAMPAIGNS[k].file, in: inSec, aspect: CAMPAIGNS[k].aspect, label});

// Trechos escolhidos (segundo de entrada em cada vídeo) — os melhores momentos de cada peça.
export const CLIPS = {
  // ACERVO (cena 03)
  cidadeAerea: clip('feiraCinematografica', 19.6, 'praça e balanços'),
  retratoPortao: clip('feiraCinematografica', 26.3, 'retrato no portão'),
  tvSkol: clip('skolMicareta', 9.7, 'palco Skol com pirotecnia'),
  estudantesRua: clip('feiraCinematografica', 7.3, 'estudantes na rua'),
  estradaAerea: clip('feiraCinematografica', 37.6, 'aérea das ruas'),
  samba: clip('feiraCinematografica', 43.6, 'samba de roda'),
  sorrisoChapeu: clip('feiraCinematografica', 46.6, 'sorriso'),
  // RECENTES (cena 04)
  selfieRua: clip('feiraCidadeTrabalho', 0.3, 'selfie na rua'),
  futebol: clip('feiraSegueEmFrente', 17.4, 'futebol'),
  bale: clip('feiraSegueEmFrente', 41.4, 'balé'),
  luzesAvenida: clip('feiraSegueEmFrente', 3.3, 'avenida à noite'),
  tunel: clip('feiraSegueEmFrente', 15.2, 'túnel'),
  danca: clip('feiraCidadeTrabalho', 7.6, 'dança na rua'),
  noiteAerea: clip('feiraSegueEmFrente', 33.6, 'cidade à noite'),
  paiFilha: clip('feiraSegueEmFrente', 51.2, 'pai e filha'),
  turma: clip('feiraCidadeTrabalho', 19.4, 'turma'),
  parque: clip('feiraCidadeTrabalho', 15.4, 'retrato no parque'),
} satisfies Record<string, Clip>;

// Gravação real da pessoa criando (cena 06)
export const HUMAN = {
  src: staticFile('media/pessoa-criando.mp4'),
  // corta os 3 primeiros segundos: entra ainda no close da tela (esfera visível até ~3,7 s),
  // logo antes do recuo da câmera que revela a pessoa
  in: 3.0,
  duration: 5.2,
  // som ambiente (teclado) usado de forma pontual sob a narração
  ambienceVolume: 0.22,
};

export const AUDIO = {
  music: staticFile('audio/trilha.wav'),
  sfx: (name: string) => staticFile(`audio/sfx/${name}.wav`),
};

/*
 * LOGOMARCA OFICIAL — não enviada até o momento.
 * Coloque o arquivo original (PNG transparente ou SVG) em public/brand/ e informe o nome abaixo,
 * ex.: 'brand/mercado-comunicacao.png'. Com null, o encerramento termina na assinatura tipográfica,
 * sem placeholder visível. A marca nunca é recriada com fonte.
 */
export const LOGO: {file: string | null; widthPx: number} = {file: null, widthPx: 420};
