/* Os bonecos do barco. São desenhados virados para a direita; quem senta à direita é espelhado.
   Cada braço tem dois segmentos (ombro e cotovelo), então toda pose é só um par de ângulos. */
import { html } from '../../externo/preact.js';

export const PELES = ['#fbdcc4', '#f3c39c', '#dfa677', '#bd7f52', '#8f5a3a', '#613a28'];
export const CORES_CABELO = ['#241a1f', '#4b2d24', '#7d4a2c', '#b9803f', '#e6c078', '#b3472a', '#d8588f', '#9a9299'];
export const CABELOS = ['curto', 'topete', 'raspado', 'cacheado', 'black', 'chanel', 'liso', 'ondulado', 'cachos', 'rabo', 'coque', 'trancas'];
export const NOMES_CABELO = { curto: 'Curto', topete: 'Topete', raspado: 'Raspado', cacheado: 'Cacheado curto', black: 'Black power', chanel: 'Chanel', liso: 'Longo liso', ondulado: 'Longo ondulado', cachos: 'Longo cacheado', rabo: 'Rabo de cavalo', coque: 'Coque', trancas: 'Tranças' };
export const EXTRAS = ['oculos', 'barba', 'bone', 'laco'];
export const NOMES_EXTRA = { oculos: 'Óculos', barba: 'Barba', bone: 'Boné', laco: 'Laço' };

const bola = (pts, r) => pts.map(([x, y, rr]) => html`<circle cx=${x} cy=${y} r=${rr || r} />`);

/* Parte do cabelo que fica atrás da cabeça e do corpo. */
const ATRAS = {
  black: () => html`<circle cx="60" cy="40" r="38" /><circle cx="28" cy="52" r="15" /><circle cx="92" cy="52" r="15" />`,
  chanel: () => html`<path d="M31 46C28 14 92 14 89 46l3 26c-5 8-15 8-19 2H47c-4 6-14 6-19-2z" />`,
  liso: () => html`<path d="M30 46C26 12 94 12 90 46l5 58c-7 7-17 6-21 0H46c-4 6-14 7-21 0z" />`,
  ondulado: () => html`<path d="M30 44C26 12 94 12 90 44c9 8 1 17 6 25 7 10-3 15 1 24 3 11-10 18-21 12H44c-11 6-24-1-21-12 4-9-6-14 1-24 5-8-3-17 6-25z" />`,
  cachos: () => html`<path d="M34 40h52v60H34z" />${bola([[32, 44], [27, 58], [26, 73], [29, 88], [36, 101], [49, 106], [88, 44], [93, 58], [94, 73], [91, 88], [84, 101], [71, 106], [60, 104]], 12.5)}`,
  rabo: () => html`<path d="M36 26c-18-6-32 6-30 24 1 14-6 20-2 34 12-2 22-12 23-28 1-10 4-16 13-18z" />`,
  coque: () => html`<circle cx="57" cy="13" r="14" />`,
  trancas: () => html`${bola([[29, 62, 9], [27, 75, 8.5], [26, 87, 8], [26, 98, 7], [91, 62, 9], [93, 75, 8.5], [94, 87, 8], [94, 98, 7]])}`,
};
/* Parte da frente, sobre a testa. */
const FRENTE = {
  curto: () => html`<path d="M33.500 49C29 24 44 14 61 14c18 0 30 12 26 35-2-7-4-11-8-14-9 3-20 2-29-3-6 3-13 8-16.500 17z" />`,
  topete: () => html`<path d="M33.500 48C29 30 35 20 44 17c8-12 34-14 44 2 5 9 3 20-.5 29-1-7-4-12-8-15-12 3-25 1-33-3-5 4-10 10-13 18z" />`,
  raspado: () => html`<path d="M33.500 46C32 24 46 16.500 60 16.500S88 24 86.500 46C83 35 74 30 60 30s-23 5-26.500 16z" opacity=".72" />`,
  cacheado: () => html`${bola([[36, 38, 8], [41, 28, 9], [51, 21, 10], [63, 19, 10.5], [75, 23, 10], [83, 32, 9], [86, 42, 7], [49, 31, 7], [60, 30, 7.5], [71, 32, 7]])}`,
  black: () => html`<path d="M30 48C28 24 42 12 60 12s32 12 30 36c-5-9-9-13-15-15-9 3-21 3-30 0-6 2-10 6-15 15z" />`,
  chanel: () => html`<path d="M32 60c-5-28 6-45 29-45 22 0 33 17 27 45-2-11-4-18-6-23-14 2-31 0-41-3-4 7-7 15-9 26z" />`,
  liso: () => html`<path d="M33 58C27 29 40 15 61 15c20 0 33 14 27 43-3-15-11-25-24-31-6 11-21 15-31 31z" />`,
  ondulado: () => html`<path d="M32 60c-6-29 6-45 29-45 21 0 33 15 27 45-2-9-5-14-9-18-6-5-12-9-15-15-7 10-24 13-32 33z" />`,
  cachos: () => html`${bola([[34, 46, 8], [37, 34, 9], [46, 25, 10], [58, 20, 10.5], [71, 22, 10], [81, 30, 9.5], [86, 42, 8.5], [87, 53, 6.5], [33, 55, 6.5], [50, 32, 6.5], [72, 33, 6.5]])}`,
  rabo: () => html`<path d="M33.500 50C28 25 43 14.500 60 14.500S92 25 86.500 50c-2-11-9-19-22-23-13 2-25 9-31 23z" />`,
  coque: () => html`<path d="M33.500 48C29 25 43 15 60 15s31 10 26.500 33c-4-12-13-18-26.500-18s-22.500 6-26.500 18z" />`,
  trancas: () => html`<path d="M33 58C27 29 40 15 60 15s33 14 27 43c-3-14-12-24-27-30-15 6-24 16-27 30z" />`,
};

