/* Hoje: os dois no barco, o tempo de cada lado e uma coisa só para fazer. */
import { html, useEffect, useLayoutEffect, useRef, useState } from '../../externo/preact.js';
import { S, abrir, avisar, avisarNaVez, fechar, mudar, nome, pessoa, seguir } from '../nucleo/estado.js';
import { fmt, hoje, maiuscula, porExtenso, quandoFoi, somaDias } from '../nucleo/datas.js';
import { CLIMAS, climaDoDia } from '../dominio/climas.js';
import { GESTOS, PRECISA_DE_COLO, gestosDeHoje } from '../dominio/gestos.js';
import { proximoPasso } from '../dominio/passo.js';
import { PERGUNTAS, doDia, faltaResponder, idDa, podeLer } from '../dominio/perguntas.js';
import { contador, proximas } from '../dominio/proximas.js';
import * as dados from '../dados/cantinho.js';
import { Barco } from '../desenho/barco.js';
import { Frente, Fundo } from '../desenho/cena.js';
import { Ic } from '../desenho/icones.js';
import { Lua } from '../desenho/lua.js';
import { luaEm } from '../dominio/lua.js';
import { Fig } from '../pecas/fichinha.js';
import { BotaoSalvar, Campo, Folha, Mao, Opcoes, Papel, Rosto, letraDe, tinta, useAltura, usePendente, useSaida } from '../pecas/pecas.js';
import { acesas, novasNoCeu, vence } from '../dominio/ceu.js';
import { Constelacao } from '../desenho/constelacao.js';
import { corDe } from '../desenho/cores.js';

const climaDe = (l) => climaDoDia(S.climas[l], S.dia)?.id || null;
/* O laço da pílula de presença é um pedaço do mesmo fio vermelho que liga os dois no barco. */
const LACO = html`<svg class="laco" viewBox="0 0 22 14" width="22" height="14" aria-hidden="true"><path d="M1 11C5.500 11 9 9.300 10.400 6.300 11.600 3.700 9.600 1.600 8.100 3.200 6.400 5 9 11.200 21 8.300" /></svg>`;
/* Gestos: duas mãos de papel, uma na cor de cada um, batendo uma na outra.
   A borda branca de figurinha é o mesmo desenho, mais grosso, por baixo. */
const DEDOS = 'M-4.800-4-7.400-15.400M-1.600-5-2.400-18.200M1.600-5 2.600-17.400M4.800-4 7-13.600M-5.600 2.200-12.200-3.600';
const MaoDePapel = ({ cor, mexe }) => html`<g transform=${mexe}><path d=${DEDOS} stroke="#fff8f0" stroke-width="7.800" /><rect x="-7.500" y="-6" width="15" height="14" rx="5.500" fill="#fff8f0" stroke="#fff8f0" stroke-width="3.400" /><path d=${DEDOS} stroke=${cor} stroke-width="4.400" /><rect x="-7.500" y="-6" width="15" height="14" rx="5.500" fill=${cor} /></g>`;
const Maos = () => html`<svg viewBox="0 0 52 44" width="52" height="44" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><${MaoDePapel} cor=${corDe(S.pessoas.a?.cor).cor} mexe="translate(17 31) rotate(-10) scale(1.050)" /><${MaoDePapel} cor=${corDe(S.pessoas.b?.cor || 'pitaya').cor} mexe="translate(35 31) rotate(10) scale(-1.050 1.050)" /></svg>`;
const ESTRELA = html`<svg viewBox="0 0 48 40" width="48" height="40" aria-hidden="true"><path d="M14 27 3 34M18 31l-7 7M10 22l-8 3" stroke="#fff8f0" stroke-width="3" stroke-linecap="round" /><path d="M27.1 5.1 31.8 13.7 41.6 12.9 34.9 20 38.7 29.1 29.8 24.9 22.4 31.4 23.6 21.6 15.2 16.6 24.8 14.7Z" fill="#ffd24a" stroke="#fff8f0" stroke-width="3.400" stroke-linejoin="round" paint-order="stroke" /></svg>`;
let ultimaEstrela = 0;
/* Quais respostas já foram lidas neste aparelho, para o lembrete não voltar. */
const LIDAS = 'cantinho-lidas', lidas = new Set();
try { for (const x of JSON.parse(localStorage.getItem(LIDAS) || '[]')) lidas.add(x); } catch { /* sem memória local, o lembrete só volta ao reabrir */ }
const jaLi = (id) => lidas.has(`${id} ${S.eu}`);
function marcarLida(id) { lidas.add(`${id} ${S.eu}`); try { localStorage.setItem(LIDAS, JSON.stringify([...lidas].slice(-40))); } catch { /* tudo bem */ } }
const perguntasDe = (dia) => doDia(S, dia, S.eu, S.outro);
const principal = () => S.datas.find((d) => d.id === S.barco?.contador) || S.datas[0];
const vemAi = () => proximas({ datas: S.datas, principal: principal()?.id, pessoas: S.pessoas, planos: S.planos, eu: S.eu, hoje: S.dia });

