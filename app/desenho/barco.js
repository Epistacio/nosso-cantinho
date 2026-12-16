/* O barco dos dois: metade de cada cor, um de cada lado da vela. */
import { html } from '../../externo/preact.js';
import { corDe } from './cores.js';
import { Pessoa, maoDeDentro } from './pessoa.js';

const Vaga = () => html`<g fill="none" stroke="#fff3e6" stroke-width="3" stroke-dasharray="3 8" stroke-linecap="round" opacity=".85"><path d="M34 46c0-18 11-27 26-27s26 9 26 27c0 20-11 33-26 33S34 66 34 46z" /><path d="M28 172V110c0-14 9-22 22-22h20c13 0 22 8 22 22v62" /></g>`;

/* Objetos dos gestos, na mão de quem cuida (desenhados do ponto de vista da esquerda). */
const Guarda = ({ cor }) => html`<g class="guarda"><path d="M180 108 262 6" stroke="#5c3a2c" stroke-width="5" stroke-linecap="round" /><g transform="rotate(14 268 -2)"><path d="M196 14c2-46 34-66 72-66s70 20 72 66c-9-9-27-9-36 0-9-9-27-9-36 0-9-9-27-9-36 0-9-9-27-9-36 0z" fill=${cor.cor} /><path d="M268-52c38 0 70 20 72 66-9-9-27-9-36 0 0-32-14-56-36-66z" fill=${cor.escura} /><path d="M268-52c-20 10-36 34-36 66-9-9-27-9-36 0 2-46 34-66 72-66z" fill="#fff" opacity=".16" /><path d="M268-52v-9" stroke="#5c3a2c" stroke-width="5" stroke-linecap="round" /></g></g>`;
const Lanterna = () => html`<g class="lanterna"><circle cx="195" cy="62" r="70" fill="#ffd479" opacity=".24" /><circle cx="195" cy="62" r="44" fill="#ffd479" opacity=".3" /><path d="M195 22v12" stroke="#5c3a2c" stroke-width="4" /><path d="M183 34h24l5 9h-34z" fill="#5c3a2c" /><path d="M180 43h30l-3 34h-24z" fill="#ffe9ad" /><path d="M195 49c7 8 8 12 8 17a8 8 0 0 1-16 0c0-5 1-9 8-17z" fill="#ff9d3c" /><path d="M179 77h32v7h-32z" fill="#5c3a2c" /></g>`;
/* O remo gira em volta da mão. */
const Remo = () => html`<g transform="translate(112 128)"><g class="remo"><g transform="translate(-112 -128)"><path d="M112 128 30 224" stroke="#b0723c" stroke-width="7" stroke-linecap="round" /><path d="M44 206c-12 4-26 22-24 34 12 2 28-10 34-24z" fill="#d99a5b" /></g></g></g>`;
const Confete = () => html`<g class="confete">${[['#ff5470', 24, 18], ['#ffd24a', 66, -8], ['#7fd0f5', 120, -20], ['#fff3e6', 168, 4], ['#ffd24a', 214, -18], ['#ff5470', 262, -6], ['#8fdc7a', 318, -14], ['#7fd0f5', 360, 20]].map(([c, x, y], i) => html`<path d=${`M${x} ${y}l9 4-5 9-8-5z`} fill=${c} style=${`--i:${i}`} />`)}</g>`;

/* O fio vermelho: liga as mãos de dentro enquanto os dois estão no app. Entra desenhando das duas mãos até o meio.
   De mãos dadas, vira um laço em volta delas. */
const metade = (p, c, m) => `M${p.x.toFixed(1)} ${p.y.toFixed(1)}Q${c.x.toFixed(1)} ${c.y.toFixed(1)} ${m.x.toFixed(1)} ${m.y.toFixed(1)}`;
const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
function Fio({ a, b, estado }) {
  const meio = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, d = dist(a, b);
  if (d < 26) {
    const laco = `M${meio.x - 13} ${meio.y}a13 8 0 1 0 26 0a13 8 0 1 0-26 0`;
    return html`<g class=${`fio ${estado}`}><path class="brilho" d=${laco} style="--l:68" /><path d=${laco} style="--l:68" /><path d=${`M${meio.x - 5} ${meio.y + 7}q-3 9-9 12M${meio.x + 5} ${meio.y + 7}q3 9 9 12`} style="--l:16" /></g>`;
  }
  /* Uma curva que cede no meio, partida em duas: cada metade nasce de uma mão. */
  const cai = Math.min(12, Math.max(5, d * 0.1)), c = { x: meio.x, y: meio.y + 2 * cai }, ca = { x: (a.x + c.x) / 2, y: (a.y + c.y) / 2 }, cb = { x: (b.x + c.x) / 2, y: (b.y + c.y) / 2 }, m = { x: (ca.x + cb.x) / 2, y: (ca.y + cb.y) / 2 };
  const l = Math.ceil((dist(a, ca) + dist(ca, m) + dist(a, m)) / 2) + 2;
  return html`<g class=${`fio ${estado}`} style=${`--l:${l}`}>${[[a, ca], [b, cb]].map(([p, q]) => html`<path class="brilho" d=${metade(p, q, m)} /><path d=${metade(p, q, m)} />`)}<circle class="no" cx=${a.x} cy=${a.y} r="2.600" /><circle class="no" cx=${b.x} cy=${b.y} r="2.600" /></g>`;
}

