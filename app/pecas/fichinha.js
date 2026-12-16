/* A fichinha de uma ideia: um papel colorido com a figurinha, o título na letra de quem teve a ideia e, no canhoto, quem quer. */
import { html } from '../../externo/preact.js';
import { S, nome, pessoa } from '../nucleo/estado.js';
import { dataCurta, entre } from '../nucleo/datas.js';
import { figDe, papelDe } from '../dominio/figurinhas.js';
import { querem } from '../dominio/planos.js';
import { CoracaoDosDois } from '../desenho/objetos.js';
import { corP, letraDe } from './pecas.js';

export const Fig = ({ children, classe = '' }) => html`<span class=${`fig ${classe}`} aria-hidden="true">${children}</span>`;
export const corDoPapel = ({ cor, dobra }) => `--p:${cor};--pd:${dobra}`;
/** A folha inteira vira o papel da ideia. */
export const folhaDoPapel = ({ cor }) => `--papel:${cor};--papel-2:color-mix(in srgb,${cor} 42%,#fff);--linha:color-mix(in srgb,${cor} 76%,#3b1628);--tinta-2:#5c3449`;

export const Coracao = ({ p }) => html`<${CoracaoDosDois} a=${p.quer?.a} b=${p.quer?.b} corA=${corP('a').id} corB=${corP('b').id} />`;
export const quemQuer = (p) => (querem(p) === 2 ? 'Os dois querem' : p.quer?.[S.eu] ? 'Você quer' : p.quer?.[S.outro] ? `${nome(S.outro)} quer` : 'Quem quer?');
const Quando = ({ q }) => { const n = entre(S.dia, q); return html`<small class=${n <= 0 ? 'ja' : ''}>${n < 0 ? 'Vocês foram?' : dataCurta(q, S.dia)}</small>`; };

/** Sem aoAbrir e aoQuerer é só a figura, como a que sai do sorteio. */
export const Fichinha = ({ p, nova, aoAbrir, aoQuerer }) => {
  const frente = html`<${Fig}>${figDe(p)}</${Fig}><strong class="mao" style=${letraDe(pessoa(p.por))}>${p.titulo}</strong>${p.quando && html`<${Quando} q=${p.quando} />`}`;
  const canhoto = html`<${Coracao} p=${p} /><span>${quemQuer(p)}</span>`;
  return html`<article id=${aoAbrir && `ideia-${p.id}`} class=${`fichinha ${nova ? 'nova' : ''}`} style=${corDoPapel(papelDe(p))}>
    ${aoAbrir ? html`<button class="abre" onClick=${aoAbrir}>${frente}</button>` : html`<div class="abre">${frente}</div>`}
    ${aoQuerer ? html`<button class="quero" aria-pressed=${String(!!p.quer?.[S.eu])} aria-label=${`Quero: ${p.titulo}. ${quemQuer(p)}`} onClick=${aoQuerer}>${canhoto}</button>` : html`<div class="quero">${canhoto}</div>`}</article>`;
};
