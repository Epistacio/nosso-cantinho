/* Planos: um mural de fichinhas, uma para cada ideia. Cresce sem fim, com filtro, busca e um pote para sortear. */
import { html, useEffect, useLayoutEffect, useRef, useState } from '../../externo/preact.js';
import { S, abrir, avisar, fechar, mudar, nome, pessoa } from '../nucleo/estado.js';
import { dataDe, dataHora, hoje, somaDias } from '../nucleo/datas.js';
import { ESCOLHAS, PAPEIS, adivinhar, figDe, papelDe, proximoPapel, soEmoji } from '../dominio/figurinhas.js';
import { CUSTOS, IDEIAS, TEMAS, candidatos, colunas, filtros, ordenar, parecida, procurar, querem, sortear, sugerir } from '../dominio/planos.js';
import * as dados from '../dados/cantinho.js';
import { Pote } from '../desenho/objetos.js';
import { Onda } from '../desenho/cena.js';
import { Ic } from '../desenho/icones.js';
import { BotaoSalvar, Campo, ComLinks, Folha, Opcoes, Papel, letraDe, usePendente } from '../pecas/pecas.js';
import { Coracao, Fichinha, Fig, folhaDoPapel } from '../pecas/fichinha.js';
import { Lugar } from '../pecas/lugar.js';

/* ---------- Mural ---------- */
const LOTE = 40, COM_FILTRO = 6, COM_BUSCA = 8, POUCAS = 4;
function useColunas() {
  const larga = matchMedia('(min-width: 560px)'), [n, por] = useState(larga.matches ? 3 : 2);
  useEffect(() => { const f = () => por(larga.matches ? 3 : 2); larga.addEventListener('change', f); return () => larga.removeEventListener('change', f); }, []);
  return n;
}

/** Enquanto o mural está vazio demais, umas sugestões ocupam o lugar. */
const Sugestao = ({ titulo, custo }) => html`<button class="sugestao" onClick=${() => abrir('planoForm', { comeco: titulo, custo })}><${Fig}>${adivinhar(titulo).fig}</${Fig}><strong>${titulo}</strong><span><${Ic} n="plus" t=${15} />Que tal?</span></button>`;

