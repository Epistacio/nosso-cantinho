/* Peças que as telas repetem. */
import { html, useEffect, useLayoutEffect, useRef, useState } from '../../externo/preact.js';
import { S, fechar, calarAviso, mudar, pessoa } from '../nucleo/estado.js';
import { Ic } from '../desenho/icones.js';
import { Pessoa } from '../desenho/pessoa.js';
import { corDe } from '../desenho/cores.js';

export const LETRAS = [
  { id: 'caveat', fonte: 'Caveat', k: 1 }, { id: 'patrick', fonte: 'Patrick Hand', k: 0.84 },
  { id: 'gochi', fonte: 'Gochi Hand', k: 0.88 }, { id: 'shadows', fonte: 'Shadows Into Light', k: 0.96 },
];
export const letraDe = (p) => { const l = LETRAS.find((x) => x.id === p?.letra) || LETRAS[0]; return `--letra:'${l.fonte}';--letra-k:${l.k}`; };
export const corP = (lado) => corDe(pessoa(lado)?.cor || (lado === 'b' ? 'pitaya' : 'lago'));
export const tinta = (lado) => { const c = corP(lado); return `--c:${c.cor};--c2:${c.escura};--c3:${c.clara};--sobre:${c.sobre || '#fff'}`; };

/** Só a cabeça do boneco, num círculo da cor dele. */
export const Rosto = ({ p, clima, t = 52 }) => { const c = corDe(p?.cor); return html`<svg class="rosto-redondo" viewBox="14 2 92 92" width=${t} height=${t} aria-hidden="true"><defs><clipPath id="corte-rosto"><circle cx="60" cy="48" r="46" /></clipPath></defs><circle cx="60" cy="48" r="46" fill=${c.clara} /><g clip-path="url(#corte-rosto)"><${Pessoa} visual=${p?.visual} cor=${c.cor} escura=${c.escura} clima=${clima || 'neutro'} /></g></svg>`; };

/** Para algo que some devagar: 'on' enquanto ligado, 'saindo' por um tempo depois, e então null. */
export function useSaida(ligado, ms = 1700) {
  const [resta, porResta] = useState(ligado);
  useEffect(() => { if (ligado) { porResta(true); return undefined; } const t = setTimeout(() => porResta(false), ms); return () => clearTimeout(t); }, [ligado]);
  return ligado ? 'on' : resta ? 'saindo' : null;
}

/** Guarda numa variável CSS a altura de um pedaço da tela, para o barco flutuar logo acima dele. */
export function useAltura(alvo, fonte, nome, gatilho) {
  useLayoutEffect(() => {
    if (!fonte.current || !alvo.current) return undefined;
    const medir = () => alvo.current?.style.setProperty(nome, `${fonte.current?.offsetHeight || 0}px`), o = new ResizeObserver(medir);
    medir(); o.observe(fonte.current);
    return () => o.disconnect();
  }, [gatilho]);
}
export const BordaOnda = () => html`<svg class="borda-onda" viewBox="0 0 400 16" preserveAspectRatio="none" aria-hidden="true"><path d="M0 17V9q12.500-9 25 0t25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0v8z" /></svg>`;

/** Um texto em que os endereços da internet viram links com o nome do site. */
const LINK = /(https?:\/\/\S+)/;
const site = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return null; } };
export const ComLinks = ({ children }) => String(children).split(LINK).map((x) => (LINK.test(x) && site(x) ? html`<a href=${x} target="_blank" rel="noopener noreferrer">${site(x)}</a>` : x));

/** O que uma pessoa escreveu, na letra dela. */
export const Mao = ({ lado, children, classe = '' }) => html`<p class=${`mao ${classe}`} style=${letraDe(pessoa(lado))}>${children}</p>`;

/** cabeca: o que aparece no lugar do título. estilo: variáveis de cor, para a folha que é de outro papel. */
export function Folha({ titulo, cabeca, children, rodape, classe = '', estilo, aoFechar = fechar }) {
  const ref = useRef(null), papelRef = useRef(null), vivo = useRef(true), arrasto = useRef(null);
  useLayoutEffect(() => { const d = ref.current; if (!d.open) d.showModal(); return () => { vivo.current = false; if (d.open) d.close(); }; }, []);
  const iniciarArrasto = (e) => {
    if (e.button > 0 || e.target.closest('button, a, input, textarea, select')) return;
    arrasto.current = { id: e.pointerId, y: e.clientY, dy: 0 };
    e.currentTarget.setPointerCapture?.(e.pointerId);
    if (papelRef.current) papelRef.current.style.transition = 'none';
  };
  const moverArrasto = (e) => {
    const a = arrasto.current;
    if (!a || a.id !== e.pointerId) return;
    const dy = Math.max(0, e.clientY - a.y);
    a.dy = dy;
    if (papelRef.current) papelRef.current.style.transform = dy ? `translateY(${dy}px)` : '';
  };
  const soltarArrasto = (e) => {
    const a = arrasto.current;
    if (!a || a.id !== e.pointerId) return;
    arrasto.current = null;
    if (papelRef.current) { papelRef.current.style.transition = ''; papelRef.current.style.transform = ''; }
    if (a.dy > 80) aoFechar();
  };
  return html`<dialog ref=${ref} class=${`folha ${classe} ${S.folha?.saindo ? 'saindo' : ''}`} style=${estilo} aria-label=${titulo} onCancel=${(e) => { e.preventDefault(); aoFechar(); }} onClose=${() => vivo.current && S.folha && mudar({ folha: null })} onClick=${(e) => e.target === ref.current && aoFechar()}>
    <div ref=${papelRef} class="folha-papel"><${BordaOnda} />
      <div class="folha-pega" onPointerDown=${iniciarArrasto} onPointerMove=${moverArrasto} onPointerUp=${soltarArrasto} onPointerCancel=${soltarArrasto}>
        <div class="puxador" aria-hidden="true" />
        <header class="folha-topo"><h2 tabindex="-1" autofocus>${cabeca || titulo}</h2><button class="redondo" type="button" aria-label="Fechar" onClick=${aoFechar}><${Ic} n="x" t=${20} /></button></header>
      </div>
      <div class="folha-corpo">${children}</div>${rodape && html`<footer class="folha-pe">${rodape}</footer>`}
    </div>${!S.folha?.saindo && html`<${Aviso} />`}</dialog>`;
}

