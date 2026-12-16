/* Ajustes: quem está no barco, convite, atalho na tela do celular e sair. */
import { html, useState } from '../../externo/preact.js';
import { S, abrir, avisar, fechar, mudar, nome, pessoa } from '../nucleo/estado.js';
import * as dados from '../dados/cantinho.js';
import { Barco } from '../desenho/barco.js';
import { corDe } from '../desenho/cores.js';
import { Onda } from '../desenho/cena.js';
import { Ic } from '../desenho/icones.js';
import { BotaoSalvar, Campo, Folha, Rosto } from '../pecas/pecas.js';
import { Montar, PADRAO } from '../pecas/montar.js';

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const diaMes = (n) => (n ? `${+n.slice(3)} de ${MESES[+n.slice(0, 2) - 1]}` : 'Sem aniversário');

export function FolhaAjustes() {
  const o = pessoa(S.outro), [baixando, porBaixando] = useState(false);
  const baixar = async () => {
    porBaixando(true);
    try { await dados.exportarTudo(); avisar('Cópia guardada no aparelho.'); } catch { avisar('Não deu pra baixar agora.'); } finally { porBaixando(false); }
  };
  return html`<${Folha} titulo="Ajustes"><ul class="lista grande">
    <li><button type="button" onClick=${() => abrir('perfil')}><${Rosto} p=${pessoa(S.eu)} t=${52} /><span class="estica"><strong>${nome(S.eu)}</strong><small>${diaMes(pessoa(S.eu)?.niver)}</small></span><${Ic} n="pencil-simple" t=${20} /></button></li>
    ${o ? html`<li><div><${Rosto} p=${o} t=${52} /><span class="estica"><strong>${o.nome}</strong><small>${diaMes(o.niver)}</small></span></div></li>` : html`<li><button type="button" onClick=${() => abrir('convite')}><${Ic} n="paper-plane-tilt" t=${26} c="cor" /><span class="estica"><strong>Convidar ${nome(S.outro)}</strong></span><${Ic} n="caret-right" t=${18} /></button></li>`}
    <li><button type="button" onClick=${() => abrir('nomeBarco')}><${Barquinho} /><span class="estica"><strong>Nome do barco</strong><small>${S.barco?.nome || 'Ainda sem nome'}</small></span><${Ic} n="pencil-simple" t=${20} /></button></li>
    <li><button type="button" onClick=${() => abrir('instalar')}><${Ic} n="device-mobile" t=${26} c="cor" /><span class="estica"><strong>Colocar na tela do celular</strong></span><${Ic} n="caret-right" t=${18} /></button></li>
    <li><button type="button" disabled=${baixando} onClick=${baixar}><${Ic} n="download-simple" t=${26} c="cor" /><span class="estica"><strong>${baixando ? 'Preparando a cópia…' : 'Guardar uma cópia'}</strong><small>Baixar memórias, cartas e planos</small></span><${Ic} n="caret-right" t=${18} /></button></li>
    ${!dados.emTeste() && html`<li><button type="button" onClick=${() => { fechar(); dados.conta.sair(); }}><${Ic} n="sign-out" t=${26} c="cor" /><span class="estica"><strong>Sair</strong><small>${S.email}</small></span></button></li>`}
  </ul></${Folha}>`;
}

/* O barquinho de duas cores, com a vela, do tamanho de um ícone. */
const Barquinho = () => { const a = corDe(S.pessoas.a?.cor), b = corDe(S.pessoas.b?.cor || 'pitaya'); return html`<svg class="barquinho-ic" viewBox="0 0 78 46" width="52" height="31" aria-hidden="true"><path d="M39 2 52 25H39z" fill="#f2e3d9" /><path d="M39 2 52 25H26z" fill="none" stroke="#a9897b" stroke-width="2" stroke-linejoin="round" /><path d="M26 25 39 2v23z" fill="#fff8f0" stroke="#a9897b" stroke-width="2" stroke-linejoin="round" /><path d="M2 18 39 26v18H14z" fill=${a.cor} /><path d="M39 26 76 18 64 44H39z" fill=${b.cor} /><path d="M2 18l37 8 37-8" fill="none" stroke="#fff8f0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" /></svg>`; };

export function FolhaNomeBarco() {
  const atual = S.barco?.nome || '', [t, porT] = useState(atual), limpo = t.trim().replace(/\s+/g, ' ');
  const salvar = async () => { if (await dados.nomearBarco(limpo)) { fechar(); avisar(limpo ? `Pronto. O barco se chama ${limpo}.` : 'Pronto. O barco ficou sem nome.'); } };
  return html`<${Folha} titulo="Nome do barco" rodape=${html`<${BotaoSalvar} parado=${limpo === atual} fazer=${salvar}>Salvar</${BotaoSalvar}>`}>
    <div class="vitrine quadro"><${Barco} a=${pessoa('a')} b=${pessoa('b')} reserva=${S.barco?.reservado} nome=${limpo} /><${Onda} passo=${50} alto=${12} /></div>
    <${Campo} rot="Como ele se chama?" ajuda="Fica pintado na vela, para os dois."><input class="entrada" maxlength="20" autocomplete="off" value=${t} placeholder="Um nome só de vocês" onInput=${(e) => porT(e.target.value)} /></${Campo}>
    ${atual && html`<div class="linha-links"><button type="button" class="link" onClick=${() => porT('')}>Tirar o nome</button></div>`}
  </${Folha}>`;
}

