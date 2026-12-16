/* O lago: céu conforme a hora, o tempo de cada lado e a água. */
import { html } from '../../externo/preact.js';

const onda = (passo, alto, larg = 1560) => { let d = `M0 ${alto + 4}`; for (let x = 0; x < larg; x += passo * 2) d += `q${passo / 2}-${alto} ${passo} 0t${passo} 0`; return `${d}v400H0z`; };
export const Onda = ({ classe = '', passo = 60, alto = 16 }) => html`<svg class=${`onda ${classe}`} viewBox="0 0 1560 150" preserveAspectRatio="none" aria-hidden="true"><path class="sombra-onda" d=${onda(passo, alto)} /><path d=${onda(passo, alto)} /></svg>`;

const Nuvem = ({ classe = '', clara, escura }) => html`<svg class=${`nuvem ${classe}`} viewBox="0 0 200 104" aria-hidden="true">
  <path d="M38 98a30 30 0 0 1-4-59.700A42 42 0 0 1 112 24a34 34 0 0 1 52 22 27 27 0 0 1-2 52z" fill=${escura} />
  <path d="M38 90a28 28 0 0 1-3-55.500A40 40 0 0 1 110 20a32 32 0 0 1 49 21 25 25 0 0 1-2 49z" fill=${clara} />
  <path d="M30 70c6-16 22-12 27-4 4-14 27-17 33-1 8-8 25-5 26 8" fill="none" stroke=${escura} stroke-width="5" stroke-linecap="round" opacity=".5" /></svg>`;

const Chuva = ({ forte }) => html`<svg class=${`pingos ${forte ? 'forte' : ''}`} viewBox="0 0 160 260" aria-hidden="true"><g>${Array.from({ length: forte ? 34 : 26 }, (_, i) => { const x = (i * 47) % 160, y = (i * 61) % 320 - 60; return html`<path d=${`M${x} ${y}l-5 17`} />`; })}</g></svg>`;

const FLOR = 'M0-7c4-6 11-3 9 3 6 1 6 9 0 9 1 6-6 9-9 4-3 5-10 2-9-4-6 0-6-8 0-9-2-6 5-9 9-3z';
const Petalas = () => html`<svg class="petalas" viewBox="0 0 390 300" aria-hidden="true">${[[70, 60, 1], [40, 120, .8], [110, 150, 1.100], [20, 190, .9], [90, 215, .75], [130, 95, .7], [55, 250, .95]].map(([x, y, e], i) => html`<g style=${`--x:${x}px;--y:${y}px;--i:${i}`}><g transform=${`scale(${e})`}><path d=${FLOR} fill=${i % 2 ? '#ffd24a' : '#ff9ec4'} /><circle r="2.600" fill=${i % 2 ? '#e58a14' : '#d63d7c'} /></g></g>`)}</svg>`;

const Raios = () => html`<i class="raios" />`;
const Passaros = () => html`<svg class="passaros" viewBox="0 0 120 60" aria-hidden="true"><path d="M10 34c8-10 16-8 20 0 4-8 12-10 20 0-9-4-15-1-20 6-5-7-11-10-20-6zM66 18c6-8 12-6 15 0 3-6 9-8 15 0-7-3-11-1-15 5-4-6-8-8-15-5z" /></svg>`;
const Arco = () => html`<svg class="arco" viewBox="0 0 220 120" aria-hidden="true">${['#ff5f6d', '#ff9d3c', '#ffd84d', '#6ecb63', '#49b4e6', '#a06bd6'].map((c, i) => html`<path d=${`M${10 + i * 9} 120a${100 - i * 9} ${100 - i * 9} 0 0 1 ${200 - i * 18} 0`} stroke=${c} />`)}</svg>`;
const faixa = (x, y, n) => `M${x} ${y}${Array.from({ length: n }, (_, i) => `q${i % 2 ? 14 : 20}-${i % 3 ? 16 : 22} ${i % 2 ? 30 : 38} 0`).join('')}q16 9 0 18H${x}q-16-9 0-18z`;
const Nevoa = ({ frente }) => html`<svg class=${`nevoa ${frente ? 'frente' : ''}`} viewBox="0 0 260 180" aria-hidden="true">${(frente ? [[-24, 112, 7]] : [[-10, 34, 5], [24, 70, 6], [-34, 106, 7], [10, 142, 7]]).map(([x, y, n], i) => html`<path d=${faixa(x, y, n)} style=${`--i:${i}`} />`)}</svg>`;
const Trovao = () => html`<svg class="trovao" viewBox="0 0 60 100" aria-hidden="true"><path d="M34 0 6 54h20L16 98l38-58H33z" fill="#ffe066" /><path d="M34 0l-6 40h26L16 98l10-44H6z" fill="#ffb31a" opacity=".55" /></svg>`;

