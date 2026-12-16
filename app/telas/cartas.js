/* Cartas: garrafas na areia, fechadas até o momento ou a data. */
import { html, useEffect, useState } from '../../externo/preact.js';
import { S, abrir, avisar, fechar, nome } from '../nucleo/estado.js';
import { entre, iso, plural, porExtenso, somaDias } from '../nucleo/datas.js';
import { BOAS_VINDAS, MOMENTOS, ordenar, rotulo, trancada } from '../dominio/cartas.js';
import * as dados from '../dados/cantinho.js';
import { Garrafa } from '../desenho/objetos.js';
import { Ic } from '../desenho/icones.js';
import { BotaoSalvar, Campo, Folha, Mao, Opcoes, Papel, corP, usePendente } from '../pecas/pecas.js';
import { Lugar } from '../pecas/lugar.js';
import { useTexto } from './hoje.js';

const faltam = (c) => { const n = entre(S.dia, c.abreEm); return `${n === 1 ? 'Falta' : 'Faltam'} ${plural(n, 'dia', 'dias')}`; };
const diaDe = (t) => porExtenso(iso(new Date(t)));
const Item = ({ c, sub, pronta }) => html`<button class=${`garrafa-item ${pronta ? 'pronta' : ''}`} onClick=${() => abrir('carta', { id: c.id })}><${Garrafa} cor=${corP(c.de).id} estado=${c.abertaEm ? 'aberta' : trancada(c, S.dia) ? 'trancada' : 'fechada'} /><strong>${rotulo(c)}</strong>${pronta ? html`<small class="etiqueta-pronta">Pronta pra abrir</small>` : html`<small>${sub}</small>`}</button>`;

export function Cartas() {
  const pra = ordenar(S.cartas.filter((c) => c.de !== S.eu)), minhas = ordenar(S.cartas.filter((c) => c.de === S.eu)), o = nome(S.outro);
  return html`<${Lugar} nome="Cartas" classe="cartas" pe=${html`<button class="bt forte grande" onClick=${() => abrir('cartaForm', {})}><${Ic} n="pencil-simple" t=${22} />Escrever uma carta</button>`}>
    ${S.pronto.cartas && !S.cartas.length && !S.rascunhos.length && html`<div class="vazio"><${Garrafa} cor=${corP(S.eu).id} estado="fechada" /><h2>Uma carta pra hora certa</h2><p>Ela fica fechada até uma saudade, um dia ruim ou uma data.</p></div>`}
    ${pra.length > 0 && html`<section><h2 class="faixa">Pra você</h2><div class="praia">${pra.map((c) => { const pronta = !c.abertaEm && !trancada(c, S.dia); return html`<${Item} key=${c.id} c=${c} pronta=${pronta} sub=${c.abertaEm ? `Aberta em ${diaDe(c.abertaEm)}` : faltam(c)} />`; })}</div></section>`}
    ${(minhas.length > 0 || S.rascunhos.length > 0) && html`<section><h2 class="faixa">Que você escreveu</h2>${S.rascunhos.length > 0 && html`<ul class="lista papel-solto">${S.rascunhos.map((r) => html`<li key=${r.id}><button onClick=${() => abrir('cartaForm', { rascunho: r.id })}><${Ic} n="note-pencil" t=${24} c="cor" /><span class="estica"><strong>${r.texto.slice(0, 44) || 'Rascunho'}</strong><small>Rascunho, só você vê</small></span><${Ic} n="caret-right" t=${18} /></button></li>`)}</ul>`}<div class="praia">${minhas.map((c) => html`<${Item} key=${c.id} c=${c} sub=${c.abertaEm ? `${o} abriu em ${diaDe(c.abertaEm)}` : 'Ainda fechada'} />`)}</div></section>`}
  </${Lugar}>`;
}

export function FolhaCarta({ id }) {
  const c = S.cartas.find((x) => x.id === id), [abrindo, porAbrindo] = useState(false);
  const minhaFechada = c && c.de === S.eu && !c.abertaEm;
  useEffect(() => { if (minhaFechada) abrir('cartaForm', { id }); else if (c?.abertaEm) abrir('ler', { id }); }, [id, !!c?.abertaEm]);
  if (!c || minhaFechada || c.abertaEm) return null;
  const presa = trancada(c, S.dia);
  const abrirAgora = async () => {
    porAbrindo(true);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) await new Promise((r) => setTimeout(r, 420));
    await dados.abrirCarta(c);
  };
  return html`<${Folha} titulo=${`Carta de ${nome(c.de)}`} rodape=${!presa && html`<${BotaoSalvar} fazer=${abrirAgora}>Abrir agora</${BotaoSalvar}><button type="button" class="bt largo" disabled=${abrindo} onClick=${fechar}>Guardar pra depois</button>`}>
    <div class=${`vitrine garrafao ${abrindo ? 'abrindo' : ''}`}><${Garrafa} cor=${corP(c.de).id} estado=${presa ? 'trancada' : abrindo ? 'aberta' : 'fechada'} /><h3>${rotulo(c)}</h3><p class="fraca">${presa ? `${faltam(c)}.` : `${c.quando ? 'É esse o momento? ' : ''}Depois de aberta, não fecha mais.`}</p></div>
  </${Folha}>`;
}