/** A fala mais nova de cada um: o bilhete ou o motivo do clima de hoje. Passado um dia, o balão some e fica só no histórico. */
function falaDe(l) {
  const b = S.falas.find((f) => f.de === l && Date.now() - f.em < 864e5), c = S.climas[l], nota = climaDe(l) && c.nota ? { texto: c.nota, em: c.em } : null;
  return !nota ? b : !b || nota.em > b.em ? nota : b;
}

/** Cena completa, usada aqui e na entrada do app. */
export function Cena({ astro, climaA, climaB, gestos = { a: {}, b: {}, maos: false }, a, b, reserva, festa, aoTocar, fio = null, cadente = null, constelacao = null, nome = '', children, classe = '' }) {
  const colo = (c, g) => (gestos.maos || Object.keys(g).length > 0) && PRECISA_DE_COLO.includes(c);
  return html`<div class=${`cena ${classe}`}><${Fundo} climaA=${climaA} climaB=${climaB} acolhidaA=${colo(climaA, gestos.b)} acolhidaB=${colo(climaB, gestos.a)} astro=${astro} festa=${festa} cadente=${cadente} constelacao=${constelacao} />
    <div class="barca"><${Barco} a=${a} b=${b} reserva=${reserva} climaA=${climaA || undefined} climaB=${climaB || undefined} gestos=${gestos} aoTocar=${aoTocar} fio=${fio} nome=${nome} />${children}</div>
    <${Frente} climaA=${climaA} climaB=${climaB} /><div class="chao" /></div>`;
}

