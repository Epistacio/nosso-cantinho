/* Os objetos de papel: o desenho de cada tipo de momento, o pote de ideias, as garrafas das cartas, a ilha do prêmio. */
import { html } from '../../externo/preact.js';
import { corDe } from './cores.js';

const COISAS = {cinema: `<path d="M16 32h48l-7 44H23z" fill="#fff8ec"/><path d="M16 32h9.6l4.2 44H23zM35.2 32h9.6l-1.4 44h-6.8zM54.4 32H64l-7 44h-6.8z" fill="#e8415a"/><path d="M49 32h15l-7 44H47z" fill="#5a0f2a" opacity=".16"/><g fill="#ffe7ad"><circle cx="24" cy="27" r="8.5"/><circle cx="35" cy="20" r="9.5"/><circle cx="48" cy="20" r="9"/><circle cx="57" cy="28" r="8"/><circle cx="31" cy="30" r="7"/><circle cx="42" cy="29" r="8"/><circle cx="51" cy="31" r="6.5"/></g><g fill="#f2c066"><circle cx="38" cy="23" r="3"/><circle cx="27" cy="30" r="2.6"/><circle cx="52" cy="23" r="3"/><circle cx="45" cy="31" r="2.8"/><circle cx="59" cy="31" r="2.4"/></g>`,

    comer: `<path d="M12 55c0-11 8-17 19-17h19c11 0 19 6 19 17 0 10-6 16-16 16H28c-10 0-16-6-16-16z" fill="#fffdf8"/><path d="M12.4 59c5 5 13 6 22 6h13c9 0 17-1 21.400-6C67.500 67 62 71 53 71H28c-9 0-14.500-4-15.600-12z" fill="#e6d8cc"/><path d="M4 47C6 28 22 22 38 21c19-1 33 5 37 15 3 8 0 18-8 14-8-5-17-6-28-5-12 0-19 3-25 7-7 4-11 1-10-5z" fill="#ff8550"/><path d="M39 45c11-1 20 0 28 5 8 4 11-6 8-14 2 9-3 11-9 8-9-4-18-5-29-4-11 1-18 3-24 7-4 3-7 3-9 1 0 5 4 7 10 4 6-4 13-7 25-7z" fill="#db5f2f"/><g fill="none" stroke="#ffc9ab" stroke-width="3.200" stroke-linecap="round"><path d="M20 30c4 3 6 8 5 14"/><path d="M32 24.500c4 4 6 9 5.500 16"/><path d="M46 23.500c4 4 6 9 5.500 16"/><path d="M59 26c4 4 6 9 5.500 15"/></g>`,

    sair: `<path d="M46 26 56 2l9-3" fill="none" stroke="#ec4f88" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M40 20c17 0 28 11 28 27S56 75 40 75 12 63 12 47s11-27 28-27z" fill="#6bbf59"/><path d="M52 23c10 4 16 13 16 24 0 16-12 28-28 28-7 0-13-2-18-6 22 2 40-16 30-46z" fill="#46963f"/><path d="M22 26c4-7 32-7 36 0-2 8-34 8-36 0z" fill="#fffdf2"/><ellipse cx="40" cy="26" rx="13" ry="4.200" fill="#bfe6e2"/><path d="M19 40c-2 6-2 12 1 18" fill="none" stroke="#a6dd97" stroke-width="3.500" stroke-linecap="round"/><path d="M45 26l3-7" stroke="#ec4f88" stroke-width="4.500"/>`,

    casa: `<g fill="none" stroke="#fff8ec" stroke-width="4" stroke-linecap="round" opacity=".9"><path d="M28 18c-4-5 4-8 0-14"/><path d="M42 18c-4-5 4-8 0-14"/></g><path d="M54 37h5a10 10 0 0 1 0 21h-6" fill="none" stroke="#0b7378" stroke-width="6.500"/><path d="M12 27h46v34c0 9-6 14-14 14H26c-8 0-14-5-14-14z" fill="#17a2a6"/><path d="M44 27h14v34c0 9-6 14-14 14h-8c6-8 8-24 8-48z" fill="#0b7378"/><ellipse cx="35" cy="27.500" rx="23" ry="6.500" fill="#f2ebe4"/><ellipse cx="35" cy="28" rx="19" ry="4.600" fill="#7a4029"/><rect x="24" y="24" width="9" height="6" rx="2.500" fill="#fffaf2"/><rect x="36" y="25" width="9" height="6" rx="2.500" fill="#ffe3e6"/><path d="M15 51c5-5 9-5 14 0s9 5 14 0 9-5 14 0" fill="none" stroke="#c5ecec" stroke-width="3.500"/>`,

    viajar: `<path d="M28 25v-7c0-4 2-6 6-6h13c4 0 6 2 6 6v7" fill="none" stroke="#7d4310" stroke-width="5"/><rect x="9" y="24" width="63" height="48" rx="8" fill="#f9a826"/><path d="M54 24h10a8 8 0 0 1 8 8v32a8 8 0 0 1-8 8H44c8-12 11-28 10-48z" fill="#d97f0c"/><path d="M20 24h7v48h-7zM55 24h7v48h-7z" fill="#a85c0c"/><circle cx="41" cy="49" r="10.500" fill="#fff6e8"/><path d="M33 50c3-3 5-3 8 0s5 3 8 0" fill="none" stroke="#14999e" stroke-width="3"/><circle cx="41" cy="44" r="2.600" fill="#ec4f88"/>`,

    momento: `<g transform="rotate(-7 40 44)"><rect x="13" y="11" width="54" height="63" rx="3" fill="#fffdf8"/><path d="M61 11h3a3 3 0 0 1 3 3v57a3 3 0 0 1-3 3H16z" fill="#f1e2d6"/><rect x="19" y="17" width="42" height="40" fill="#ffb07a"/><circle cx="40" cy="38" r="11" fill="#ffecb8"/><path d="M19 41c7-3 14-3 21 0s14 3 21 0v16H19z" fill="#c94a68"/><path d="M19 48c7-3 14-3 21 0s14 3 21 0v9H19z" fill="#97305a"/><path d="M30 43l5-8 5 8zM28 43h14l-3 5h-8zM45 43l4-7 4 7zM43 43h12l-3 4.500h-6z" fill="#fffdf8"/></g>`,
};
const crua = (s) => ({ dangerouslySetInnerHTML: { __html: s } });
export const Coisa = ({ tipo, classe = '' }) => html`<svg class=${`coisa ${classe}`} viewBox="0 0 84 80" aria-hidden="true"><g transform="translate(2 2)" ...${crua(COISAS[tipo] || COISAS.momento)} /></svg>`;