export function FolhaPerfil() {
  const p = pessoa(S.eu), [v, por] = useState({ ...PADRAO, ...p }), [m, d] = (v.niver || '-').split('-');
  const niver = (mm, dd) => {
    const max = mm ? new Date(2028, +mm, 0).getDate() : 31;
    const dCerto = dd && +dd > max ? String(max).padStart(2, '0') : dd;
    por({ ...v, niver: mm || dCerto ? `${mm || ''}-${dCerto || ''}` : '' });
  }, completo = !v.niver || /^\d\d-\d\d$/.test(v.niver);
  const ultimo = m ? new Date(2028, +m, 0).getDate() : 31;
  return html`<${Folha} titulo="Você" rodape=${html`<${BotaoSalvar} parado=${!v.nome.trim() || !completo} fazer=${async () => { if (await dados.salvarEu({ ...v, nome: v.nome.trim(), niver: v.niver || null })) { fechar(); avisar('Pronto.'); } }}>Salvar</${BotaoSalvar}>`}>
    <div class="previa"><${Rosto} p=${v} clima="brisa" t=${128} /></div>
    <${Montar} v=${v} aoMudar=${por} />
    <${Campo} rot="Nome ou apelido"><input class="entrada" maxlength="14" autocomplete="off" value=${v.nome} onInput=${(e) => por({ ...v, nome: e.target.value })} /></${Campo}>
    <div class="campo"><span class="rot">Aniversário</span><div class="dois"><select class="entrada" aria-label="Dia" value=${d || ''} onChange=${(e) => niver(m, e.target.value)}><option value="">Dia</option>${Array.from({ length: ultimo }, (_, i) => String(i + 1).padStart(2, '0')).map((x) => html`<option value=${x} selected=${x === d}>${+x}</option>`)}</select><select class="entrada" aria-label="Mês" value=${m || ''} onChange=${(e) => niver(e.target.value, d)}><option value="">Mês</option>${MESES.map((n, i) => { const x = String(i + 1).padStart(2, '0'); return html`<option value=${x} selected=${x === m}>${n}</option>`; })}</select></div></div>
  </${Folha}>`;
}

export function FolhaConvite() {
  const link = dados.linkDoConvite(S.barco.convite), o = nome(S.outro), eu = pessoa(S.eu), temCarta = !!dados.cartaDeBoasVindas() || S.rascunhos.some((r) => r.destino === 'boas-vindas');
  const copiar = async () => { try { await navigator.clipboard.writeText(link); avisar('Link copiado.'); } catch { avisar('Toque e segure o link para copiar.'); } };
  const mandar = async () => { if (!navigator.share) return copiar(); try { await navigator.share({ title: 'Nosso Cantinho', text: `Guardei um lugar pra você no barco, ${o}.`, url: link }); } catch { /* fechou o compartilhar */ } return undefined; };
  return html`<${Folha} titulo=${`O lugar de ${o}`} rodape=${dados.emTeste() ? html`<button type="button" class="bt forte largo" onClick=${() => { const c = S.barco.convite; fechar(); dados.conta.sair(); mudar({ convite: c }); }}>Ver como ${o} vai ver</button>` : html`<button type="button" class="bt forte largo" onClick=${mandar}><${Ic} n="paper-plane-tilt" t=${20} />Mandar o link</button>`}>
    <div class="vitrine quadro"><${Barco} a=${eu} b=${null} reserva=${o} climaA="brisa" gestos=${{ a: { oi: true }, b: {}, maos: false }} /><${Onda} passo=${50} alto=${12} /></div>
    ${dados.emTeste() ? html`<p class="centro">No teste, os dois lados ficam neste aparelho.</p>` : html`<p class="centro">Só quem tem este link entra, e só uma vez.</p><button type="button" class="link-convite" onClick=${copiar}><span>${link.replace(/^https?:\/\//, '')}</span><${Ic} n="copy" t=${20} /></button>`}
    ${!temCarta && html`<button type="button" class="bt largo" onClick=${() => abrir('cartaForm', { boasVindas: true })}>Escrever a carta de boas-vindas</button>`}
    ${!dados.emTeste() && html`<div class="linha-links"><button type="button" class="link" onClick=${dados.novoConvite}>Gerar outro link</button></div>`}
  </${Folha}>`;
}

let convidarInstalar = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); convidarInstalar = e; });
export function FolhaInstalar() {
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  return html`<${Folha} titulo="Na tela do celular" rodape=${convidarInstalar && html`<button type="button" class="bt forte largo" onClick=${() => { convidarInstalar.prompt(); convidarInstalar = null; fechar(); }}>Instalar</button>`}>
    ${ios || !convidarInstalar ? html`<ol class="passos">${(ios ? ['Abra este site no Safari.', 'Toque em Compartilhar. Se não achar, toque nos três pontos primeiro.', 'Toque em “Adicionar à Tela de Início” e depois em Adicionar.', 'Abra pelo ícone novo e entre na sua conta.'] : ['Abra este site no Chrome.', 'Toque nos três pontos.', 'Toque em “Adicionar à tela inicial” ou “Instalar app”.']).map((t) => html`<li>${t}</li>`)}</ol>` : html`<p class="centro">Vira um app, com ícone e tela cheia.</p>`}
  </${Folha}>`;
}
