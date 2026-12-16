/* Memórias: um varal de fotos. */
import { html, useEffect, useRef, useState } from '../../externo/preact.js';
import { S, abrir, avisar, fechar, mudar, nome, seguir } from '../nucleo/estado.js';
import { fmt, hoje, maiuscula } from '../nucleo/datas.js';
import { figDe, papelDe } from '../dominio/figurinhas.js';
import { MOMENTO, TIPOS, tipoDe } from '../dominio/planos.js';
import * as dados from '../dados/cantinho.js';
import { encolher } from '../dados/foto.js';
import { Coisa, Pregador } from '../desenho/objetos.js';
import { Ic } from '../desenho/icones.js';
import { BotaoSalvar, Campo, Estrelas, Folha, Mao, Opcoes, Papel, tinta, usePendente } from '../pecas/pecas.js';
import { Fig } from '../pecas/fichinha.js';
import { Lugar } from '../pecas/lugar.js';
import { useTexto } from './hoje.js';

/** A foto só é buscada quando chega perto da tela. No varal carrega a miniatura; aberta carrega inteira. */
function Foto({ m, grande }) {
  const ref = useRef(null), pronta = grande ? (dados.fotoPronta(m) || dados.miniaturaPronta(m)) : dados.miniaturaPronta(m);
  const [src, por] = useState(pronta);
  useEffect(() => {
    if (!m.foto) return undefined;
    const cheia = grande ? dados.fotoPronta(m) : dados.miniaturaPronta(m);
    if (cheia) { por(cheia); return undefined; }
    if (grande) {
      const mini = dados.miniaturaPronta(m);
      if (mini) por(mini);
    }
    let vivo = true;
    const ler = () => (grande ? dados.lerFoto(m) : dados.lerMiniatura(m)).then((s) => vivo && s && por(s)).catch(() => {});
    if (grande) { ler(); return () => { vivo = false; }; }
    const olho = new IntersectionObserver(([e]) => { if (e.isIntersecting) { olho.disconnect(); ler(); } }, { rootMargin: '400px' });
    olho.observe(ref.current);
    return () => { vivo = false; olho.disconnect(); };
  }, [m.id, m.foto?.v, grande]);
  if (!m.foto && m.fig) return html`<div class="retrato desenho" style=${`--fc:${papelDe(m).cor}`}><${Fig}>${m.fig}</${Fig}></div>`;
  if (!m.foto) return html`<div class="retrato desenho" style=${`--fc:${tipoDe(m.tipo).cor}`}><${Coisa} tipo=${m.tipo} /></div>`;
  return html`<div ref=${ref} class="retrato" style=${grande ? `--r:${(+m.foto.w || 4) / (+m.foto.h || 3)}` : ''}>${src && html`<img src=${src} alt="" />`}</div>`;
}

export function Memorias() {
  const [filtro, porFiltro] = useState('tudo'), tipos = [...new Set(S.memorias.map((m) => m.tipo))], l = S.memorias.filter((m) => filtro === 'tudo' || m.tipo === filtro);
  const meses = [];
  for (const m of l) { const k = m.data.slice(0, 7); if (meses.at(-1)?.[0] !== k) meses.push([k, []]); meses.at(-1)[1].push(m); }
  const pares = (x) => Array.from({ length: Math.ceil(x.length / 2) }, (_, i) => x.slice(i * 2, i * 2 + 2));
  return html`<${Lugar} nome="Memórias" classe="memorias" pe=${S.memorias.length > 0 && html`<button class="bt forte grande" onClick=${() => abrir('memoriaForm')}><${Ic} n="camera" />Guardar memória</button>`}>
    ${S.memorias.length > 4 && tipos.length > 1 && html`<div class="fichas corre" role="group" aria-label="Filtrar">${['tudo', ...tipos].map((t) => html`<button class="ficha" aria-pressed=${String(filtro === t)} onClick=${() => porFiltro(t)}>${t === 'tudo' ? 'Todas' : tipoDe(t).nome}</button>`)}</div>`}
    ${meses.map(([k, ms]) => html`<section key=${k}><h2 class="mes">${maiuscula(fmt(`${k}-01`, { month: 'long', year: 'numeric' }))}</h2>${pares(ms).map((par) => html`<div class="varal" key=${par[0].id}><svg class="corda" viewBox="0 0 400 34" preserveAspectRatio="none" aria-hidden="true"><path d="M-6 4Q200 44 406 4" /></svg>
      ${par.map((m, i) => { const esperando = m.cego && m.contou?.[S.outro] && !m.contou?.[S.eu]; return html`<button key=${m.id} class=${`polaroide p${i}`} onClick=${() => abrir('memoria', { id: m.id })}><${Pregador} />${esperando && html`<span class="selo-cego" title="Esperando a sua versão" aria-label="Esperando a sua versão"><${Ic} n="lock-simple" t=${13} /></span>`}<${Foto} m=${m} /><span class="legenda">${m.titulo}</span></button>`; })}</div>`)}</section>`)}
    ${S.pronto.memorias && !S.memorias.length && html`<div class="vazio"><${Coisa} tipo="momento" /><h2>O varal está vazio</h2><button class="bt forte" onClick=${() => abrir('memoriaForm')}>Pendurar a primeira</button></div>`}
  </${Lugar}>`;
}