/* Onde cabe cada fichinha, do fundo do pote para cima: x, y e inclinação. */
const NO_POTE = [[48, 181, -9], [86, 184, 5], [123, 182, -4], [156, 179, 11], [66, 157, 13], [105, 160, -10], [143, 156, 8], [42, 146, -22], [86, 135, -6], [124, 136, 15], [160, 141, -14], [57, 121, 10], [105, 112, -8], [143, 116, 7], [78, 101, 18], [126, 94, -15]];
/** Pote de vidro com as ideias dentro. ideias: [{ cor, dobra, fig }], das quais aparecem até dezesseis. */
export const Pote = ({ ideias }) => html`<svg class="pote" viewBox="0 0 200 214" aria-hidden="true">
  <path d="M50 28h100v10c0 11 32 14 32 44v92c0 19-10 30-30 30H48c-20 0-30-11-30-30V82c0-30 32-33 32-44z" fill="#dff8f3" opacity=".5" />
  <defs><clipPath id="vidro"><path d="M50 28h100v10c0 11 32 14 32 44v92c0 19-10 30-30 30H48c-20 0-30-11-30-30V82c0-30 32-33 32-44z" /></clipPath></defs>
  <g clip-path="url(#vidro)">${ideias.slice(0, NO_POTE.length).map((d, i) => { const [x, y, r] = NO_POTE[i]; return html`<g transform=${`translate(${x} ${y}) rotate(${r})`}><g class="dentro" style=${`--i:${i % 5}`}><rect x="-19" y="-14" width="38" height="33" rx="7" fill=${d.dobra} /><rect x="-19" y="-17" width="38" height="33" rx="7" fill=${d.cor} /><text y="7" text-anchor="middle">${d.fig}</text></g></g>`; })}</g>
  <path d="M150 28v10c0 11 32 14 32 44v92c0 19-10 30-30 30h-18c18-5 24-15 24-32V86c0-28-26-32-26-46V28z" fill="#e9fffb" opacity=".34" />
  <path d="M32 96c0-17 6-24 15-31M31 112v9" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" />
  <rect x="40" y="14" width="120" height="18" rx="9" fill="#c8f0e9" /><rect x="40" y="24" width="120" height="8" rx="4" fill="#8fd3c9" /><rect x="50" y="17.500" width="60" height="4.500" rx="2.250" fill="#fff" />
  <path d="M50 35h100l2 11H48z" fill="#e8415a" /><path d="M100 41c-10-15-32-14-30 0s22 13 30 2c8 11 28 12 30-2s-20-15-30 0z" fill="#ff6b7f" /><path d="M95 45 82 70l11-3 6-16 1-5 1 5 6 16 11 3-13-25z" fill="#e8415a" /><circle cx="100" cy="42" r="6" fill="#c22b45" /></svg>`;

