/* Entrada: primeiro a pessoa se vê no barco, depois cria a conta. */
import { html, useEffect, useRef, useState } from '../../externo/preact.js';
import { S, abrir, avisar, mudar } from '../nucleo/estado.js';
import { hoje } from '../nucleo/datas.js';
import * as dados from '../dados/cantinho.js';
import { Ic } from '../desenho/icones.js';
import { Lua } from '../desenho/lua.js';
import { BordaOnda, BotaoSalvar, Campo, useAltura } from '../pecas/pecas.js';
import { Montar, PADRAO } from '../pecas/montar.js';
import { Cena } from './hoje.js';

const ERROS = {
  'auth/email-already-in-use': 'Esse e-mail já tem conta. Toque em “Já tenho conta”.', 'auth/invalid-email': 'Confira o e-mail.', 'auth/weak-password': 'A senha precisa de pelo menos 6 letras ou números.',
  'auth/invalid-credential': 'E-mail ou senha não conferem.', 'auth/wrong-password': 'E-mail ou senha não conferem.', 'auth/user-not-found': 'E-mail ou senha não conferem.', 'auth/too-many-requests': 'Muitas tentativas. Espere uns minutos.',
  'auth/network-request-failed': 'Sem internet agora.', 'auth/operation-not-allowed': 'Falta ligar “E-mail/senha” no Firebase. Está no guia, passo 3.', 'auth/configuration-not-found': 'Falta ligar a autenticação no Firebase. Está no guia, passo 3.',
  'auth/admin-restricted-operation': 'O cadastro está fechado no Firebase. Está no guia, passo 8.', 'permission-denied': 'O Firebase não deixou. Confira as regras, passo 5 do guia.', 'auth/api-key-not-valid.-please-pass-a-valid-api-key.': 'A chave em configuracao.js não confere.',
};
const contarErro = (e) => { console.error(e); avisar(ERROS[e?.code] || 'Não deu certo. Tente de novo.'); };
const CONVITE = 'cantinho-convite';
export function lerConviteDoLink() {
  const m = /[#&]convite=([a-z0-9]{12})/.exec(location.hash);
  try { if (m) { localStorage.setItem(CONVITE, m[1]); history.replaceState(null, '', location.pathname + location.search); } return m?.[1] || localStorage.getItem(CONVITE); } catch { return m?.[1] || null; }
}
const esquecerConvite = () => { try { localStorage.removeItem(CONVITE); } catch { /* tudo bem */ } mudar({ convite: null }); };

/* O que a pessoa já preencheu não se perde se algo falhar no meio. A senha não fica guardada. */
const NADA = { eu: PADRAO, par: { nome: '', desde: '' }, email: '', convite: null };
const feito = { ...NADA };
const useFeito = (k) => { const [v, por] = useState(feito[k]); return [v, (n) => { feito[k] = typeof n === 'function' ? n(feito[k]) : n; por(feito[k]); }]; };

export function Entrada() {
  const [passo, ir] = useState('inicio'), [eu, porEu] = useFeito('eu'), [par, porPar] = useFeito('par'), [email, porEmail] = useFeito('email'), [senha, porSenha] = useState(''), [ver, porVer] = useState(false), [convite, porConvite] = useState(null), [buscando, porBuscando] = useState(!!S.convite);
  useEffect(() => {
    if (!S.convite) return;
    porBuscando(true);
    dados.lerConvite(S.convite).then((c) => { if (c) { porConvite(c); if (feito.convite !== S.convite) { Object.assign(feito, NADA, { convite: S.convite }); porEmail(''); porSenha(''); porEu({ ...PADRAO, nome: c.para || '', cor: c.cor === 'pitaya' ? 'lago' : 'pitaya', visual: { ...PADRAO.visual, cabelo: 'ondulado' } }); } ir('convidado'); } else { avisar('Esse convite já foi usado ou mudou. Peça um link novo.'); esquecerConvite(); } }, contarErro).finally(() => porBuscando(false));
  }, [S.convite]);
  const raiz = useRef(null), pe = useRef(null);
  useAltura(raiz, pe, '--painel', passo);
  const limpo = () => ({ ...eu, nome: eu.nome.trim() });
  /* Com a conta pronta: entra no barco de quem convidou ou cria um novo. */
  const embarcar = async (uid) => {
    if (convite) { await dados.entrarNoBarco(uid, S.convite, convite, limpo()); esquecerConvite(); return; }
    await dados.criarBarco(uid, { eu: limpo(), reservado: par.nome.trim(), desde: par.desde });
    setTimeout(() => S.fase === 'dentro' && !S.folha && abrir('convite'), 900);
  };
  const criar = async () => {
    S.embarcando = true;
    try {
      await embarcar(S.uid || (await dados.conta.criar(email.trim(), senha)).uid);
      Object.assign(feito, NADA);
      for (let i = 0; i < 50 && S.fase !== 'dentro'; i++) await new Promise((r) => setTimeout(r, 100));
    } catch (e) { contarErro(e); }
    mudar({ embarcando: false });
  };
  const entrar = async () => { try { await dados.conta.entrar(email.trim(), senha); } catch (e) { contarErro(e); } };
  const esqueci = async () => { if (!email.trim()) return avisar('Escreva o seu e-mail primeiro.'); try { await dados.conta.esqueci(email.trim()); avisar('Mandamos um e-mail com o link. Olhe também no spam.'); } catch (e) { contarErro(e); } return undefined; };
  /* Entrou na conta, mas ainda não tem barco. */
  useEffect(() => { if (S.fase === 'semBarco' && passo === 'entrar') ir('eu'); }, [S.fase]);
  const depoisDeMim = () => (convite ? (S.uid ? criar() : ir('conta')) : ir('par')), depoisDoPar = () => (S.uid ? criar() : ir('conta'));
  const mostraEu = ['eu', 'par', 'conta'].includes(passo), deFora = convite ? { nome: convite.nome, cor: convite.cor, visual: convite.visual } : null;
  const a = convite ? deFora : mostraEu ? eu : null, b = convite ? (mostraEu ? eu : null) : null, voltar = { eu: convite ? 'convidado' : 'inicio', par: 'eu', conta: convite ? 'eu' : 'par', entrar: convite ? 'convidado' : 'inicio' }[passo];
  const contas = html`<${Campo} rot="E-mail"><input class="entrada" type="email" name="email" autocomplete="email" inputmode="email" autocapitalize="off" value=${email} onInput=${(e) => porEmail(e.target.value)} /></${Campo}>
    <div class="campo"><label class="rot" for="senha">Senha</label><div class="com-botao"><input id="senha" class="entrada" type=${ver ? 'text' : 'password'} name="password" autocomplete=${passo === 'conta' ? 'new-password' : 'current-password'} value=${senha} onInput=${(e) => porSenha(e.target.value)} /><button type="button" class="redondo" aria-label=${ver ? 'Esconder a senha' : 'Mostrar a senha'} onClick=${() => porVer(!ver)}><${Ic} n=${ver ? 'eye-slash' : 'eye'} t=${22} /></button></div></div>`;
  return html`<section ref=${raiz} class=${`entrada-app p-${passo}`}>
    <${Cena} a=${a} b=${b} reserva=${convite ? (mostraEu ? '' : convite.para) : par.nome.trim()} climaA=${convite ? 'brisa' : null} climaB=${null} gestos=${{ a: convite ? { oi: true } : {}, b: {}, maos: false }} astro=${html`<i class="astro"><${Lua} /></i>`} />
    ${voltar && html`<button class="redondo voltar" aria-label="Voltar" onClick=${() => ir(voltar)}><${Ic} n="caret-left" /></button>`}
    ${passo === 'inicio' && html`<div class="capa" ref=${pe}><h1>Nosso Cantinho</h1><p>Um barco só de vocês dois.</p><div class="pilha">${buscando ? html`<p>Procurando o convite…</p>` : html`<button class="bt forte grande" onClick=${() => ir('eu')}>Começar</button>${!S.uid && html`<button class="bt agua" onClick=${() => ir('entrar')}>Já tenho conta</button>`}`}</div></div>`}
    ${passo === 'convidado' && html`<div class="capa" ref=${pe}><h1>${convite.nome} guardou um lugar pra você</h1><div class="pilha"><button class="bt forte grande" onClick=${() => ir('eu')}>Entrar no barco</button>${!S.uid && html`<button class="bt agua" onClick=${() => ir('entrar')}>Já tenho conta</button>`}</div></div>`}
    ${passo === 'eu' && html`<form class="ficha-papel" ref=${pe} onSubmit=${(e) => { e.preventDefault(); if (eu.nome.trim()) depoisDeMim(); }}><${BordaOnda} /><h2>Quem é você?</h2><input class="entrada nome" maxlength="14" placeholder="Seu nome ou apelido" aria-label="Seu nome ou apelido" autocomplete="off" value=${eu.nome} onInput=${(e) => porEu({ ...eu, nome: e.target.value })} /><${Montar} v=${eu} aoMudar=${porEu} /><button class="bt forte largo" disabled=${!eu.nome.trim()}>Continuar</button></form>`}
    ${passo === 'par' && html`<form class="ficha-papel" ref=${pe} onSubmit=${(e) => { e.preventDefault(); if (par.nome.trim() && par.desde) depoisDoPar(); }}><${BordaOnda} /><h2>Quem vem com você?</h2><input class="entrada nome" maxlength="14" placeholder="Nome ou apelido" aria-label="Nome ou apelido" autocomplete="off" value=${par.nome} onInput=${(e) => porPar({ ...par, nome: e.target.value })} /><${Campo} rot="Quando vocês se conheceram?"><input class=${`entrada ${par.desde ? '' : 'vazia'}`} type="date" max=${hoje()} value=${par.desde} onInput=${(e) => porPar({ ...par, desde: e.target.value })} /></${Campo}><button class="bt forte largo" disabled=${!par.nome.trim() || !par.desde}>Continuar</button></form>`}
    ${passo === 'conta' && html`<form class="ficha-papel" ref=${pe} onSubmit=${(e) => e.preventDefault()}><${BordaOnda} /><h2>Pra guardar o barco</h2>${dados.emTeste() && html`<p class="fraca peq">Teste: pode inventar o e-mail e a senha. Nada sai deste aparelho.</p>`}${contas}<${BotaoSalvar} parado=${!/.+@.+\..+/.test(email) || senha.length < 6} fazer=${criar}>Criar conta</${BotaoSalvar}><p class="fraca peq centro">Senha com 6 letras ou números, no mínimo.</p></form>`}
    ${passo === 'entrar' && html`<form class="ficha-papel" ref=${pe} onSubmit=${(e) => e.preventDefault()}><${BordaOnda} /><h2>Que bom te ver</h2>${contas}<${BotaoSalvar} parado=${!email || !senha} fazer=${entrar}>Entrar</${BotaoSalvar}><div class="linha-links"><button type="button" class="link" onClick=${esqueci}>Esqueci a senha</button></div></form>`}
  </section>`;
}