/** A carta aberta, em tela cheia. */
export function Leitura({ id, depois }) {
  const c = S.cartas.find((x) => x.id === id), lido = useTexto(`cartas/${id}/textos/carta`), texto = lido === undefined ? undefined : lido?.texto ?? null;
  if (!c) return null;
  return html`<${Folha} titulo=${rotulo(c)} classe="leitura" aoFechar=${depois || fechar} rodape=${depois ? html`<button type="button" class="bt forte largo" onClick=${depois}>Entrar no barco</button>` : c.de !== S.eu && html`<button type="button" class="bt forte largo" onClick=${() => abrir('bilhete')}>Responder com um bilhete</button>`}>
    <article class="carta-aberta">${texto === undefined ? html`<p class="fraca">Abrindo…</p>` : texto === null ? html`<p>Não deu pra ler agora. Confira a internet e tente de novo.</p>` : html`<${Mao} lado=${c.de}>${texto}</${Mao}><${Mao} lado=${c.de} classe="assina">${nome(c.de)}</${Mao}>`}</article>
  </${Folha}>`;
}

export function FolhaCartaForm({ id, rascunho, boasVindas }) {
  const c = S.cartas.find((x) => x.id === id), r = S.rascunhos.find((x) => x.id === rascunho), bv = boasVindas || id === BOAS_VINDAS || r?.destino === BOAS_VINDAS, o = nome(S.outro), chave = `carta${id || rascunho || (bv ? BOAS_VINDAS : '')}`;
  const base = r || c || {}, [t, por, limpar] = usePendente(chave, r?.texto || ''), [modo, porModo] = useState(base.abreEm ? 'data' : 'momento'), [quando, porQuando] = useState(base.quando || ''), [abreEm, porAbreEm] = useState(base.abreEm || '');
  useEffect(() => { if (c && !t) dados.lerTexto(`cartas/${id}/textos/carta`).then((x) => x?.texto && por(x.texto)); }, [id]);
  const d = () => ({ texto: t.trim(), quando: bv ? '' : modo === 'momento' ? quando.trim() : '', abreEm: !bv && modo === 'data' ? abreEm : null });
  const entregar = async () => { if (await dados.entregarCarta({ ...d(), id: bv ? BOAS_VINDAS : id, em: c?.em, rascunho })) { limpar(); fechar(); avisar('Carta na garrafa, fechada.'); } };
  return html`<${Folha} titulo=${bv ? 'Carta de boas-vindas' : `Carta pra ${o}`} rodape=${html`<${BotaoSalvar} parado=${!t.trim() || (!bv && modo === 'data' && !abreEm)} fazer=${entregar}>Colocar na garrafa</${BotaoSalvar}>`}>
    ${bv && html`<p class="fraca centro">É a primeira coisa que ${o} vai ver ao entrar.</p>`}
    <${Papel} valor=${t} aoMudar=${por} limite=${6000} altura=${170} rotulo="A carta" dica=${`${o}, …`} />
    ${!bv && html`<${Opcoes} rot="Quando pode abrir?" valor=${modo} aoMudar=${porModo} opcoes=${[['momento', 'Num momento'], ['data', 'Numa data']]} />
      ${modo === 'momento' ? html`<div class="fichas">${MOMENTOS.map((m) => html`<button type="button" class="ficha" aria-pressed=${String(m === quando)} onClick=${() => porQuando(m === quando ? '' : m)}>${m}</button>`)}</div><${Campo} rot="Abre quando…"><input class="entrada" maxlength="60" value=${quando} placeholder="ou escreva outro momento" onInput=${(e) => porQuando(e.target.value)} /></${Campo}>` : html`<${Campo} rot="Só abre em" ajuda="Antes desse dia, não abre mesmo."><input class=${`entrada ${abreEm ? '' : 'vazia'}`} type="date" min=${somaDias(S.dia, 1)} value=${abreEm} onInput=${(e) => porAbreEm(e.target.value)} /></${Campo}>`}`}
    <div class="linha-links">${t.trim() && !c && html`<button type="button" class="link" onClick=${async () => { if (await dados.guardarRascunho({ id: rascunho, ...d(), destino: bv ? BOAS_VINDAS : '' })) { limpar(); fechar(); avisar('Rascunho guardado. Só você vê.'); } }}>Guardar rascunho</button>`}${(r || c) && html`<button type="button" class="link" onClick=${() => { if (r) dados.apagarRascunho(r); else dados.apagarCarta(c); limpar(); fechar(); }}>Apagar</button>`}</div>
  </${Folha}>`;
}