export function FolhaMemoria({ id }) {
  const m = S.memorias.find((x) => x.id === id), { eu, outro } = S, euFoi = !!m?.contou?.[eu], elaFoi = !!m?.contou?.[outro], pode = elaFoi && (!m?.cego || euFoi);
  const minha = useTexto(euFoi && `memorias/${id}/textos/${eu}`), dela = useTexto(`memorias/${id}/textos/${outro}`, pode);
  if (!m) return null;
  const versao = (l, v) => html`<div class=${`balao ${l === eu ? 'eu' : ''}`} style=${tinta(l)}><span class="de">${l === eu ? 'Você' : nome(l)}${v.nota > 0 && html`<${Estrelas} n=${v.nota} />`}</span>${v.frase && html`<${Mao} lado=${l}>${v.frase}</${Mao}>`}</div>`;
  return html`<${Folha} titulo=${m.titulo} rodape=${!euFoi && html`<button type="button" class="bt forte largo" onClick=${() => abrir('versao', { id })}>Contar a minha versão</button>`}>
    <${Foto} m=${m} grande />
    <p class="centro fraca">${maiuscula(fmt(m.data, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}${m.lugar && html`<br />${m.lugar}`}</p>
    <div class="dialogo">${minha && versao(eu, minha)}${dela && versao(outro, dela)}${elaFoi && !pode && html`<div class="balao fechado" style=${tinta(outro)}><${Ic} n="lock-simple" t=${18} />${nome(outro)} já contou. Conte a sua pra ler.</div>`}${euFoi && !elaFoi && html`<p class="fraca centro">Falta a versão de ${nome(outro)}.</p>`}</div>
    <div class="linha-links">${euFoi && html`<button type="button" class="link" onClick=${() => abrir('versao', { id })}>Mudar a minha</button>`}<button type="button" class="link" onClick=${() => abrir('memoriaForm', { id })}>Editar</button><button type="button" class="link" onClick=${() => { dados.apagarMemoria(m); fechar(); }}>Apagar</button></div>
  </${Folha}>`;
}

export function FolhaVersao({ id }) {
  const m = S.memorias.find((x) => x.id === id), ja = !!m?.contou?.[S.eu], atual = useTexto(ja && `memorias/${id}/textos/${S.eu}`);
  const [t, por, limpar] = usePendente(`versao${id}`, ''), [n, porN] = useState(0), cheio = useRef(false);
  useEffect(() => { if (atual && !cheio.current) { cheio.current = true; if (!t) por(atual.frase || ''); porN(atual.nota || 0); } }, [atual]);
  if (!m) return null;
  return html`<${Folha} titulo="Como foi pra você?" rodape=${html`<${BotaoSalvar} parado=${!t.trim() && !n} fazer=${async () => { if (await dados.contarVersao(m, t.trim(), n)) { limpar(); seguir('memoria', { id }); } }}>Guardar</${BotaoSalvar}>`}>
    <p class="centro"><strong>${m.titulo}</strong></p>
    <${Papel} valor=${t} aoMudar=${por} limite=${600} altura=${150} rotulo="Sua versão" dica="Eu lembro que…" />
    ${m.cego && html`<p class="fraca peq centro">${nome(S.outro)} só lê depois de contar a própria versão.</p>`}
    ${m.id !== 'conhecemos' && html`<${Estrelas} n=${n} aoMudar=${porN} />`}
  </${Folha}>`;
}