export function Hoje() {
  const { eu, outro, dia } = S, c = contador(principal(), dia), passo = proximoPasso(S, { lida: jaLi });
  const climaA = climaDe('a'), climaB = climaDe('b'), gestos = gestosDeHoje(S.gestos, S.climas, dia);
  const falas = { a: falaDe('a'), b: falaDe('b') }, junto = S.pessoas.b && dados.estaAqui(outro), festa = vemAi().find((x) => x.n === 0 && (x.marco || x.festa));
  useEffect(() => { if (S.chegou) { avisar(`${nome(outro)} ${GESTOS[S.chegou]?.fez || 'passou por aqui'}.`); S.chegou = null; } }, [S.chegouEm]);
  /* O fio fica enquanto os dois estão aqui. Se o sinal do outro parar de chegar, a tela confere de novo quando ele vencer. */
  /* Estrela cadente: a que chega cruza o céu e avisa; a que vai também cruza, para quem mandou ver. */
  const [cadente, porCadente] = useState(null), [estrelaBrilhou, porEstrelaBrilhou] = useState(false), novas = S.pessoas[outro] ? dados.estrelasNovas() : { quantas: 0, ultima: 0 };
  const cruzar = () => { const n = Date.now(); porCadente(n); setTimeout(() => porCadente((x) => (x === n ? null : x)), 2600); };
  useEffect(() => {
    if (!novas.quantas) return undefined;
    if (document.hidden) { const f = () => { if (!document.hidden) mudar(); }; document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f); }
    dados.verEstrelas(novas.ultima); cruzar();
    const quantas = novas.quantas;
    setTimeout(() => avisar(`${nome(outro)} pensou em você${quantas > 1 ? ` ${quantas} vezes` : ''}.`), 1000);
    return undefined;
  }, [novas.ultima]);
  const mandar = async () => {
    if (Date.now() - ultimaEstrela < 8000) { avisar('A estrela ainda está cruzando o céu.'); return; }
    ultimaEstrela = Date.now();
    if (await dados.mandarEstrela()) {
      cruzar();
      porEstrelaBrilhou(true);
      setTimeout(() => porEstrelaBrilhou(false), 700);
      let primeira = false;
      try { if (!localStorage.getItem('cantinho-explicou-estrela')) { localStorage.setItem('cantinho-explicou-estrela', '1'); primeira = true; } } catch { /* ok */ }
      avisar(primeira ? 'Estrela enviada — é o jeito de dizer “pensei em você”.' : `Estrela enviada. ${nome(outro)} vê ${junto ? 'agora' : 'quando abrir'}.`);
    } else ultimaEstrela = 0;
  };
  /* Constelação: a estrela que acendeu desde a última vez neste aparelho brilha ao chegar, e um recado diz de qual plano ela é. */
  const ceu = acesas(S.planos, S.memorias), nCeu = ceu.length, [nova, porNova] = useState(-1), carregou = !!(S.pronto.planos && S.pronto.memorias);
  useEffect(() => {
    if (!carregou) return undefined;
    const k = `cantinho-ceu-${S.cid}-${eu}`; let guardado = null;
    try { guardado = JSON.parse(localStorage.getItem(k)); } catch { /* sem memória local ou guardado estranho: nada conta como novo */ }
    try { localStorage.setItem(k, JSON.stringify(ceu.map((e) => e.id))); } catch { /* sem memória local, sem brilho */ }
    const novas = novasNoCeu(ceu, guardado);
    porNova(novas.length ? nCeu - 1 : -1);
    if (!novas.length) return undefined;
    return avisarNaVez(novas.length > 1 ? `${novas.length} estrelas novas no céu. Toque nas estrelas para ver.` : `Estrela nova no céu: “${novas[0].titulo}”. Toque nas estrelas para ver.`);
  }, [carregou, nCeu]);
  const fio = useSaida(!!junto), sinal = S.presenca[outro]?.em;
  /* Na primeira vez que o fio aparece neste aparelho, um recado conta o que ele quer dizer. */
  useEffect(() => {
    if (!junto) return undefined;
    const k = 'cantinho-explicou-fio';
    try { if (localStorage.getItem(k)) return undefined; } catch { return undefined; }
    return avisarNaVez('O fio vermelho aparece quando vocês dois estão no app ao mesmo tempo.', () => { try { localStorage.setItem(k, '1'); } catch { /* explica de novo da próxima vez */ } return true; });
  }, [!!junto]);
  useEffect(() => { if (!junto) return undefined; const t = setTimeout(() => mudar(), Math.max(1000, vence(S.presenca[outro], Date.now()) + 300)); return () => clearTimeout(t); }, [junto, sinal]);
  const agir = () => {
    if (passo.gesto) { dados.fazerGesto(passo.gesto); avisar(`Feito. ${nome(outro)} vê quando abrir.`, { nome: 'Desfazer', fazer: () => dados.fazerGesto(passo.gesto) }); } else if (passo.vai) mudar({ aba: passo.vai }); else abrir(passo.abre, passo.args);
  };
  const qs = perguntasDe(dia), respondi = qs.some((p) => p.quem[eu]) && !faltaResponder(qs, eu).length, lugar = useRef(null), painel = useRef(null);
  const temBilhete = S.falas.some((f) => f.de === outro && Date.now() - f.em < 864e5 && !f.amei);
  const temGesto = gestos.maos || Object.keys(gestos.a).length > 0 || Object.keys(gestos.b).length > 0;
  useAltura(lugar, painel, '--painel');
  return html`<section ref=${lugar} class=${`lugar hoje ${['dia', 'gestos'].includes(S.folha?.tipo) && !S.folha.saindo ? 'espiando' : ''}`} aria-label="Hoje">
    <h1 class="so-leitor">Hoje</h1>
    <${Cena} a=${pessoa('a')} b=${pessoa('b')} reserva=${S.barco?.reservado} climaA=${climaA} climaB=${climaB} gestos=${gestos} festa=${!!festa} fio=${fio} cadente=${cadente} nome=${S.barco?.nome || ''} constelacao=${html`<${Constelacao} n=${nCeu} nova=${nova} aoTocar=${() => abrir('constelacao')} /><button type="button" class="constelacao-dica" onClick=${() => abrir('constelacao')} aria-label=${`Abrir constelação: ${nCeu} estrelas acesas`}>✦ ${nCeu > 12 ? nCeu : `${nCeu}/12`}</button>`}
      aoTocar=${(l) => (l === eu ? abrir('dia') : S.pessoas[l] ? abrir('gestos') : abrir('convite'))}
      astro=${html`<button class="astro" onClick=${() => abrir('datas')} aria-label=${`${c ? `${c.n} dias ${c.texto}. ` : ''}${S.periodo === 'noite' ? `${luaEm().nome}. ` : ''}Ver datas`}><${Lua} />${c ? html`<b class=${c.n > 999 ? 'longo' : ''}>${c.n}</b><span>${c.n === 1 ? 'dia' : 'dias'}${c.falta ? ' faltando' : principal().id === 'conhecemos' ? ' da gente' : ''}</span>` : html`<span>Datas</span>`}</button>`}>
      <div class="falas">${['a', 'b'].map((l) => falas[l] && html`<button class=${`fala ${l} ${gestos[l === 'a' ? 'b' : 'a'].guarda ? 'alto' : ''}`} style=${`${tinta(l)};${letraDe(pessoa(l))}`} onClick=${() => abrir('bilhete')} aria-label=${`${nome(l)} disse: ${falas[l].texto}`}><span class="mao">${falas[l].texto}</span></button>`)}</div>
    </${Cena}>
    ${junto && html`<p class="aqui">${LACO}${nome(outro)}<span class="so-leitor"> está aqui agora</span></p>`}
    <button class="redondo engrenagem" onClick=${() => abrir('ajustes')} aria-label="Ajustes"><${Ic} n="gear-six" t=${24} /></button>
    <div class="painel" ref=${painel}>
      ${festa && html`<p class="festa">${festa.festa ? `Hoje é dia de festa: ${festa.titulo.charAt(0).toLowerCase() + festa.titulo.slice(1)}!` : `Hoje faz ${festa.titulo}!`}</p>`}
      <p class=${`passo ${passo.pergunta ? 'pergunta' : ''}`} aria-live="polite">${passo.antes && html`<small>${passo.antes}</small>`}${passo.texto}</p>
      <button class=${`bt ${passo.calmo ? 'agua' : 'forte'}`} onClick=${agir}>${passo.botao}</button>
      <div class="tres">
        <button onClick=${() => abrir('dia')}><${Rosto} p=${pessoa(eu)} clima=${climaDe(eu)} t=${48} /><span>Meu dia</span></button>
        <button onClick=${() => abrir('pergunta')}><i class="peca-pergunta">?${respondi && html`<em class=${qs.some((p) => p.quem[outro]) ? 'cheio' : ''} />`}</i><span>Pergunta</span></button>
        <button onClick=${() => abrir('bilhete')}><i class="peca-bilhete"><${Ic} n="heart" t=${18} />${temBilhete && html`<em class="ponto-atalho" aria-hidden="true" />`}</i><span>Bilhete</span></button>
        ${S.pessoas[outro] && html`<button onClick=${() => abrir('gestos')}><i class="peca-gesto"><${Maos} />${temGesto && html`<em class="ponto-atalho" aria-hidden="true" />`}</i><span>Gestos</span></button><button onClick=${mandar} title="Pensei em você" aria-label=${`Estrela: pensei em você, ${nome(outro)}`}><i class=${`peca-estrela ${estrelaBrilhou ? 'enviou' : ''}`}>${ESTRELA}</i><span>Estrela</span></button>`}
      </div>
    </div>
  </section>`;
}