export const Campo = ({ rot, ajuda, children }) => html`<label class="campo"><span class="rot">${rot}</span>${children}${ajuda && html`<span class="ajuda">${ajuda}</span>`}</label>`;
/** Escolha de uma opção só. opcoes: [[valor, conteúdo, nome para leitor de tela]] */
export const Opcoes = ({ rot, valor, aoMudar, opcoes, classe = 'trilho' }) => html`<div class="campo">${rot && html`<span class="rot">${rot}</span>`}<div class=${classe} role="radiogroup" aria-label=${rot}>${opcoes.map(([v, c, n]) => html`<button type="button" role="radio" aria-checked=${String(v === valor)} aria-label=${n} onClick=${() => aoMudar(v)}>${c}</button>`)}</div></div>`;
export const Estrelas = ({ n = 0, aoMudar }) => aoMudar
  ? html`<div class="campo"><span class="rot">Sua nota</span><div class="estrelas escolhe">${[1, 2, 3, 4, 5].map((i) => html`<button type="button" class=${i <= n ? 'on' : ''} aria-label=${`${i} de 5`} aria-pressed=${String(i === n)} onClick=${() => aoMudar(i === n ? 0 : i)}><${Ic} n="star" t=${32} /></button>`)}</div></div>`
  : html`<span class="estrelas" role="img" aria-label=${`Nota ${n} de 5`}>${[1, 2, 3, 4, 5].map((i) => html`<${Ic} n="star" t=${17} c=${i <= n ? 'on' : ''} />`)}</span>`;

/** Caixa de texto na letra da pessoa, que cresce com o que ela escreve. */
export function Papel({ valor, aoMudar, limite = 280, altura = 96, rotulo, dica, tecla }) {
  const ref = useRef(null), medir = () => { const t = ref.current; if (t) { t.style.height = 'auto'; t.style.height = `${Math.max(altura, t.scrollHeight)}px`; } };
  useLayoutEffect(medir, [valor]);
  /* No primeiro desenho a folha ainda está fechada e nada tem tamanho. Mede de novo quando ela abre, e quando o celular vira. */
  useLayoutEffect(() => {
    let largura = 0;
    const o = new ResizeObserver(([e]) => { if (e.contentRect.width !== largura) { largura = e.contentRect.width; requestAnimationFrame(medir); } });
    o.observe(ref.current);
    return () => o.disconnect();
  }, []);
  const perto = limite && valor.length >= Math.floor(limite * 0.8);
  return html`<div class="papel-caixa"><textarea ref=${ref} rows="1" class="mao papel-escrita" style=${letraDe(pessoa(S.eu))} maxlength=${limite} aria-label=${rotulo} placeholder=${dica} enterkeyhint=${tecla} value=${valor} onInput=${(e) => aoMudar(e.target.value)} />${perto && html`<span class="papel-conta" aria-live="polite">${limite - valor.length}</span>`}</div>`;
}

/* O que foi digitado fica guardado se a folha fechar sem salvar. */
const pendentes = new Map();
export function usePendente(chave, inicial = '') {
  const [v, por] = useState(() => pendentes.get(chave) ?? inicial);
  return [v, (n) => { pendentes.set(chave, n); por(n); }, () => pendentes.delete(chave)];
}
/** Botão que espera a gravação terminar e não deixa tocar duas vezes. */
export function BotaoSalvar({ children, fazer, classe = 'bt forte largo', parado = false }) {
  const [indo, vai] = useState(false), vivo = useRef(true);
  useEffect(() => () => { vivo.current = false; }, []);
  return html`<button type="button" class=${classe} disabled=${parado || indo} aria-busy=${String(indo)} onClick=${async () => { vai(true); try { await fazer(); } finally { if (vivo.current) vai(false); } }}>${indo ? html`${children}…` : children}</button>`;
}

export const Aviso = () => { const a = S.aviso; return html`<div class="avisos" role="status" aria-live="polite">${a && html`<div class="aviso" key=${a.n}><span>${a.texto}</span>${a.acao && html`<button type="button" onClick=${() => { a.acao.fazer(); calarAviso(); }}>${a.acao.nome}</button>`}</div>`}</div>`; };

/** Teclado aberto: a folha ocupa só o pedaço visível da tela. */
export function acompanharTela() {
  const v = window.visualViewport, r = document.documentElement.style;
  const medir = () => { r.setProperty('--vh', `${v ? v.height : innerHeight}px`); r.setProperty('--vt', `${v ? v.offsetTop : 0}px`); };
  medir(); v?.addEventListener('resize', medir); v?.addEventListener('scroll', medir); addEventListener('resize', medir);
}