export function FolhaMemoriaForm({ id, plano }) {
  const m = S.memorias.find((x) => x.id === id), p = S.planos.find((x) => x.id === plano), dia = p?.quando && p.quando.slice(0, 10) <= hoje() ? p.quando.slice(0, 10) : hoje();
  const [titulo, porTitulo] = useState(m?.titulo || p?.titulo || ''), [tipo, porTipo] = useState(m?.tipo || tipoDe(p?.tipo).id), [data, porData] = useState(m?.data || dia), [lugar, porLugar] = useState(m?.lugar || ''), [cego, porCego] = useState(!!m?.cego);
  const [foto, porFoto] = useState(null), [semFoto, porSemFoto] = useState(false), [lendo, porLendo] = useState(false), [t, porT] = useState(''), [n, porN] = useState(0);
  const travaCego = !!(m?.cego && Object.keys(m.contou || {}).length);
  const escolher = async (e) => { const a = e.target.files?.[0]; e.target.value = ''; if (!a) return; porLendo(true); try { porFoto(await encolher(a, dados.limiteDaFoto())); porSemFoto(false); } catch { avisar('Essa foto não abriu. Tente outra.'); } porLendo(false); };
  const salvar = async () => {
    const novo = await dados.salvarMemoria({ ...(m || {}), titulo: titulo.trim(), tipo, data, lugar: lugar.trim(), cego: travaCego ? true : cego, foto: m?.foto || null, ...(p && { fig: figDe(p), papel: papelDe(p).id }) }, { foto, semFoto, frase: t.trim(), nota: n, plano });
    if (!novo) return;
    if (!m) { mudar({ aba: 'memorias' }); avisar(plano ? 'Memória no varal. Uma estrela acendeu no céu de vocês.' : 'Memória no varal.'); }
    if (m) seguir('memoria', { id }); else fechar();
  };
  const previa = foto?.src || (m && !semFoto && (dados.fotoPronta(m) || dados.miniaturaPronta(m)));
  return html`<${Folha} titulo=${m ? 'Editar memória' : 'Guardar memória'} rodape=${html`<${BotaoSalvar} parado=${!titulo.trim() || lendo} fazer=${salvar}>${m ? 'Salvar' : 'Pendurar no varal'}</${BotaoSalvar}>`}>
    <label class=${`escolher-foto ${previa ? 'tem' : ''}`}>${previa ? html`<img src=${previa} alt="Foto escolhida" />` : html`<${Ic} n="camera" t=${34} />`}<span>${lendo ? 'Preparando a foto…' : previa ? 'Trocar a foto' : 'Escolher uma foto'}</span><input class="so-leitor" type="file" accept="image/*" onChange=${escolher} /></label>
    ${(foto || (m?.foto && !semFoto)) && html`<div class="linha-links"><button type="button" class="link" onClick=${() => { porFoto(null); porSemFoto(!!m?.foto); }}>Tirar a foto</button></div>`}
    <${Campo} rot="O que foi?"><input class="entrada" maxlength="90" value=${titulo} placeholder="Nome do filme, do lugar, do dia" onInput=${(e) => porTitulo(e.target.value)} /></${Campo}>
    ${!m && html`<div class="campo"><span class="rot">Como foi pra você?</span><${Papel} valor=${t} aoMudar=${porT} limite=${600} altura=${84} rotulo="Como foi pra você?" dica="Se quiser contar…" /></div><${Estrelas} n=${n} aoMudar=${porN} />`}
    <${Opcoes} rot="Que tipo de momento?" valor=${tipo} aoMudar=${porTipo} classe="coisas" opcoes=${[...TIPOS, MOMENTO].map((x) => [x.id, html`<${Coisa} tipo=${x.id} /><span>${x.nome}</span>`])} />
    <div class="dois"><${Campo} rot="Quando?"><input class="entrada" type="date" max=${hoje()} value=${data} onInput=${(e) => porData(e.target.value || dia)} /></${Campo}><${Campo} rot="Onde?"><input class="entrada" maxlength="80" value=${lugar} onInput=${(e) => porLugar(e.target.value)} /></${Campo}></div>
    <button type="button" class="chave" role="switch" aria-checked=${String(travaCego || cego)} disabled=${travaCego} onClick=${() => !travaCego && porCego(!cego)}><span class="estica">Cada um conta sem ver a versão do outro</span><i /></button>
    ${travaCego && html`<p class="fraca peq">Já tem versão guardada — continua às cegas até os dois contarem.</p>`}
  </${Folha}>`;
}