/* ---------- Meu dia e gestos: a cena sobe só o bastante para o barco ficar à vista. ---------- */
function useEspiar() {
  useLayoutEffect(() => {
    const papel = document.querySelector('.folha.espia .folha-papel'), barca = document.querySelector('.hoje .barca'), cena = document.querySelector('.hoje .cena');
    if (!papel || !barca) return undefined;
    const medir = () => { const pe = barca.offsetTop + barca.offsetHeight; cena.style.setProperty('--subir', `${Math.max(0, pe - 18 - (cena.offsetHeight - papel.offsetHeight))}px`); }, o = new ResizeObserver(medir);
    medir(); o.observe(papel);
    return () => o.disconnect();
  }, []);
}
export function FolhaDia() {
  useEspiar();
  const atual = climaDe(S.eu), guardada = atual ? S.climas[S.eu].nota || '' : '', [nota, por, limpar] = usePendente(`nota${S.dia}${S.eu}`, guardada);
  return html`<${Folha} titulo="Como você está hoje?" classe="espia">
    <div class="rostos" role="radiogroup" aria-label="Como você está hoje?">${CLIMAS.map((c) => html`<button type="button" role="radio" aria-checked=${String(c.id === atual)} onClick=${() => dados.contarDia(c.id, c.id === atual ? guardada : '')}><${Rosto} p=${pessoa(S.eu)} clima=${c.id} t=${72} /><span>${c.nome}</span></button>`)}</div>
    ${atual && html`<div class="contar"><input class="mao" style=${letraDe(pessoa(S.eu))} maxlength="90" placeholder="Quer contar por quê?" aria-label="Quer contar por quê?" value=${nota} onInput=${(e) => por(e.target.value)} onKeyDown=${(e) => e.key === 'Enter' && e.target.blur()} />
      <button type="button" class="bt forte" onClick=${() => { dados.contarDia(atual, nota.trim()); limpar(); fechar(); }}>${nota.trim() ? 'Contar' : 'Pronto'}</button></div>
      <div class="linha-links"><button type="button" class="link" onClick=${() => { dados.contarDia(''); por(''); limpar(); }}>Tirar o que eu marquei</button></div>`}
  </${Folha}>`;
}
/** Tudo o que dá para fazer pelo outro. Tocar de novo desfaz só aquele gesto. */
export function FolhaGestos() {
  useEspiar();
  const g = gestosDeHoje(S.gestos, S.climas, S.dia), ligado = (t) => (t === 'mao' ? g.maos : !!g[S.eu][t]);
  return html`<${Folha} titulo=${`Pra ${nome(S.outro)}`} classe="espia" rodape=${html`<button type="button" class="bt forte largo" onClick=${fechar}>Pronto</button>`}><p class="fraca peq centro">Aparece ao vivo no barco lá em cima.</p><div class="gestos">${Object.entries(GESTOS).map(([t, x]) => html`<button type="button" key=${t} aria-pressed=${String(ligado(t))} onClick=${() => dados.fazerGesto(t)}><${Fig}>${x.fig}</${Fig}><span>${ligado(t) ? x.desliga : x.liga}</span></button>`)}</div></${Folha}>`;
}

