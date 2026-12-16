/* O que o céu guarda dos dois: quem está aqui agora, as estrelas cadentes e a constelação dos planos cumpridos. */
import { iso } from '../nucleo/datas.js';

/* Presença: um sinal por minuto enquanto o app está na tela, e um aviso quando a pessoa sai. */
export const RITMO = 55000;
const FOLGA = 20000;
export const presente = (reg, agora) => !!reg && !reg.fora && agora - (reg.em || 0) < RITMO + FOLGA;
/** Quanto falta para a presença vencer, se nenhum sinal novo chegar. */
export const vence = (reg, agora) => (reg?.em || 0) + RITMO + FOLGA - agora;

/** Estrelas cadentes que o outro mandou depois da última que este aparelho mostrou. */
export function paraMim(estrelas, outro, vista) {
  const novas = estrelas.filter((e) => e.de === outro && e.em > vista);
  return { quantas: novas.length, ultima: novas.reduce((m, e) => Math.max(m, e.em), vista) };
}

/* A constelação é um barco em meia-lua que leva o sol ou a lua, como a lua-barco dos trópicos.
   Caixa de 240 por 150, com o sol/lua no centro (120, 50) e raio 50. O contorno: ponta, fundo de fora, ponta, fundo de dentro. */
export const CONSTELACAO = [[52.4, 31.9], [44.5, 73.1], [72.5, 113.1], [120, 129], [167.5, 113.1], [195.5, 73.1], [187.6, 31.9], [179.2, 71.5], [156.1, 101.6], [120, 113], [83.9, 101.6], [60.8, 71.5]];
/* A ordem em que acendem: do fundo, logo abaixo da vela, para as pontas. */
export const ORDEM = [3, 9, 4, 2, 8, 10, 5, 1, 7, 11, 6, 0];
/* Depois do barco completo, as estrelas seguintes ficam soltas em volta. */
export const SOLTAS = [[39.5, 96.5], [200.5, 96.5], [27.4, 58.1], [212.6, 58.1], [88.2, 137.4], [151.8, 137.4], [54.2, 115.8], [185.8, 115.8]];

/** As estrelas que acenderam desde a última olhada neste aparelho. guardado: a lista de ids que ficou salva
    (null na primeira vez, quando nada conta como novo; um número no formato antigo, que guardava só a contagem). */
export function novasNoCeu(estrelas, guardado) {
  if (typeof guardado === 'number') return estrelas.slice(guardado);
  if (!Array.isArray(guardado)) return [];
  const vistas = new Set(guardado);
  return estrelas.filter((e) => !vistas.has(e.id));
}

/** Cada plano cumprido é uma estrela, na ordem em que aconteceu. */
export function acesas(planos, memorias) {
  const quando = new Map(memorias.map((m) => [m.id, m.data]));
  return planos.filter((p) => p.feito)
    .map((p) => ({ id: p.id, titulo: p.titulo, data: quando.get(p.feito) || p.quando?.slice(0, 10) || iso(new Date(p.em || 0)), em: p.em || 0 }))
    .sort((x, y) => x.data.localeCompare(y.data) || x.em - y.em);
}