/* O tempo que faz em cima de cada pessoa. O lado b é espelhado. */
function Tempo({ lado, clima, acolhida }) {
  if (!clima) return null;
  const dentro = {
    sol: html`<${Passaros} />`,
    brisa: html`<${Nuvem} classe="n1" clara="#fff" escura="#dfeaf4" /><${Nuvem} classe="n2" clara="#fff" escura="#dfeaf4" /><svg class="vento" viewBox="0 0 160 60" aria-hidden="true"><path d="M20 24h70c18 0 18-20 4-20-9 0-11 8-6 11" /><path d="M4 40h118c18 0 18 18 4 18-8 0-10-7-6-10" /></svg>`,
    saudade: html`<${Petalas} />`,
    neblina: html`<${Nevoa} />`,
    chuva: html`${acolhida && html`<${Arco} />`}<${Chuva} /><${Nuvem} classe="n3" clara="#8ea4bd" escura="#6b829e" />`,
    trovoada: html`<${Chuva} forte=${!acolhida} />${!acolhida && html`<${Trovao} />`}<${Nuvem} classe="n4" clara="#6b6588" escura="#4c4668" /><${Nuvem} classe="n3" clara="#7d769b" escura="#59527a" />`,
  }[clima];
  return html`<div class=${`tempo ${lado} t-${clima} ${acolhida ? 'acolhida' : ''}`} aria-hidden="true">${dentro}</div>`;
}

const Serra = () => html`<svg class="serra" viewBox="0 0 1200 84" preserveAspectRatio="none" aria-hidden="true"><path class="s1" d="M0 84V34C60 28 104 27 150 24c24-2 34-14 60-14h112c26 0 34 15 66 16 22 0 38-9 62-11 30-2 50 2 68 13 22 13 38 26 76 27 36 1 62-3 84-13 26-12 36-34 72-35h104c26 0 34 19 62 22h74c24-1 32-18 60-19h86c28 1 36 12 60 14v60z" /><path class="s2" d="M0 84V58c120-11 220 3 330-2 92-5 142 1 212 9 62 6 122 6 180-2 80-11 160-5 240-7 100-4 160 4 238-2v30z" /></svg>`;
export const Palmeira = ({ classe = '' }) => html`<svg class=${`palmeira ${classe}`} viewBox="0 0 120 170" aria-hidden="true"><path class="tronco" d="M62 170c3-40-4-74 0-112" /><g class="copa"><path d="M62 60C44 34 22 32 4 46c20-4 38 2 58 14zM62 60C52 26 32 14 16 18c20 8 32 22 46 42zM62 60C62 26 54 10 40 2c8 18 14 34 22 58zM62 60C66 26 78 10 92 6 84 22 74 38 62 60zM62 60c14-30 34-38 48-32C92 34 78 44 62 60zM62 60c20-20 42-20 56-4-20-6-38-4-56 4zM62 60C40 56 22 68 16 88c16-14 30-22 46-28zM62 60c22-4 40 10 44 30-14-16-28-24-44-30z" /></g></svg>`;

const ESTRELAS = [[8, 9, 2], [17, 22, 1.300], [26, 6, 1.600], [34, 15, 1], [66, 8, 1.500], [74, 19, 2], [83, 5, 1.200], [91, 14, 1.700], [95, 30, 1], [5, 34, 1.200], [58, 26, 1], [43, 31, 1.300]];

/** Céu, sol ou lua, tempo de cada lado, serra e a água de trás. */
export function Fundo({ climaA, climaB, acolhidaA, acolhidaB, astro, festa, cadente, constelacao }) {
  return html`<div class="fundo" aria-hidden=${astro ? undefined : 'true'}>
    <svg class="estrelado" viewBox="0 0 100 60" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${ESTRELAS.map(([x, y, r], i) => html`<circle cx=${x} cy=${y} r=${r * 0.22} style=${`--i:${i}`} />`)}</svg>
    <div class=${`tinta a t-${climaA || 'nada'}`}>${climaA === 'sol' && html`<${Raios} />`}</div><div class=${`tinta b t-${climaB || 'nada'}`}>${climaB === 'sol' && html`<${Raios} />`}</div>
    ${festa && html`<svg class="bandeirinhas" viewBox="0 0 430 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4Q215 66 430 4" fill="none" stroke="#fff8f0" stroke-width="2" />${Array.from({ length: 15 }, (_, i) => { const x = 8 + i * 28, y = 5 + 30 * Math.sin((Math.PI * (x + 10)) / 430); return html`<path d=${`M${x} ${y}h20v22l-10-8-10 8z`} fill=${['#14999e', '#ec4f88', '#f59a1c', '#9a56c9', '#4f9d3e'][i % 5]} />`; })}</svg>`}
    ${astro}
    ${constelacao}
    ${cadente && html`<i class="cadente" key=${cadente} aria-hidden="true" />`}
    <${Tempo} lado="a" clima=${climaA} acolhida=${acolhidaA} /><${Tempo} lado="b" clima=${climaB} acolhida=${acolhidaB} />
    <${Serra} /><${Palmeira} classe="esq" /><${Palmeira} classe="dir" />
    <${Onda} classe="o1" passo=${52} alto=${11} /><${Onda} classe="o2" passo=${60} alto=${14} />
  </div>`;
}
/** O que passa na frente do barco: neblina e as ondas de perto. */
export const Frente = ({ climaA, climaB }) => html`<div class="frente" aria-hidden="true">${climaA === 'neblina' && html`<div class="tempo a"><${Nevoa} frente /></div>`}${climaB === 'neblina' && html`<div class="tempo b"><${Nevoa} frente /></div>`}<${Onda} classe="o3" passo=${66} alto=${17} /><${Onda} classe="o4" passo=${58} alto=${15} /></div>`;