/* ---------- Constelação ---------- */
export function FolhaConstelacao() {
  const l = acesas(S.planos, S.memorias), n = l.length, falta = 12 - n;
  return html`<${Folha} titulo="A constelação de vocês" rodape=${html`<button type="button" class="bt forte largo" onClick=${() => { fechar(); mudar({ aba: 'planos' }); }}>Ver os planos</button>`}>
    <div class="ceu-quadro"><${Constelacao} n=${n} vela /></div>
    <p class="centro">${n === 0 ? 'Cada plano que vocês cumprirem acende uma estrela. Com doze, o barco fica inteiro no céu.' : n < 12 ? `${n} de 12 estrelas acesas. ${falta === 1 ? 'Falta uma' : `Faltam ${falta}`} para o barco ficar inteiro no céu.` : `O barco está inteiro no céu${n > 12 ? `, e já tem ${n - 12} ${n - 12 === 1 ? 'estrela' : 'estrelas'} em volta` : ''}.`}</p>
    ${n > 0 && html`<ul class="lista">${[...l].reverse().map((x) => html`<li key=${x.id}><div><svg class="brilhinho" viewBox="-8 -8 16 16" width="22" height="22" aria-hidden="true"><path d="M0-6.500C.9-1.600 1.600-.9 6.500 0 1.600.9.9 1.600 0 6.500-.9 1.600-1.600.9-6.500 0-1.600-.9-.9-1.600 0-6.500Z" /></svg><span class="estica"><strong>${x.titulo}</strong><small>${maiuscula(porExtenso(x.data))}</small></span></div></li>`)}</ul>`}
  </${Folha}>`;
}

