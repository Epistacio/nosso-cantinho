/* A constelação dos dois: um barco de estrelas em meia-lua, que leva o sol ou a lua.
   Cada plano cumprido acende uma estrela, na ordem do contorno; depois de 12, elas ficam soltas em volta
   (em tela baixa as soltas somem, para o céu não disputar espaço com os balões). */
import { html } from '../../externo/preact.js';
import { CONSTELACAO, ORDEM, SOLTAS } from '../dominio/ceu.js';
import { luaEm, sombraDaLua } from '../dominio/lua.js';

const BRILHO = 'M0-4.800C.7-1.200 1.200-.7 4.800 0 1.200.7.7 1.200 0 4.800-.7 1.200-1.200.7-4.800 0-1.200-.7-.7-1.200 0-4.800Z';
const CASCO = `M${CONSTELACAO.map(([x, y]) => `${x} ${y}`).join('L')}Z`;
/* Na ordem em que acendem. Um traço aparece quando as duas pontas do contorno estão acesas. */
const TODAS = [...ORDEM.map((i) => CONSTELACAO[i]), ...SOLTAS];
const LADOS = CONSTELACAO.map((_, i) => [i, (i + 1) % CONSTELACAO.length]);

/** n: estrelas acesas. nova: a que acabou de acender (brilha uma vez). vela: desenha a lua de hoje no meio. */
export function Constelacao({ n = 0, nova = -1, aoTocar, vela = false, classe = '' }) {
  const acesas = Math.min(n, TODAS.length), quando = new Map(ORDEM.slice(0, acesas).map((i, k) => [i, k]));
  /* Cada traço nasce junto com a mais nova das duas pontas. */
  const tracos = LADOS.filter(([i, j]) => quando.has(i) && quando.has(j)).map(([i, j]) => [CONSTELACAO[i], CONSTELACAO[j], Math.max(quando.get(i), quando.get(j))]);
  const l = vela ? luaEm() : null;
  return html`<svg class=${`constelacao ${classe}`} viewBox="0 0 240 150" aria-hidden="true">
    ${l && html`<g class="vela" transform="translate(120 50) scale(50)"><circle r="1" /><path d=${sombraDaLua(l.fracao)} transform=${`rotate(${(-l.inclinacao).toFixed(1)}) scale(1.02)`} /></g>`}
    ${CONSTELACAO.filter((_, i) => !quando.has(i)).map(([x, y]) => html`<circle class="vaga" cx=${x} cy=${y} r="1.600" />`)}
    <g class="tracos">${tracos.map(([[x1, y1], [x2, y2], i]) => html`<line class=${i === nova ? 'nova' : ''} x1=${x1} y1=${y1} x2=${x2} y2=${y2} />`)}</g>
    ${TODAS.slice(0, acesas).map(([x, y], i) => html`<g class=${i < ORDEM.length ? undefined : 'solta'} transform=${`translate(${x} ${y})`}><g class=${`estrela ${i === nova ? 'nova' : ''}`} style=${`--i:${i}`}><circle class="halo" r="5.500" /><path d=${BRILHO} /></g></g>`)}
    ${aoTocar && html`<path class="toque" d=${CASCO} role="button" tabindex="0" aria-label=${n ? `Constelação: ${n} ${n === 1 ? 'plano cumprido' : 'planos cumpridos'}` : 'Constelação: ainda sem estrelas acesas'} onClick=${aoTocar} onKeyDown=${(e) => e.key === 'Enter' && aoTocar()} />`}
  </svg>`;
}