/** Coração dividido: cada metade acende quando a pessoa quer. */
export const CoracaoDosDois = ({ a, b, corA, corB }) => html`<svg class="coracao-dois" viewBox="0 0 40 36" aria-hidden="true"><path d="M20 34C8 26 2 19 2 11.500 2 6 6 2 11 2c4 0 7 2 9 5.500z" fill=${a ? corDe(corA).cor : '#fff8f0'} stroke=${a ? corDe(corA).cor : '#b98f9f'} stroke-width="2.400" stroke-linejoin="round" /><path d="M20 34c12-8 18-15 18-22.500C38 6 34 2 29 2c-4 0-7 2-9 5.500z" fill=${b ? corDe(corB).cor : '#fff8f0'} stroke=${b ? corDe(corB).cor : '#b98f9f'} stroke-width="2.400" stroke-linejoin="round" /></svg>`;

/** Garrafa com uma carta dentro. estado: fechada | trancada | aberta */
export const Garrafa = ({ cor, estado }) => { const c = corDe(cor); return html`<svg class=${`garrafa ${estado}`} viewBox="0 0 120 170" aria-hidden="true">
  <ellipse cx="60" cy="160" rx="46" ry="9" fill="#2b0a1c" opacity=".18" />
  ${estado === 'aberta' ? html`<g transform="rotate(12 60 40)"><path d="M44-6h32v70H44z" fill="#fff8ec" /><path d="M50 4h20M50 12h14M50 20h20M50 28h16" stroke="#d9bfae" stroke-width="3" stroke-linecap="round" /></g>` : html`<path d="M49 6h22l-2 20H51z" fill="#b0723c" /><path d="M62 6h9l-2 20h-6z" fill="#8a5528" />`}
  <path d="M48 22h24v24c0 10 24 16 24 40v52c0 14-8 22-22 22H46c-14 0-22-8-22-22V86c0-24 24-30 24-40z" fill="#bfeee6" opacity=".9" />
  ${estado !== 'aberta' && html`<g transform="rotate(-9 60 108)"><rect x="42" y="70" width="36" height="76" rx="8" fill="#fff8ec" /><path d="M66 70h4a8 8 0 0 1 8 8v60a8 8 0 0 1-8 8h-4z" fill="#ead7c4" /><rect x="40" y="100" width="40" height="13" rx="3" fill=${c.cor} /><path d="M60 100c-9-9-19-5-17 2s10 5 17 0c7 5 15 5 17 0s-8-11-17-2z" fill=${c.escura} /></g>`}
  <path d="M72 22v24c0 10 24 16 24 40v52c0 14-8 22-22 22h-8c14-4 16-12 16-24V88c0-22-20-28-20-42V22z" fill="#4fb5ad" opacity=".34" />
  <path d="M34 92c2-10 6-14 11-19" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".9" /><rect x="45" y="19" width="30" height="9" rx="4.500" fill="#8fd9ce" />
  ${estado === 'trancada' && html`<g transform="translate(78 112)"><circle cx="16" cy="16" r="20" fill="#fffaf5" /><path d="M9 14v-3a7 7 0 0 1 14 0v3h2v13H7V14zm4 0h6v-3a3 3 0 0 0-6 0z" fill=${c.escura} /></g>`}</svg>`; };