/* Rostos: olhos, sobrancelhas e boca de cada clima. */
const OLHO = {
  ponto: (x) => html`<circle cx=${x} cy="53" r="3.100" />`,
  feliz: (x) => html`<path class="traco" d=${`M${x - 5} 54c2-6 8-6 10 0`} />`,
  fechado: (x) => html`<path class="traco" d=${`M${x - 5} 52c2 5 8 5 10 0`} />`,
  sono: (x) => html`<path d=${`M${x - 4.500} 52.500h9a4.500 4.500 0 0 1-9 0z`} /><path class="traco" d=${`M${x - 5.500} 52h11`} />`,
  longe: (x) => html`<circle cx=${x + 1.800} cy="52.500" r="3.100" />`,
  baixo: (x) => html`<circle cx=${x} cy="55" r="3" />`,
};
const BOCA = {
  riso: () => html`<path d="M50 62h20c0 8-4 12.500-10 12.500S50 70 50 62z" /><path d="M55 72c3-3 7-3 10 0-3 3-7 3-10 0z" fill="#ff8a8a" />`,
  sorriso: () => html`<path class="traco" d="M53 64c3 5 11 5 14 0" />`,
  leve: () => html`<path class="traco" d="M55 65c3 2.500 7 2.500 10 0" />`,
  saudade: () => html`<path class="traco" d="M55 66c3 2 6 1.500 9-1" />`,
  bocejo: () => html`<ellipse cx="60" cy="67" rx="4.500" ry="5.500" />`,
  triste: () => html`<path class="traco" d="M53.500 69c3-5 10-5 13 0" />`,
  torta: () => html`<path class="traco" d="M51.500 67.500l4.500-3 4.500 3 4.500-3 4 3" />`,
};
const ROSTOS = {
  neutro: { olho: 'ponto', boca: 'leve' },
  sol: { olho: 'feliz', boca: 'riso' },
  brisa: { olho: 'fechado', boca: 'sorriso' },
  saudade: { olho: 'longe', boca: 'saudade', sobr: 'M44 44c3-2 6-3 9-3M67 41c3 0 6 1 9 3' },
  neblina: { olho: 'sono', boca: 'bocejo' },
  chuva: { olho: 'baixo', boca: 'triste', sobr: 'M43 47c2-3 5-5 9-5.500M77 47c-2-3-5-5-9-5.500', lagrima: true },
  trovoada: { olho: 'ponto', boca: 'torta', sobr: 'M43 41.500l10 4.500M77 41.500l-10 4.500' },
};
/* [ombro, cotovelo] do braço de fora e do braço de dentro; cabeça [x, y, giro]. */
const POSES = {
  neutro: { fora: [10, -14], dentro: [-10, 14], cabeca: [0, 0, 0] },
  sol: { fora: [146, 14], dentro: [-146, -14], cabeca: [0, -3, -4] },
  brisa: { fora: [34, -18], dentro: [-16, 60], cabeca: [0, 0, -7] },
  saudade: { fora: [14, -118], dentro: [-60, -12], cabeca: [3, 1, 8] },
  neblina: { fora: [18, -34], dentro: [-18, 34], cabeca: [-2, 8, -12] },
  chuva: { fora: [10, -84], dentro: [-10, 84], cabeca: [1, 8, 5] },
  trovoada: { fora: [22, -108], dentro: [-22, 108], cabeca: [0, 1, 0] },
};
/* O que cada gesto faz com cada braço. O primeiro da lista que estiver ligado ganha; mãos dadas nunca se soltam por causa de outro. */
const FORA = [['remo', [38, -62]], ['comemorar', [146, 14]], ['oi', [150, 8]]];
const DENTRO = [['mao', [-84, -8]], ['guarda', [-96, -44]], ['lanterna', [-112, -22]], ['comemorar', [-146, -14]], ['remo', [-30, 52]]];
const pose = (lista, feitos, base) => lista.find(([t]) => feitos[t])?.[1] || base;
/** Onde fica a palma da mão de dentro (a do lado da vela), no desenho virado para a direita. O fio vermelho sai dela. */
export function maoDeDentro({ clima = 'neutro', feitos = {} } = {}) {
  const [ombro, cotovelo] = pose(DENTRO, feitos, (POSES[clima] || POSES.neutro).dentro), g = Math.PI / 180, o = ombro * g, c = cotovelo * g;
  const x = -22 * Math.sin(c), y = 23 + (feitos.mao ? 5 : 0) + 22 * Math.cos(c);
  return { x: 86 + x * Math.cos(o) - y * Math.sin(o), y: 99 + x * Math.sin(o) + y * Math.cos(o) };
}

