/* Cuidar: cada hábito feito é uma remada até a ilha do prêmio. Toda segunda o rio recomeça. */
import { html, useState } from '../../externo/preact.js';
import { S, abrir, avisar, fechar, nome, pessoa } from '../nucleo/estado.js';
import { entre, fmt, plural, segunda, somaDias } from '../nucleo/datas.js';
import { climaDoDia } from '../dominio/climas.js';
import { ICONES, PREMIOS, PRONTOS, contas, feitos } from '../dominio/habitos.js';
import * as dados from '../dados/cantinho.js';
import { Barco } from '../desenho/barco.js';
import { Onda } from '../desenho/cena.js';
import { Ilha } from '../desenho/objetos.js';
import { Ic } from '../desenho/icones.js';
import { BotaoSalvar, Campo, Folha, Opcoes, Rosto, tinta, usePendente } from '../pecas/pecas.js';
import { Lugar } from '../pecas/lugar.js';

const semana = () => segunda(S.dia), indice = () => entre(semana(), S.dia);
const premioDe = (sem) => S.semanas[sem]?.premio ?? S.semanas[Object.keys(S.semanas).filter((k) => k < sem).sort().pop()]?.premio ?? '';
const marcado = (lado, id, i) => !!S.remadas[`${semana()}~${lado}`]?.m?.[id]?.[i];

export function Cuidar() {
  const sem = semana(), hj = indice(), c = contas(S.habitos, S.remadas, sem), premio = premioDe(sem), clima = (l) => climaDoDia(S.climas[l], S.dia)?.id;
  const marcar = (h) => { const fez = dados.remar(h.id, hj, sem), d = contas(S.habitos, S.remadas, sem); if (fez && d.chegou && !c.chegou) avisar(premio ? `Chegaram! Prêmio liberado: ${premio}.` : 'Chegaram na ilha!'); };
  const rio = html`<button class="rio" onClick=${() => abrir('premio')} aria-label=${c.total ? `${c.fez} de ${c.marca} remadas até a ilha. Ver o prêmio` : 'Escolher o prêmio'}>
    <${Ilha} chegou=${c.chegou} /><div class="navega" style=${`--x:${c.caminho}`}><${Barco} a=${pessoa('a')} b=${pessoa('b')} climaA=${clima('a')} climaB=${clima('b')} /></div><${Onda} classe="r1" passo=${54} alto=${12} /></button>`;
  return html`<${Lugar} nome="Cuidar" classe="cuidar" topo=${rio} pe=${html`<button class="bt forte grande" onClick=${() => abrir('habitoForm')}><${Ic} n="plus" />Novo hábito</button>`}>
    ${S.habitos.length > 0 && html`<button class="premio" onClick=${() => abrir('premio')}><${Ic} n="gift" t=${30} /><span class="estica"><strong>${premio || 'Escolham um prêmio'}</strong><small>${c.chegou ? 'Vocês chegaram na ilha!' : `${c.marca - c.fez === 1 ? 'Falta 1 remada' : `Faltam ${c.marca - c.fez} remadas`} até a ilha`}</small></span></button>`}
    ${S.habitos.map((h) => { const n = feitos(S.remadas, sem, S.eu, h.id), fiz = marcado(S.eu, h.id, hj), ela = marcado(S.outro, h.id, hj); return html`<article key=${h.id} class=${`habito ${fiz ? 'fiz' : ''}`} style=${tinta(S.eu)}>
      <button class="abre" onClick=${() => abrir('habito', { id: h.id })}><${Ic} n=${h.icone} t=${30} /><span class="estica"><strong>${h.nome}</strong><span class="pontos" aria-label=${`Você fez ${n} de ${h.vezes} nesta semana`}>${Array.from({ length: Math.max(h.vezes, n) }, (_, i) => html`<i class=${i < n ? 'on' : ''} />`)}</span></span>${ela && html`<span class="dela" title=${`${nome(S.outro)} fez hoje`}><${Rosto} p=${pessoa(S.outro)} clima="sol" t=${32} /><span class="so-leitor">${nome(S.outro)} fez hoje</span></span>`}</button>
      <button class="fazer" aria-pressed=${String(fiz)} aria-label=${`${h.nome}, hoje`} onClick=${() => marcar(h)}><${Ic} n="check" t=${28} /></button></article>`; })}
    ${S.pronto.habitos && !S.habitos.length && html`<div class="vazio papel-solto"><h2>Remem juntos até o prêmio</h2><p>Comecem com dois ou três. Cada um marca o seu.</p><div class="fichas">${PRONTOS.slice(0, 6).map((h) => html`<button class="ficha" onClick=${() => dados.salvarHabito({ nome: h[0], icone: h[1], vezes: h[2] })}><${Ic} n=${h[1]} t=${20} />${h[0]}</button>`)}</div></div>`}
  </${Lugar}>`;
}