/** Ilha da chegada, com o presente. */
export const Ilha = ({ chegou }) => html`<svg class=${`ilha ${chegou ? 'chegou' : ''}`} viewBox="0 0 170 150" aria-hidden="true"><path d="M84 128c2-34-6-58-2-86" fill="none" stroke="#8a5a34" stroke-width="8" stroke-linecap="round" /><path d="M82 42C64 18 44 18 30 30c18-3 34 2 52 12zM82 42C74 14 56 4 42 8c18 8 30 20 40 34zM82 42C84 14 96 2 112 2c-10 12-20 24-30 40zM82 42c14-24 34-30 48-20-18 2-32 8-48 20zM82 42c18-12 38-10 48 4-18-6-32-8-48-4zM82 42C62 40 48 50 42 68c14-12 26-20 40-26z" fill="#2f8f5b" />
  <path d="M0 150c10-30 40-40 84-40s76 10 86 40z" fill="#f7d08f" /><path d="M0 150c10-30 40-40 84-40 20 0 38 2 52 8-40-2-84 4-104 32z" fill="#ffe1aa" />
  <g transform="translate(116 128)"><g class="presente"><g transform="translate(-20 -44)"><path d="M0 14h40v30H0z" fill="#e8415a" /><path d="M-3 6h46v12H-3z" fill="#ff6b7f" /><path d="M16 6h8v38h-8z" fill="#ffe1aa" /><path d="M20 6C12-8-2-6 2 2c2 4 10 4 18 4zM20 6c8-14 22-12 18-4-2 4-10 4-18 4z" fill="#ffd24a" /></g></g></g></svg>`;
export const Pregador = () => html`<svg class="pregador" viewBox="0 0 14 34" aria-hidden="true"><path d="M2 0h10l-1 34H3z" fill="#e0a561" /><path d="M8 0h4l-1 34H8z" fill="#b87b3a" /><path d="M1 13h12" stroke="#7a5566" stroke-width="2.400" /></svg>`;

/* Ícones das abas, em papel recortado. */
export const ABA = {
  hoje: html`<path d="M6 19a10 10 0 0 1 20 0z" /><path d="M16 3v3M5.500 8l2 2M26.500 8l-2 2" class="risco" /><path d="M3 24q3.300-3 6.500 0t6.500 0 6.500 0 6.500 0" class="risco" />`,
  planos: html`<path d="M4 7.500 11.500 5v20L4 27.500zM12.500 5l7 2.500v20l-7-2.500zM20.500 7.500 28 5v20l-7.500 2.500z" /><path d="M7 20l3-3M7 17l3 3" class="furo" />`,
  cuidar: html`<path d="M16 9.500c3-2.500 11-2 11 6.500 0 7-5 12-8 12-1.300 0-2-.6-3-.6s-1.700.6-3 .6c-3 0-8-5-8-12 0-8.500 8-9 11-6.500z" /><path d="M16 9c0-3 1.500-5.500 5-6 .3 3.500-1.800 5.700-5 6z" />`,
  memorias: html`<path d="M6 4h20v24H6z" /><path d="M9 7h14v12H9z" class="furo-cheio" /><path d="M9 19l4.500-5 3.500 3.500 2-2L23 19z" />`,
  cartas: html`<path d="M3 8h26v18H3z" /><path d="M4 9l12 9.500L28 9" class="furo" />`,
};