/* ---------- Pergunta ---------- */
/** Lê o texto do outro só quando já pode. */
export function useTexto(caminho, pode = true) {
  const [t, por] = useState(undefined);
  useEffect(() => { if (!caminho || !pode) { por(undefined); return undefined; } return dados.ouvirTexto(caminho, por); }, [caminho, pode]);
  return t;
}
function Respostas({ p }) {
  const { eu, outro } = S, minha = useTexto(p.quem[eu] && `respostas/${p.id}/textos/${eu}`), dela = useTexto(`respostas/${p.id}/textos/${outro}`, podeLer(p, eu, outro));
  useEffect(() => { if (dela && !jaLi(p.id)) { marcarLida(p.id); mudar(); } }, [p.id, !!dela]);
  return html`<div class="dialogo">
    ${minha && html`<div class="balao eu" style=${tinta(eu)}><span class="de">Você</span><${Mao} lado=${eu}>${minha.t}</${Mao}></div>`}
    ${!p.quem[outro] ? html`<p class="fraca centro">${nome(outro)} ainda não respondeu.</p>` : dela ? html`<div class="balao" style=${tinta(outro)}><span class="de">${nome(outro)}</span><${Mao} lado=${outro}>${dela.t}</${Mao}></div>` : html`<div class="balao fechado" style=${tinta(outro)}><${Ic} n="lock-simple" t=${18} />${`Abrindo a resposta de ${nome(outro)}…`}</div>`}
  </div>`;
}
/* Uma pergunta: responder, ou ler as duas respostas. */
function UmaPergunta({ p }) {
  const ja = !!p.quem[S.eu], minhaPergunta = p.de === S.eu, [abrindo, abrirCampo] = useState(false), escrevendo = abrindo || !ja;
  const minha = useTexto(ja && `respostas/${p.id}/textos/${S.eu}`), [t, por, limpar] = usePendente(`resp${p.id}${S.eu}`, '');
  return html`<div class="uma">
    ${p.de && html`<p class="quem-pergunta" style=${tinta(p.de)}><${Rosto} p=${pessoa(p.de)} t=${34} />${minhaPergunta ? 'Você perguntou' : `${nome(p.de)} pergunta`}</p>`}
    <blockquote class="pergunta-grande">${p.q || 'Abrindo a pergunta…'}</blockquote>
    ${escrevendo && p.q && html`<${Papel} valor=${t} aoMudar=${por} limite=${500} altura=${110} rotulo="Sua resposta" dica="Do seu jeito…" />
      <${BotaoSalvar} parado=${!t.trim()} fazer=${async () => { if (await dados.responder(p, t.trim())) { limpar(); abrirCampo(false); } }}>Responder</${BotaoSalvar}>`}
    ${!ja ? p.quem[S.outro] && html`<p class="fraca centro">${nome(S.outro)} já respondeu. Responda pra ler.</p>` : !abrindo && html`<${Respostas} p=${p} />`}
    ${!escrevendo && html`<div class="linha-links"><button type="button" class="link" onClick=${() => { por(minha?.t || t); abrirCampo(true); }}>Mudar minha resposta</button></div>`}
  </div>`;
}
export function FolhaPergunta({ id }) {
  /* O dia fica o mesmo enquanto a folha está aberta, mesmo se passar da meia-noite. */
  const [dia] = useState(id ? id.slice(0, 10) : S.dia), deHoje = dia === S.dia, l = perguntasDe(dia).filter((x) => !id || deHoje || x.id === id);
  const [qual, escolher] = useState(() => id || faltaResponder(l, S.eu)[0]?.id || l.find((p) => podeLer(p, S.eu, S.outro) && !jaLi(p.id))?.id || l[0]?.id), p = l.find((x) => x.id === qual) || l[0];
  const amanha = idDa(somaDias(S.dia, 1), S.eu), minha = S.respostas[amanha], dela = S.respostas[idDa(somaDias(S.dia, 1), S.outro)], antigas = passadas().length > 0;
  const aba = (x) => (x.de === S.eu ? 'A sua' : x.de ? `De ${nome(x.de)}` : 'Do app');
  return html`<${Folha} titulo=${deHoje ? 'Pergunta de hoje' : maiuscula(fmt(dia, { day: 'numeric', month: 'long' }))}>
    ${l.length > 1 && html`<${Opcoes} valor=${p.id} aoMudar=${escolher} opcoes=${l.map((x) => [x.id, aba(x)])} />`}
    ${p && html`<${UmaPergunta} key=${p.id} p=${p} />`}
    ${deHoje && html`<button type="button" class="amanha" onClick=${() => abrir('perguntaForm')}><span class="estica"><strong>${minha ? 'A sua pergunta de amanhã' : 'Escrever a pergunta de amanhã'}</strong><small>${minha ? S.escritas[amanha] || 'Guardada' : dela ? `${nome(S.outro)} já escreveu uma. Surpresa!` : 'Cada um pode escrever a sua'}</small>${minha && dela && html`<small>${nome(S.outro)} também já escreveu. Surpresa!</small>`}</span><${Ic} n=${minha ? 'pencil-simple' : 'plus'} t=${22} /></button>`}
    ${antigas && deHoje && html`<div class="linha-links"><button type="button" class="link" onClick=${() => abrir('perguntas')}>Perguntas anteriores</button></div>`}
  </${Folha}>`;
}
/** Escrever a pergunta que o outro só vê quando o dia virar. */
export function FolhaPerguntaForm() {
  const [id] = useState(() => idDa(somaDias(S.dia, 1), S.eu)), tem = !!S.respostas[id], [t, por, limpar] = usePendente(`perg${id}`, S.escritas[id] || ''), [volta, porVolta] = useState(() => Math.floor(Math.random() * PERGUNTAS.length));
  const salvar = async () => { if (await dados.escreverPergunta(t.trim())) { limpar(); fechar(); avisar(`Guardada. ${nome(S.outro)} só vê amanhã.`); } };
  return html`<${Folha} titulo="Sua pergunta de amanhã" rodape=${html`<${BotaoSalvar} parado=${!t.trim()} fazer=${salvar}>Guardar</${BotaoSalvar}>`}>
    <${Papel} valor=${t} aoMudar=${por} limite=${160} altura=${100} rotulo="Sua pergunta" dica="O que você quer saber?" />
    <div class="linha-links"><button type="button" class="link" onClick=${() => { por(PERGUNTAS[volta % PERGUNTAS.length]); porVolta(volta + 7); }}>Me dá uma ideia</button>${tem && html`<button type="button" class="link" onClick=${async () => { if (await dados.tirarPergunta(id)) { limpar(); fechar(); avisar('Pergunta tirada.'); } }}>Tirar</button>`}</div>
    <p class="fraca peq centro">Os dois respondem. Se cada um escrever a sua, valem as duas. Se ninguém escrever, o app escolhe uma.</p>
  </${Folha}>`;
}
const passadas = () => Object.values(S.respostas).filter((r) => r.dia < S.dia && r.q && Object.keys(r.quem || {}).length).sort((x, y) => (y.dia || '').localeCompare(x.dia || ''));
export function FolhaPerguntas() {
  return html`<${Folha} titulo="Perguntas anteriores"><ul class="lista">${passadas().map((r) => html`<li key=${r.id}><button type="button" onClick=${() => abrir('pergunta', { id: r.id })}><span class="estica"><strong>${r.q}</strong><small>${maiuscula(fmt(r.dia, { day: 'numeric', month: 'long' }))}${r.de ? `, pergunta ${r.de === S.eu ? 'sua' : `de ${nome(r.de)}`}` : ''}</small></span><${Ic} n="caret-right" t=${18} /></button></li>`)}</ul></${Folha}>`;
}