/** Tamanho da letra do nome na vela: grande se for curto, menor até caber na parte larga, embaixo. */
export const letraDaVela = (t) => Math.max(11, Math.min(19, 86 / (Math.max(1, t.length) * 0.43)));
/* Fica na parte mais larga da vela, abaixo de onde o fio passa e de onde as mãos se dão. Se ainda não couber, aperta. */
function NomeNaVela({ nome }) {
  const t = nome.trim().replace(/\s+/g, ' '), tam = letraDaVela(t), gasta = t.length * tam * 0.43;
  return html`<text class="nome-vela" x="195" y="175" font-size=${tam.toFixed(1)} text-anchor="middle" textLength=${gasta > 86 ? 86 : undefined} lengthAdjust="spacingAndGlyphs" aria-hidden="true">${t}</text>`;
}

const NADA = { a: {}, b: {}, maos: false };
/**
 * @param {{a:object, b:object|null, climaA?:string, climaB?:string, gestos?:{a:object,b:object,maos:boolean}, aoTocar?:(lado:string)=>void}} p
 */
export function Barco({ a, b, reserva, climaA, climaB, gestos = NADA, aoTocar, fio = null, nome: batismo = '' }) {
  const ca = corDe(a?.cor || 'lago'), cb = corDe(b?.cor || 'pitaya'), { maos } = gestos, algum = (t) => gestos.a[t] || gestos.b[t];
  const lugar = (lado, p, c, clima, recebeu) => html`
    <g class=${`lugar ${lado}`} transform=${lado === 'a' ? 'translate(56 6)' : 'translate(334 6) scale(-1 1)'}>
      ${p ? html`<${Pessoa} visual=${p.visual} cor=${c.cor} escura=${c.escura} clima=${clima} feitos=${{ ...gestos[lado], mao: maos }} acolhida=${maos || Object.keys(recebeu).length > 0} />` : html`<${Vaga} />`}
      ${aoTocar && html`<rect class="toque" x="10" y="0" width="104" height="168" fill="transparent" role="button" tabindex="0" aria-label=${p ? p.nome : `Lugar de ${reserva || 'quem vem'}`} onClick=${() => aoTocar(lado)} onKeyDown=${(e) => e.key === 'Enter' && aoTocar(lado)} />`}
    </g>`;
  /* De mãos dadas, o cabo do guarda-chuva passa para as duas mãos juntas. */
  const guarda = (c) => html`<g transform=${maos ? 'translate(10 4)' : ''}><${Guarda} cor=${c} /></g>`;
  const espelho = 'translate(390 0) scale(-1 1)';
  const nome = (t, x, giro, ancora) => t && html`<text x=${x} y="211" transform=${`rotate(${giro} ${x} 211)`} text-anchor=${ancora} class="nome-casco" textLength=${t.length > 9 ? 104 : undefined} lengthAdjust="spacingAndGlyphs">${t}</text>`;
  return html`<svg class="barco-svg" viewBox="0 0 390 250" role="img" aria-label=${[[a?.nome, b?.nome].filter(Boolean).join(' e ') || 'Barco', batismo && `no barco ${batismo.trim()}`].filter(Boolean).join(', ')}>
    ${algum('comemorar') && html`<${Confete} />`}
    <path d="M195 26 247 180H143z" fill="#fff8f0" /><path d="M195 26l52 154h-52z" fill="#ecd8cf" />
    ${batismo && html`<${NomeNaVela} nome=${batismo} />`}
    ${algum('lanterna') && html`<${Lanterna} />`}
    ${lugar('a', a, ca, climaA, gestos.b)}${lugar('b', b, cb, climaB, gestos.a)}
    ${gestos.a.guarda && guarda(ca)}${gestos.b.guarda && html`<g transform=${espelho}>${guarda(cb)}</g>`}
    ${fio && a && b && (() => { const ma = maoDeDentro({ clima: climaA, feitos: { ...gestos.a, mao: maos } }), mb = maoDeDentro({ clima: climaB, feitos: { ...gestos.b, mao: maos } }); return html`<${Fio} estado=${fio} a=${{ x: 56 + ma.x, y: 6 + ma.y }} b=${{ x: 334 - mb.x, y: 6 + mb.y }} />`; })()}
    <path d="M16 150 195 186v48H74z" fill=${ca.cor} /><path d="M16 150 74 234h15L38 154.500z" fill="#fff" opacity=".22" />
    <path d="M195 186 374 150l-58 84H195z" fill=${cb.cor} /><path d="M195 186 374 150l-58 84H195z" fill="#2b0a1c" opacity=".1" />
    <path d="M195 186v48" stroke="#2b0a1c" stroke-width="1.500" opacity=".25" />
    <path d="M16 150 195 186 374 150" fill="none" stroke="#fff8f0" stroke-width="4.500" stroke-linejoin="round" stroke-linecap="round" />
    ${nome(a?.nome, 126, 7, 'middle')}${nome(b?.nome || reserva, 264, -7, 'middle')}
    ${gestos.a.remo && html`<${Remo} />`}${gestos.b.remo && html`<g transform=${espelho}><${Remo} /></g>`}
  </svg>`;
}
