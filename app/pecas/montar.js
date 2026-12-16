/* Montar o seu boneco: cabelo, pele, cor, detalhes e letra. */
import { html, useEffect, useRef, useState } from '../../externo/preact.js';
import { CABELOS, CORES_CABELO, EXTRAS, NOMES_CABELO, NOMES_EXTRA, PELES } from '../desenho/pessoa.js';
import { CORES } from '../desenho/cores.js';
import { LETRAS, Rosto } from './pecas.js';

export const PADRAO = { nome: '', cor: 'lago', letra: 'caveat', visual: { pele: 1, cabelo: 'curto', corCabelo: 1, extras: [] } };
const ABAS = [['cabelo', 'Cabelo'], ['pele', 'Pele'], ['cor', 'Cor'], ['detalhes', 'Detalhes'], ['letra', 'Letra']];

export function Montar({ v, aoMudar }) {
  const [aba, porAba] = useState('cabelo'), vis = { ...PADRAO.visual, ...v.visual }, mudaV = (d) => aoMudar({ ...v, visual: { ...vis, ...d } });
  const cor = (lista, atual, fazer, nomes) => html`<div class="amostras" role="radiogroup">${lista.map((c, i) => html`<button type="button" role="radio" aria-checked=${String(atual === i)} aria-label=${nomes ? nomes[i] : `Cor ${i + 1}`} style=${`--c:${c}`} onClick=${() => fazer(i)} />`)}</div>`;
  /* O que está escolhido aparece sempre à vista. */
  const caixa = useRef(null);
  useEffect(() => { const on = caixa.current.querySelector('.caras [aria-pressed=true]'); if (on) on.parentElement.scrollLeft = on.offsetLeft - on.parentElement.clientWidth / 2 + on.offsetWidth / 2; }, [aba]);
  const cara = (d) => ({ ...v, visual: { ...vis, ...d } });
  return html`<div class="montar"><div class="trilho fino" role="tablist">${ABAS.map(([id, n]) => html`<button type="button" role="tab" aria-selected=${String(aba === id)} onClick=${() => porAba(id)}>${n}</button>`)}</div>
    <div class="montar-corpo" role="tabpanel" ref=${caixa}>
      ${aba === 'cabelo' && html`<div class="caras">${CABELOS.map((c) => html`<button type="button" aria-pressed=${String(vis.cabelo === c)} aria-label=${NOMES_CABELO[c]} onClick=${() => mudaV({ cabelo: c })}><${Rosto} p=${cara({ cabelo: c })} t=${62} /></button>`)}</div>${cor(CORES_CABELO, vis.corCabelo, (i) => mudaV({ corCabelo: i }), ['Preto', 'Castanho-escuro', 'Castanho', 'Castanho-claro', 'Loiro', 'Ruivo', 'Rosa', 'Grisalho'])}`}
      ${aba === 'pele' && html`<div class="caras">${PELES.map((_, i) => html`<button type="button" aria-pressed=${String(vis.pele === i)} aria-label=${`Tom ${i + 1}`} onClick=${() => mudaV({ pele: i })}><${Rosto} p=${cara({ pele: i })} t=${62} /></button>`)}</div>`}
      ${aba === 'cor' && cor(CORES.map((c) => c.cor), CORES.findIndex((c) => c.id === v.cor), (i) => aoMudar({ ...v, cor: CORES[i].id }), CORES.map((c) => c.nome))}
      ${aba === 'detalhes' && html`<div class="caras nomeadas">${EXTRAS.map((e) => { const on = vis.extras.includes(e); return html`<button type="button" aria-pressed=${String(on)} onClick=${() => mudaV({ extras: on ? vis.extras.filter((x) => x !== e) : [...vis.extras, e] })}><${Rosto} p=${cara({ extras: [e] })} t=${62} /><span>${NOMES_EXTRA[e]}</span></button>`; })}</div>`}
      ${aba === 'letra' && html`<div class="letras">${LETRAS.map((l) => html`<button type="button" aria-pressed=${String(v.letra === l.id)} onClick=${() => aoMudar({ ...v, letra: l.id })}><span class="mao" style=${`--letra:'${l.fonte}';--letra-k:${l.k}`}>${v.nome || 'Oi, sou eu'}</span></button>`)}</div>`}
    </div></div>`;
}