/* ---------- Bilhete ---------- */
const PRONTOS = ['Cheguei bem', 'Já comeu?', 'Tô pensando em você', 'Me liga quando puder'];
export function FolhaBilhete() {
  const [t, por, limpar] = usePendente('bilhete', ''), deixar = async (texto) => { if (await dados.deixarBilhete(texto)) { limpar(); fechar(); avisar(`Bilhete no barco. ${nome(S.outro)} vê quando abrir.`); } };
  return html`<${Folha} titulo=${`Bilhete pra ${nome(S.outro)}`}>
    <div class="bilhete-novo" style=${tinta(S.eu)}><${Papel} valor=${t} aoMudar=${por} limite=${140} altura=${84} rotulo="Seu bilhete" dica="Escreva aqui…" /></div>
    ${t.trim() ? html`<${BotaoSalvar} fazer=${() => deixar(t.trim())}>Deixar no barco</${BotaoSalvar}>` : html`<div class="fichas">${PRONTOS.map((p) => html`<button type="button" class="ficha" onClick=${() => por(p)}>${p}</button>`)}</div>`}
    ${S.falas.length > 0 && html`<h3 class="sub">Últimos bilhetes</h3><div class="dialogo">${S.falas.slice(0, 30).map((f) => html`<div key=${f.id} class=${`balao ${f.de === S.eu ? 'eu' : ''}`} style=${tinta(f.de)}><${Mao} lado=${f.de}>${f.texto}</${Mao}><span class="de">${quandoFoi(f.em)}${f.de === S.eu ? html`${f.amei && html`<span class="amou"><${Ic} n="heart" t=${14} />${nome(S.outro)} amou</span>`}<button type="button" class="mini" aria-label="Apagar bilhete" onClick=${() => dados.apagarBilhete(f)}><${Ic} n="trash" t=${17} /></button>` : html`<button type="button" class=${`mini amei ${f.amei ? 'on' : ''}`} aria-pressed=${String(!!f.amei)} onClick=${() => dados.amarBilhete(f)}><${Ic} n="heart" t=${19} />Amei</button>`}</span></div>`)}</div>`}
  </${Folha}>`;
}