/* A posição no corpo vai no atributo do desenho, e o CSS só gira em volta dela. Assim nenhuma animação tira um braço do lugar. */
const Braco = ({ x, angulos, cor, escura, pele, aceno, festa, estica = 0 }) => html`
  <g transform=${`translate(${x} 99)`}><g class=${festa ? 'festeja' : ''}><g class="braco" style=${`transform:rotate(${angulos[0]}deg)`}>
    <path d="M0 2v21" stroke=${escura} stroke-width="17.500" stroke-linecap="round" opacity=".5" /><path d="M0 0v23" stroke=${cor} stroke-width="14" stroke-linecap="round" />
    <g transform=${`translate(0 ${23 + estica})`}><g class=${aceno ? 'acena' : ''}><g class="braco" style=${`transform:rotate(${angulos[1]}deg)`}>
      <path d="M0 2v11" stroke=${escura} stroke-width="17" stroke-linecap="round" opacity=".5" /><path d="M0 0v13" stroke=${cor} stroke-width="13.500" stroke-linecap="round" /><circle class="palma" cx="0" cy="22" r="7" fill=${pele} />
    </g></g></g>
  </g></g></g>`;
/* A cabeça gira em volta do pescoço. */
const Cabeca = ({ p: [x, y, giro], children, ...resto }) => html`<g transform="translate(60 80)" ...${resto}><g class="cabeca" style=${`transform:translate(${x}px,${y}px) rotate(${giro}deg)`}><g transform="translate(-60 -80)">${children}</g></g></g>`;