export function Planos() {
  const [filtro, porFiltro] = useState('tudo'), [busca, porBusca] = useState(null), [ate, porAte] = useState(LOTE), fim = useRef(null), n = useColunas(), [volta] = useState(() => Math.floor(Math.random() * IDEIAS.length));
  const todas = ordenar(S.planos), opcoes = filtros(S.planos), escolhido = opcoes.find(([id]) => id === filtro);
  const achadas = busca ? procurar(todas, busca) : escolhido && busca === null ? todas.filter(escolhido[2]) : todas, nova = S.ideiaNova;
  const dicas = todas.length && todas.length < POUCAS && busca === null ? sugerir(S.planos, volta, POUCAS - todas.length).map(([titulo, custo]) => ({ id: titulo, titulo, custo, dica: true })) : [];
  /* Desenha aos poucos: quando o fim da lista se aproxima, entram mais. */
  useEffect(() => {
    if (!fim.current) return undefined;
    const olho = new IntersectionObserver(([e]) => e.isIntersecting && porAte((x) => x + LOTE), { root: fim.current.closest('.rolagem'), rootMargin: '900px' });
    olho.observe(fim.current);
    return () => olho.disconnect();
  }, [ate, achadas.length]);
  /* A ideia que acabou de ser guardada aparece no mural, mesmo se o filtro escondia. */
  useEffect(() => {
    if (!nova) return undefined;
    if (!achadas.some((p) => p.id === nova)) { porFiltro('tudo'); porBusca(null); }
    const ver = setTimeout(() => document.getElementById(`ideia-${nova}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 60), esquecer = setTimeout(() => mudar({ ideiaNova: null }), 1600);
    return () => { clearTimeout(ver); clearTimeout(esquecer); };
  }, [nova]);

  return html`<${Lugar} nome="Planos" classe="planos"
    acao=${todas.length > COM_BUSCA && html`<button class="redondo claro" aria-label=${busca === null ? 'Procurar' : 'Fechar a busca'} onClick=${() => porBusca(busca === null ? '' : null)}><${Ic} n=${busca === null ? 'magnifying-glass' : 'x'} /></button>`}
    noTitulo=${busca !== null && html`<label class="procura"><${Ic} n="magnifying-glass" t=${20} /><input ref=${(e) => e && !e.dataset.ja && (e.dataset.ja = 1, e.focus())} type="search" enterkeyhint="search" aria-label="Procurar uma ideia" placeholder="Procurar uma ideia" value=${busca} onInput=${(e) => porBusca(e.target.value)} /></label>`}
    pe=${todas.length > 0 && busca === null && html`<button class="bt forte grande" onClick=${() => abrir('planoForm')}><${Ic} n="plus" />Nova ideia</button>${todas.length > 1 && html`<button class="bt grande" onClick=${() => abrir('sorteio')}><${Ic} n="dice-five" t=${24} />Sortear</button>`}`}>
    ${busca === null && todas.length > COM_FILTRO && opcoes.length > 0 && html`<div class="fichas corre" role="group" aria-label="Filtrar">${[['tudo', 'Todas'], ...opcoes].map(([id, t]) => html`<button class="ficha" key=${id} aria-pressed=${String((escolhido?.[0] || 'tudo') === id)} onClick=${() => { porFiltro(id); porAte(LOTE); }}>${t}</button>`)}</div>`}
    ${achadas.length > 0 && html`<div class="mural" style=${`--n:${n}`}>${colunas([...achadas.slice(0, ate), ...dicas], n).map((c, i) => html`<div class="coluna" key=${i}>${c.map((p) => (p.dica ? html`<${Sugestao} key=${p.id} ...${p} />` : html`<${Fichinha} key=${p.id} p=${p} nova=${p.id === nova} aoAbrir=${() => abrir('plano', { id: p.id })} aoQuerer=${() => dados.quererPlano(p)} />`))}</div>`)}</div>`}
    ${achadas.length > ate && html`<div ref=${fim} class="fim" />`}
    ${todas.length > 0 && !achadas.length && html`<div class="vazio"><h2>Nada com “${busca}”</h2><button class="bt forte" onClick=${() => abrir('planoForm', { comeco: busca })}>Guardar como ideia nova</button></div>`}
    ${S.pronto.planos && !todas.length && html`<div class="vazio"><div class="leque" aria-hidden="true">${[4, 0, 1].map((i) => html`<i style=${`background:${PAPEIS[i].cor}`}><${Fig}>${PAPEIS[i].fig}</${Fig}></i>`)}</div><h2>Qual é a primeira ideia?</h2><button class="bt forte grande" onClick=${() => abrir('planoForm')}><${Ic} n="plus" />Nova ideia</button></div>`}
  </${Lugar}>`;
}

/* ---------- Uma ideia ---------- */
export function FolhaPlano({ id }) {
  const p = S.planos.find((x) => x.id === id);
  if (!p) return null;
  const quem = querem(p) === 2 ? 'Os dois querem' : p.quer?.[S.eu] ? `Falta ${nome(S.outro)} querer` : p.quer?.[S.outro] ? `${nome(S.outro)} quer muito` : 'Quem quer?';
  return html`<${Folha} titulo=${p.titulo} classe="ideia aberta" estilo=${folhaDoPapel(papelDe(p))} cabeca=${html`<${Fig}>${figDe(p)}</${Fig}><span class="mao" style=${letraDe(pessoa(p.por))}>${p.titulo}</span>`}
    rodape=${html`<button type="button" class="bt forte largo" onClick=${() => abrir('memoriaForm', { plano: id })}>Fizemos! Guardar memória</button>`}>
    ${(p.nota || CUSTOS[p.custo]) && html`<div class="centro">${p.nota && html`<p><${ComLinks}>${p.nota}</${ComLinks}></p>`}${CUSTOS[p.custo] && html`<p class="fraca">${CUSTOS[p.custo]}</p>`}</div>`}
    <ul class="lista"><li><button type="button" aria-pressed=${String(!!p.quer?.[S.eu])} onClick=${() => dados.quererPlano(p)}><${Coracao} p=${p} /><span class="estica"><strong>${quem}</strong></span><span class="link">${p.quer?.[S.eu] ? 'Tirar' : 'Eu quero'}</span></button></li>
      <li><button type="button" onClick=${() => abrir('planoData', { id })}><${Ic} n="calendar-blank" t=${26} c="cor" /><span class="estica"><strong>${p.quando ? dataHora(p.quando) : 'Sem data ainda'}</strong></span><span class="link">${p.quando ? 'Mudar' : 'Marcar'}</span></button></li></ul>
    <div class="linha-links"><button type="button" class="link" onClick=${() => abrir('planoForm', { id })}>Editar</button><button type="button" class="link" onClick=${() => { dados.apagarPlano(p); fechar(); }}>Apagar</button></div>
  </${Folha}>`;
}

const EscolherFigurinha = ({ atual, aoEscolher }) => html`<div class="figurinhas">${ESCOLHAS.map((f) => html`<button type="button" key=${f} aria-label=${`Figurinha ${f}`} aria-pressed=${String(f === atual)} onClick=${() => aoEscolher(f === atual ? '' : f)}>${f}</button>`)}
  <label>Outra, do teclado<input aria-label="Outra figurinha, do teclado" value="" onInput=${(e) => { const f = soEmoji(e.target.value); e.target.value = ''; if (f) aoEscolher(f); }} /></label></div>`;

/* O que dá para escrever numa fichinha. Figurinha e assunto vazios acompanham o texto. Escolhidos na mão, ficam. */
const emBranco = (papel, titulo = '', custo = null) => ({ titulo, papel, fig: '', tipo: '', custo, nota: '' });
const jaEscrita = (p) => ({ titulo: p.titulo, papel: papelDe(p).id, fig: p.fig || '', tipo: p.tipo === adivinhar(p.titulo).tipo ? '' : p.tipo, custo: p.custo ?? null, nota: p.nota || '' });
const LINK = /https?:\/\/\S+/;

/** Escrever na própria fichinha: a folha é da cor do papel, e a figurinha muda sozinha com o texto. */
export function FolhaPlanoForm({ id, comeco = '', custo = null }) {
  const p = S.planos.find((x) => x.id === id), topo = useRef(null);
  const [d, porD, limpar] = usePendente(`plano${id || `+${comeco}`}`, p ? jaEscrita(p) : emBranco(proximoPapel(S.planos), comeco, custo));
  const [trocando, porTrocando] = useState(false), [mais, porMais] = useState(!!p), [indo, vai] = useState(false), [volta, porVolta] = useState(() => Math.floor(Math.random() * IDEIAS.length));
  const muda = (novo) => porD({ ...d, ...novo }), palpite = adivinhar(d.titulo), tom = papelDe(d), figura = d.fig || palpite.fig || tom.fig, pronta = !!d.titulo.trim();
  /* Enquanto grava, a ideia já entrou no mural e seria igual a ela mesma. */
  const igual = !p && !indo && parecida(d.titulo, S.planos), dicas = d.titulo || trocando ? [] : sugerir(S.planos, volta, 4);
  /* As sugestões somem quando a pessoa começa a digitar. A folha guarda a altura para o campo não pular. */
  useLayoutEffect(() => { const f = topo.current.closest('.folha-papel'); f.style.setProperty('--h0', `${f.offsetHeight}px`); }, []);

  const guardar = async () => {
    vai(true);
    const pronto = { ...d, titulo: d.titulo.trim(), nota: d.nota.trim(), tipo: d.tipo || palpite.tipo }, feito = await (p ? dados.mudarPlano(id, pronto) : dados.novoPlano(pronto));
    if (!feito) { vai(false); return false; }
    limpar();
    if (!p) mudar({ ideiaNova: feito });
    return true;
  };
  const salvar = async () => { if (pronta && await guardar()) { fechar(); avisar(p ? 'Ideia salva.' : 'Ideia no mural.'); } };
  const outra = async () => {
    if (!(await guardar())) return;
    porD(emBranco(PAPEIS[(PAPEIS.indexOf(tom) + 1) % PAPEIS.length].id)); limpar();
    vai(false); porMais(false); porTrocando(false); porVolta(volta + 3); avisar('Guardada. E a próxima?');
  };
  /* Um link colado no título vai para os detalhes, onde dá para abrir depois. */
  const colar = (e) => {
    const t = e.clipboardData?.getData('text') || e.clipboardData?.getData('text/uri-list') || '', link = t.match(LINK)?.[0];
    if (!link) return;
    e.preventDefault(); porMais(true); avisar('O link foi pros detalhes.');
    muda({ titulo: `${d.titulo} ${t.replace(link, '')}`.replace(/\s+/g, ' ').trim().slice(0, 80), nota: `${d.nota} ${link}`.trim() });
  };
  const enter = (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); salvar(); } };

  return html`<${Folha} titulo=${p ? 'Editar ideia' : 'Nova ideia'} classe="ideia escreve" estilo=${folhaDoPapel(tom)}
    rodape=${html`<${BotaoSalvar} parado=${!pronta} fazer=${salvar}>${p ? 'Salvar' : 'Guardar'}</${BotaoSalvar}>${!p && pronta && html`<${BotaoSalvar} classe="link" fazer=${outra}>Guardar e escrever outra</${BotaoSalvar}>`}`}>
    <div class="escrita" ref=${topo}><button type="button" class="trocar-fig" aria-label="Trocar a figurinha" aria-expanded=${String(trocando)} onClick=${() => porTrocando(!trocando)}><${Fig} key=${figura}>${figura}</${Fig}><i><${Ic} n="pencil-simple" t=${14} /></i></button>
      <div class="estica" onPaste=${colar} onKeyDown=${enter}><${Papel} valor=${d.titulo} aoMudar=${(v) => muda({ titulo: v.replace(/\n/g, ' ') })} limite=${80} altura=${54} rotulo="A ideia" dica="O que vai ser?" tecla="done" /></div></div>
    ${igual && html`<p class="parecida">Essa já está no mural: <button type="button" class="link" onClick=${() => abrir('plano', { id: igual.id })}>${igual.titulo}</button></p>`}
    ${trocando && html`<${EscolherFigurinha} atual=${d.fig} aoEscolher=${(fig) => { muda({ fig }); porTrocando(false); }} />`}
    ${dicas.length > 0 && html`<div class="fichas">${dicas.slice(0, 3).map(([titulo, quanto]) => html`<button type="button" class="ficha" key=${titulo} onClick=${() => muda({ titulo, custo: quanto })}>${titulo}</button>`)}${dicas.length > 3 && html`<button type="button" class="ficha so-icone" aria-label="Outras sugestões" onClick=${() => porVolta(volta + 3)}><${Ic} n="arrows-clockwise" t=${20} /></button>`}</div>`}
    <${Opcoes} valor=${d.papel} aoMudar=${(papel) => muda({ papel })} classe="papeis" opcoes=${PAPEIS.map((c) => [c.id, html`<i style=${`--c:${c.cor}`} />`, c.nome])} />
    <button type="button" class="mais" aria-expanded=${String(mais)} onClick=${() => porMais(!mais)}>Detalhes<${Ic} n="caret-down" t=${16} /></button>
    ${mais && html`<${Campo} rot="Lugar, link, quem indicou"><input class="entrada" maxlength="400" value=${d.nota} onInput=${(e) => muda({ nota: e.target.value })} /></${Campo}>
      <${Opcoes} rot="Quanto custa?" valor=${d.custo} aoMudar=${(v) => muda({ custo: v === d.custo ? null : v })} opcoes=${CUSTOS.map((c, i) => [i, c])} />
      <${Opcoes} rot="Que tipo de ideia?" valor=${d.tipo || palpite.tipo} aoMudar=${(tipo) => muda({ tipo })} classe="fichas temas" opcoes=${TEMAS.map((t) => [t.id, t.nome])} />`}
  </${Folha}>`;
}

export function FolhaPlanoData({ id }) {
  const p = S.planos.find((x) => x.id === id), sabado = somaDias(S.dia, ((6 - dataDe(S.dia).getDay() + 7) % 7) || 7);
  const [q, por] = useState(p?.quando || `${sabado}T19:00`);
  if (!p) return null;
  const atalhos = [['Hoje à noite', `${hoje()}T20:00`], ['Amanhã à noite', `${somaDias(hoje(), 1)}T20:00`], ['Sábado', `${sabado}T19:00`]];
  return html`<${Folha} titulo="Quando vai ser?" classe="ideia" estilo=${folhaDoPapel(papelDe(p))} rodape=${html`<${BotaoSalvar} parado=${!q} fazer=${async () => { if (await dados.mudarPlano(id, { quando: q })) { fechar(); avisar(`Marcado: ${dataHora(q)}.`); } }}>Marcar</${BotaoSalvar}>`}>
    <p class="qual"><${Fig}>${figDe(p)}</${Fig}><span class="mao" style=${letraDe(pessoa(p.por))}>${p.titulo}</span></p>
    <div class="fichas">${atalhos.map(([n, v]) => html`<button type="button" class="ficha" aria-pressed=${String(v === q)} onClick=${() => por(v)}>${n}</button>`)}</div>
    <${Campo} rot="Dia e hora"><input class="entrada" type="datetime-local" value=${q} onInput=${(e) => por(e.target.value)} /></${Campo}>
    ${p.quando && html`<div class="linha-links"><button type="button" class="link" onClick=${() => { dados.mudarPlano(id, { quando: null }); fechar(); }}>Tirar a data</button></div>`}
  </${Folha}>`;
}

/* ---------- Sorteio ---------- */
export function FolhaSorteio() {
  const [lugar, porLugar] = useState('tanto'), [barato, porBarato] = useState(false), [certo, porCerto] = useState(null), [indo, vai] = useState(false), relogio = useRef(0), palco = useRef(null);
  const c = candidatos(S.planos, { lugar, barato });
  useEffect(() => porCerto(null), [lugar, barato]);
  useEffect(() => () => clearTimeout(relogio.current), []);
  useEffect(() => { if (certo) palco.current.scrollIntoView({ block: 'end', behavior: 'smooth' }); }, [certo]);
  const girar = () => {
    const p = sortear(c, certo?.id);
    if (!p || indo) return;
    vai(true); porCerto(null);
    relogio.current = setTimeout(() => { porCerto(p); vai(false); }, matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 1500);
  };
  return html`<${Folha} titulo="O que a gente faz?" classe="sorteio" rodape=${c.length > 0 && (certo ? html`<button type="button" class="bt forte largo" onClick=${() => abrir('planoData', { id: certo.id })}>Bora! Marcar o dia</button><button type="button" class="bt largo" onClick=${girar}>Sortear de novo</button>` : html`<button type="button" class="bt forte largo" disabled=${indo} onClick=${girar}>${indo ? 'Mexendo o pote…' : 'Sortear'}</button>`)}>
    <${Opcoes} valor=${lugar} aoMudar=${(v) => !indo && porLugar(v)} opcoes=${[['sair', 'Sair'], ['casa', 'Em casa'], ['tanto', 'Tanto faz']]} />
    <button type="button" class="chave" role="switch" aria-checked=${String(barato)} onClick=${() => !indo && porBarato(!barato)}><span class="estica">Gastando pouco</span><i /></button>
    <div ref=${palco} class=${`palco ${indo ? 'agita' : certo ? 'saiu' : c.length ? '' : 'vago'}`} aria-live="polite">${c.length > 0 ? html`<${Pote} ideias=${c.map((p) => ({ ...papelDe(p), fig: figDe(p) }))} /><${Onda} passo=${50} alto=${12} />` : html`<div class="nada"><strong>Nada combina com isso</strong><button type="button" class="bt" onClick=${() => abrir('planoForm')}>Escrever uma ideia</button></div>`}
      ${certo && html`<div class="sorteada" key=${certo.id}><${Fichinha} p=${certo} /></div>`}</div>
  </${Folha}>`;
}
