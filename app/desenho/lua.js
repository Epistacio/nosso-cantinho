/* A Lua de hoje no disco do contador: crateras e a sombra da fase, inclinada como no céu de agora.
   Fica escondida de dia; o CSS só mostra à noite. */
import { html, useLayoutEffect, useRef } from '../../externo/preact.js';
import { luaEm, sombraDaLua } from '../dominio/lua.js';

export function Lua({ quando }) {
  const l = luaEm(quando || new Date()), ref = useRef(null);
  /* O disco em volta usa a parte acesa para dosar o brilho. */
  useLayoutEffect(() => { ref.current?.parentElement?.style.setProperty('--luz', l.fracao.toFixed(2)); });
  return html`<svg ref=${ref} class="lua" viewBox="-1 -1 2 2" aria-hidden="true">
    <g class="crateras"><circle cx=".44" cy="-.66" r=".16" /><circle cx="-.58" cy=".56" r=".14" /><circle cx=".76" cy=".32" r=".1" /></g>
    <path class="sombra" d=${sombraDaLua(l.fracao)} transform=${`rotate(${(-l.inclinacao).toFixed(1)}) scale(1.02)`} />
  </svg>`;
}