/** @param {{visual:object,cor:string,escura:string,clima?:string,feitos?:object,acolhida?:boolean}} p feitos: gestos ligados, como { mao: true, guarda: true } */
export function Pessoa({ visual, cor, escura, clima = 'neutro', feitos = {}, acolhida = false }) {
  const v = { pele: 1, cabelo: 'curto', corCabelo: 1, extras: [], ...visual };
  const pele = PELES[v.pele] || PELES[1], cabelo = CORES_CABELO[v.corCabelo] || CORES_CABELO[1];
  /* Quem recebeu cuidado continua no mesmo clima, mas o rosto alivia. */
  const rosto = { ...(ROSTOS[clima] || ROSTOS.neutro), ...(acolhida && ['chuva', 'trovoada', 'neblina', 'saudade'].includes(clima) ? { boca: 'leve', lagrima: false, sobr: null } : {}) }, base = POSES[clima] || POSES.neutro;
  const fora = pose(FORA, feitos, base.fora), dentro = pose(DENTRO, feitos, base.dentro), festa = clima === 'sol' || !!feitos.comemorar;
  const tem = (e) => v.extras?.includes(e), Atras = ATRAS[v.cabelo], Frente = FRENTE[v.cabelo] || FRENTE.curto;
  return html`<g class="pessoa">
    <${Cabeca} p=${base.cabeca} fill=${cabelo}>${Atras && Atras()}</${Cabeca}>
    <path d="M28 172V108c0-14 9-22 22-22h20c13 0 22 8 22 22v64z" fill=${cor} />
    <path d="M70 86c13 0 22 8 22 22v64H76c5-26 5-58-6-86z" fill=${escura} opacity=".55" />
    <${Braco} x=${34} angulos=${fora} cor=${cor} escura=${escura} pele=${pele} aceno=${!!feitos.oi && !feitos.remo && !feitos.comemorar} festa=${festa && !feitos.remo && !feitos.oi} />
    <${Braco} x=${86} estica=${feitos.mao ? 5 : 0} angulos=${dentro} cor=${cor} escura=${escura} pele=${pele} festa=${festa && !['mao', 'guarda', 'lanterna', 'remo'].some((t) => feitos[t])} />
    <${Cabeca} p=${base.cabeca}>
      <path d="M52 70h16v18c-4 6-12 6-16 0z" fill=${pele} /><path d="M52 76c5 5 11 5 16 0v5c-5 4-11 4-16 0z" fill="#2b0a1c" opacity=".16" />
      <circle cx="34" cy="53" r="5.500" fill=${pele} /><circle cx="86" cy="53" r="5.500" fill=${pele} />
      <path d="M34 46c0-18 11-27 26-27s26 9 26 27c0 20-11 33-26 33S34 66 34 46z" fill=${pele} />
      ${tem('barba') && html`<path d="M34.500 54c4 4 7 6 12 6 6-2 21-2 27 0 5 0 8-2 12-6-1 17-12 27.500-25.500 27.500S35.500 71 34.500 54z" fill=${cabelo} />`}
      <g class="rosto" fill="#33141f" stroke="none">
        <ellipse cx="43" cy="62" rx="5" ry="3.200" fill="#ff5f7a" opacity=".34" /><ellipse cx="77" cy="62" rx="5" ry="3.200" fill="#ff5f7a" opacity=".34" />
        ${OLHO[rosto.olho](48.500)}${OLHO[rosto.olho](71.500)}${rosto.sobr && html`<path class="traco" d=${rosto.sobr} />`}
        ${tem('barba') && html`<ellipse cx="60" cy="67" rx="10.500" ry="7" fill=${pele} />`}${BOCA[rosto.boca]()}
        ${rosto.lagrima && html`<path class="lagrima" d="M78 57c4 6 5 8 5 10a5 5 0 0 1-10 0c0-2 1-4 5-10z" fill="#7fd0f5" />`}
      </g>
      ${tem('oculos') && html`<g fill="none" stroke="#33141f" stroke-width="2.600"><circle cx="48.500" cy="53" r="9" /><circle cx="71.500" cy="53" r="9" /><path d="M57.500 52c1.500-1.500 3.500-1.500 5 0" /></g>`}
      <g fill=${cabelo}>${Frente()}</g>
      ${tem('bone') && html`<path d="M32 38C31 18 44 8 60 8s29 10 28 30c-18-6-38-6-56 0z" fill=${escura} /><path d="M58 33c16-4 34-1 44 8-2 4-8 4-14 2-9-3-19-5-30-4z" fill=${cor} /><circle cx="60" cy="9" r="3.500" fill=${cor} />`}
      ${tem('laco') && html`<g transform="translate(80 20) rotate(24)"><path d="M0 0c-6-9-16-9-17-2s9 12 17 2zM0 0c6-9 16-9 17-2S8 10 0 0z" fill="#ff5470" /><circle r="4" fill="#d8304f" /></g>`}
    </${Cabeca}>
  </g>`;
}