export function FolhaHabito({ id }) {
  const h = S.habitos.find((x) => x.id === id), sem = semana(), hj = indice();
  if (!h) return null;
  return html`<${Folha} titulo=${h.nome}>
    <p class="centro fraca">${plural(h.vezes, 'vez', 'vezes')} por semana, cada um</p>
    ${[S.eu, S.outro].filter((l) => pessoa(l)).map((l) => html`<div class="semana" style=${tinta(l)}><span class="quem"><${Rosto} p=${pessoa(l)} t=${36} />${l === S.eu ? 'Você' : nome(l)}</span><div>${Array.from({ length: 7 }, (_, i) => { const on = marcado(l, id, i), d = fmt(somaDias(sem, i), { weekday: 'long' }); return html`<button type="button" class=${i === hj ? 'hoje' : ''} aria-pressed=${String(on)} disabled=${l !== S.eu || i > hj} aria-label=${d} onClick=${() => dados.remar(id, i, sem)}><small>${'STQQSSD'[i]}</small><i>${on && html`<${Ic} n="check" t=${16} />`}</i></button>`; })}</div></div>`)}
    <div class="linha-links"><button type="button" class="link" onClick=${() => abrir('habitoForm', { id })}>Editar</button><button type="button" class="link" onClick=${() => { dados.tirarHabito(h); fechar(); }}>Tirar da lista</button></div>
  </${Folha}>`;
}

export function FolhaHabitoForm({ id }) {
  const h = S.habitos.find((x) => x.id === id), [nomeH, porNome, limpar] = usePendente(`habito${id || ''}`, h?.nome || ''), [vezes, porVezes] = useState(h?.vezes || 3), [icone, porIcone] = useState(h?.icone || 'heart');
  const livres = PRONTOS.filter((p) => !S.habitos.some((x) => x.nome === p[0])).slice(0, 5);
  const salvar = async () => { if (await dados.salvarHabito({ ...(h || {}), nome: nomeH.trim(), vezes, icone })) { limpar(); fechar(); } };
  return html`<${Folha} titulo=${h ? 'Editar hábito' : 'Novo hábito'} rodape=${html`<${BotaoSalvar} parado=${!nomeH.trim()} fazer=${salvar}>Salvar</${BotaoSalvar}>`}>
    <${Campo} rot="O que vocês vão fazer?"><input class="entrada" maxlength="50" value=${nomeH} onInput=${(e) => porNome(e.target.value)} /></${Campo}>
    ${!h && !nomeH && html`<div class="fichas">${livres.map((p) => html`<button type="button" class="ficha" onClick=${() => { porNome(p[0]); porIcone(p[1]); porVezes(p[2]); }}><${Ic} n=${p[1]} t=${20} />${p[0]}</button>`)}</div>`}
    <div class="campo"><span class="rot">Quantas vezes por semana, cada um?</span><div class="passador"><button type="button" class="redondo" aria-label="Menos" disabled=${vezes <= 1} onClick=${() => porVezes(vezes - 1)}><${Ic} n="minus" /></button><b aria-live="polite">${vezes}</b><button type="button" class="redondo" aria-label="Mais" disabled=${vezes >= 7} onClick=${() => porVezes(vezes + 1)}><${Ic} n="plus" /></button></div></div>
    <${Opcoes} rot="Desenho" valor=${icone} aoMudar=${porIcone} classe="desenhos" opcoes=${ICONES.map(([i, n]) => [i, html`<${Ic} n=${i} t=${28} />`, n])} />
  </${Folha}>`;
}

export function FolhaPremio() {
  const sem = semana(), [t, por] = useState(premioDe(sem)), antigas = [...new Set(Object.values(S.remadas).map((r) => r.semana))].filter((k) => k < sem).sort().slice(-5);
  return html`<${Folha} titulo="Prêmio da semana" rodape=${html`<${BotaoSalvar} parado=${t.trim() === premioDe(sem)} fazer=${async () => { if (await dados.salvarPremio(t.trim(), sem)) fechar(); }}>Salvar</${BotaoSalvar}>`}>
    <${Campo} rot="O que espera vocês na ilha?"><input class="entrada" maxlength="60" value=${t} onInput=${(e) => por(e.target.value)} /></${Campo}>
    <div class="fichas">${PREMIOS.map((p) => html`<button type="button" class="ficha" aria-pressed=${String(p === t)} onClick=${() => por(p)}>${p}</button>`)}</div>
    <p class="fraca peq">Pra chegar, basta fazer 80% do combinado. Toda segunda começa de novo.</p>
    ${antigas.length > 0 && S.habitos.length > 0 && html`<h3 class="sub">Semanas passadas</h3><ul class="passadas">${antigas.map((k) => { const c = contas(S.habitos, S.remadas, k); return html`<li class=${c.chegou ? 'chegou' : ''}><strong>${c.fez}</strong><i style=${`height:${Math.max(6, c.caminho * 70)}px`} /><small>${fmt(k, { day: '2-digit', month: '2-digit' })}</small></li>`; })}</ul>`}
  </${Folha}>`;
}