/* ---------- Datas ---------- */
export function FolhaDatas() {
  const p = principal(), c = contador(p, S.dia), prox = vemAi().slice(0, 6);
  return html`<${Folha} titulo="Datas" rodape=${html`<button type="button" class="bt forte largo" onClick=${() => abrir('data')}>Guardar uma data</button>`}>
    ${c && html`<button type="button" class="contador" onClick=${() => abrir('data', { id: p.id })}><b>${c.n}</b><span>${c.n === 1 ? 'dia' : 'dias'} ${c.texto}</span><small>${maiuscula(fmt(p.data, { day: 'numeric', month: 'long', year: 'numeric' }))}</small></button>`}
    ${prox.length > 0 && html`<h3 class="sub">Vem aí</h3><ul class="vem">${prox.map((x) => html`<li><span class="quanto">${x.n === 0 ? 'Hoje' : html`<b>${x.n}</b>${x.n === 1 ? 'dia' : 'dias'}`}</span><span><strong>${x.titulo}</strong><small>${x.sub}</small></span></li>`)}</ul>`}
    ${S.datas.length > 1 && html`<h3 class="sub">Guardadas</h3><ul class="lista">${S.datas.filter((d) => d.id !== p?.id).map((d) => html`<li><button type="button" onClick=${() => abrir('data', { id: d.id })}><span class="estica"><strong>${d.titulo}</strong><small>${fmt(d.data, { day: 'numeric', month: 'long', year: 'numeric' })}</small></span><${Ic} n="pencil-simple" t=${18} /></button></li>`)}</ul>`}
    ${!S.pessoas[S.eu]?.niver && html`<button type="button" class="link" onClick=${() => abrir('perfil')}>Colocar meu aniversário</button>`}
  </${Folha}>`;
}
export function FolhaData({ id }) {
  const d = S.datas.find((x) => x.id === id), ehDoContador = !!d && d.id === principal()?.id, conheceram = d?.id === 'conhecemos';
  const [titulo, porTitulo] = useState(d?.titulo || ''), [data, porData] = useState(d?.data || ''), [repete, porRepete] = useState(d?.repete !== false);
  return html`<${Folha} titulo=${conheceram ? 'O dia em que tudo começou' : d ? 'Mudar a data' : 'Guardar uma data'} rodape=${html`<${BotaoSalvar} parado=${!titulo.trim() || !data} fazer=${async () => { if (await dados.salvarData({ ...(d || {}), titulo: titulo.trim(), data, repete })) seguir('datas'); }}>Salvar</${BotaoSalvar}>`}>
    ${!conheceram && html`<${Campo} rot="O que é?"><input class="entrada" maxlength="60" value=${titulo} placeholder="Show, viagem, formatura" onInput=${(e) => porTitulo(e.target.value)} /></${Campo}>`}
    <${Campo} rot=${conheceram ? 'Quando vocês se conheceram?' : 'Quando?'}><input class=${`entrada ${data ? '' : 'vazia'}`} type="date" value=${data} max=${conheceram ? hoje() : undefined} onInput=${(e) => porData(e.target.value)} /></${Campo}>
    ${!conheceram && html`<button type="button" class="chave" role="switch" aria-checked=${String(repete)} onClick=${() => porRepete(!repete)}><span class="estica">Lembrar todo ano</span><i /></button>`}
    <div class="linha-links">${d && !ehDoContador && html`<button type="button" class="link" onClick=${async () => { if (await dados.usarNoContador(d.id)) seguir('datas'); }}>Usar no contador</button>`}${d && !ehDoContador && !conheceram && html`<button type="button" class="link" onClick=${() => { dados.apagarData(d); abrir('datas'); }}>Apagar</button>`}</div>
  </${Folha}>`;
}
