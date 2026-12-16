/* Moldura das abas: um pedaço de céu no topo, o nome do lugar e o conteúdo. */
import { html } from '../../externo/preact.js';
import { Onda } from '../desenho/cena.js';

/** noTitulo: o que entra no lugar do nome, como o campo de busca. */
export const Lugar = ({ nome, classe = '', acao, pe, topo, noTitulo, children }) => html`<section class=${`lugar ${classe}`} aria-label=${nome}>
  <div class="rolagem"><header class="topo-lugar"><div class="topo-linha"><h1 class=${noTitulo ? 'so-leitor' : ''}>${nome}</h1>${noTitulo}${acao}</div>${topo}</header><div class="margem" aria-hidden="true"><${Onda} classe="m1" passo=${50} alto=${11} /><${Onda} classe="m2" passo=${58} alto=${13} /></div><div class="conteudo">${children}</div></div>
  ${pe && html`<div class="pe-lugar">${pe}</div>`}</section>`;
