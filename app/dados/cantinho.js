/* Tudo o que o app sabe fazer com os dados. As telas chamam daqui e nunca falam direto com o banco.

   usuarios/{uid}                 em qual barco a pessoa está e de que lado
   usuarios/{uid}/rascunhos/{id}  cartas que só ela vê
   convites/{codigo}              o lugar guardado para quem ainda vai entrar
   cantinhos/{cid}                o barco: membros, pessoas (a e b), contador
     datas, planos, memorias, fotos, falas, respostas, habitos, remadas, semanas, cartas, climas, gestos, presenca, estrelas
     memorias|respostas|cartas/{id}/textos/{…}  o que fica fechado até a hora certa */
import { S, avisar, limpar, mudar } from '../nucleo/estado.js';
import { hoje, segunda, somaDias } from '../nucleo/datas.js';
import { BOAS_VINDAS } from '../dominio/cartas.js';
import { pintar } from '../dominio/figurinhas.js';
import { alternar } from '../dominio/gestos.js';
import { idDa } from '../dominio/perguntas.js';
import { RITMO, paraMim, presente } from '../dominio/ceu.js';

let porta = null;
let paradas = [], doBarco = [];
const agora = () => Date.now();
const no = (resto) => `cantinhos/${S.cid}/${resto}`;
const soltar = (l) => { for (const f of l.splice(0)) f(); };
export const emTeste = () => !!porta?.simulada;

/* ---------- Ligação ---------- */
const PROBLEMAS = { 'permission-denied': 'regras', unavailable: 'internet', 'not-found': 'demora', 'failed-precondition': 'demora' };
const falhou = (e) => { console.error(e); mudar({ problema: PROBLEMAS[e?.code] || 'outro', fase: S.barco ? S.fase : 'problema' }); };

export function ligar(nova) {
  soltar(paradas); soltar(doBarco); limpar();
  porta = nova;
  porta.quandoFalhar?.(() => avisar('Uma mudança não foi salva. Tente de novo.'));
  paradas.push(porta.conta.observar((u) => {
    soltar(paradas.splice(1)); soltar(doBarco); limpar();
    if (!u) return mudar({ uid: null, email: '', fase: 'fora' });
    mudar({ uid: u.uid, email: u.email || '', fase: 'abrindo' });
    const demora = setTimeout(() => S.fase === 'abrindo' && mudar({ fase: 'problema', problema: 'demora' }), 15000);
    paradas.push(() => clearTimeout(demora));
    paradas.push(porta.ouvir(`usuarios/${u.uid}`, (reg) => {
      if (!reg?.cantinho) return mudar({ fase: 'semBarco' });
      if (reg.cantinho !== S.cid) subir(reg.cantinho, reg.lado);
    }, falhou));
  }));
}

function subir(cid, lado) {
  soltar(doBarco);
  Object.assign(S, { cid, eu: lado, outro: lado === 'a' ? 'b' : 'a' });
  const porId = (l) => Object.fromEntries(l.map((x) => [x.id, x]));
  const lista = (nome, o, f) => doBarco.push(porta.ouvirLista(no(nome), o, (l, info) => { f(l); if (info?.doServidor !== false || l.length) S.pronto[nome] = true; mudar(); }, falhou));
  doBarco.push(porta.ouvir(`cantinhos/${cid}`, (b) => { if (b) mudar({ barco: b, pessoas: b.pessoas || {}, fase: 'dentro', problema: '' }); }, falhou));
  lista('datas', {}, (l) => { S.datas = l.sort((x, y) => (x.data || '').localeCompare(y.data || '')); });
  lista('planos', {}, (l) => { S.planos = pintar(l.sort((x, y) => (y.em || 0) - (x.em || 0))); });
  lista('memorias', {}, (l) => { S.memorias = l.sort((x, y) => (y.data || '').localeCompare(x.data || '') || (y.em || 0) - (x.em || 0)); });
  lista('falas', { ordem: ['em', 'desc'], limite: 60 }, (l) => { S.falas = l; });
  lista('respostas', { ordem: ['dia', 'desc'], limite: 240 }, (l) => { S.respostas = porId(l); });
  lista('habitos', {}, (l) => { S.habitos = l.filter((h) => !h.fora).sort((x, y) => x.em - y.em); });
  lista('remadas', { ordem: ['semana', 'desc'], limite: 14 }, (l) => { S.remadas = porId(l); });
  lista('semanas', { ordem: ['semana', 'desc'], limite: 6 }, (l) => { S.semanas = porId(l); });
  lista('cartas', {}, (l) => { S.cartas = l; });
  lista('climas', {}, (l) => { S.climas = porId(l); });
  let visto = null;
  lista('gestos', {}, (l) => {
    S.gestos = porId(l);
    const t = S.gestos[S.outro]?.em || 0;
    if (visto !== null && t > visto) mudar({ chegou: S.gestos[S.outro].tipo, chegouEm: t });
    visto = t;
  });
  lista('presenca', {}, (l) => { S.presenca = porId(l); });
  lista('estrelas', { ordem: ['em', 'desc'], limite: 20 }, (l) => { S.estrelas = l; });
  doBarco.push(porta.ouvirLista(`usuarios/${S.uid}/rascunhos`, {}, (l) => { mudar({ rascunhos: l.sort((x, y) => y.em - x.em) }); }, falhou));
  doBarco.push(marcarPresenca());
}

/* Um sinal a cada minuto enquanto o app está na tela, e um aviso quando ela sai da tela. */
function marcarPresenca() {
  const sinal = (fora) => { if (S.eu) porta.gravar(no(`presenca/${S.eu}`), fora ? { em: agora(), fora: true } : { em: agora() }).catch(() => {}); };
  const bater = () => { if (!document.hidden) sinal(false); };
  const aoMudar = () => sinal(document.hidden), aoSair = () => sinal(true);
  const t = setInterval(bater, RITMO);
  document.addEventListener('visibilitychange', aoMudar);
  addEventListener('pagehide', aoSair);
  bater();
  return () => { clearInterval(t); document.removeEventListener('visibilitychange', aoMudar); removeEventListener('pagehide', aoSair); };
}
export const estaAqui = (lado) => presente(S.presenca[lado], agora());

/* ---------- Gravação ---------- */
const FALAS = { 'permission-denied': 'O Firebase não deixou salvar. Confira as regras.', 'resource-exhausted': 'O limite grátis de hoje acabou. Volta amanhã.', unavailable: 'Sem internet agora. Tente de novo.' };
async function tenta(f) {
  try { await f(); return true; } catch (e) { console.error(e); avisar(FALAS[e?.code] || 'Não salvou. Tente de novo.'); return false; }
}
async function apagarComVolta(caminho, item, texto) {
  const { id: _, ...dados } = item;
  if (!(await tenta(() => porta.apagar(caminho)))) return;
  avisar(texto, { nome: 'Desfazer', fazer: () => tenta(() => porta.gravar(caminho, dados)) });
}
/* Toques rápidos na mesma coisa viram uma gravação por vez, sempre com o valor mais novo. */
const filas = new Map();
function emFila(caminho, dados) {
  const f = filas.get(caminho) || { andando: false };
  f.dados = dados; f.novo = true; filas.set(caminho, f);
  if (f.andando) return;
  f.andando = true;
  (async () => { while (f.novo) { f.novo = false; if (!(await tenta(() => porta.gravar(caminho, f.dados)))) break; } filas.delete(caminho); })();
}

/* ---------- Conta e entrada ---------- */
export const conta = {
  criar: (email, senha) => porta.conta.criar(email, senha),
  entrar: (email, senha) => porta.conta.entrar(email, senha),
  esqueci: (email) => porta.conta.esqueci(email),
  sair: () => porta.conta.sair(),
  entrarComo: (uid) => porta.entrarComo?.(uid),
};
/* Sem letras que se confundem. Doze sorteadas dão mais de 10^17 combinações. */
const LETRAS = 'abcdefghjkmnpqrstuvwxyz23456789';
const codigoNovo = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (n) => LETRAS[n % LETRAS.length]).join('');
export const linkDoConvite = (codigo) => `${location.origin}${location.pathname}#convite=${codigo}`;

/** Cria o barco com a pessoa do lado esquerdo e guarda o direito para quem vem. */
export async function criarBarco(uid, { eu, reservado, desde }) {
  const cid = porta.novoId(), codigo = codigoNovo(), em = agora(), base = `cantinhos/${cid}`;
  await porta.gravar(base, { membros: [uid], pessoas: { a: eu, b: null }, reservado, convite: codigo, contador: 'conhecemos', em });
  await porta.lote([
    ['gravar', `${base}/datas/conhecemos`, { titulo: 'o dia em que a gente se conheceu', frase: 'desde que a gente se conheceu', data: desde, em }],
    ['gravar', `${base}/memorias/conhecemos`, { titulo: 'O dia em que a gente se conheceu', tipo: 'momento', data: desde, lugar: '', foto: null, cego: true, contou: {}, por: 'a', em }],
    ['gravar', `${base}/planos/${porta.novoId()}`, { titulo: 'Ir ao cinema', tipo: 'cinema', custo: 1, nota: '', quando: null, quer: {}, feito: null, por: 'a', em }],
    ['gravar', `convites/${codigo}`, { cantinho: cid, nome: eu.nome, cor: eu.cor, visual: eu.visual, para: reservado, em }],
    ['gravar', `usuarios/${uid}`, { cantinho: cid, lado: 'a', em }],
  ]);
}
export const lerConvite = (codigo) => porta.ler(`convites/${codigo}`);
export async function entrarNoBarco(uid, codigo, convite, eu) {
  await porta.lote([
    ['atualizar', `cantinhos/${convite.cantinho}`, { membros: porta.unir(uid), 'pessoas.b': eu, chave: codigo }],
    ['gravar', `usuarios/${uid}`, { cantinho: convite.cantinho, lado: 'b', em: agora() }],
  ]);
  porta.apagar(`convites/${codigo}`).catch(() => {});
}

/* ---------- Hoje ---------- */
/** Sem clima, a pessoa volta a não ter contado o dia. */
export const contarDia = (c, nota = '') => emFila(no(`climas/${S.eu}`), { dia: hoje(), c, nota, em: agora() });
/** Liga ou desliga um gesto, sem mexer nos outros. */
export function fazerGesto(tipo) {
  const r = alternar(tipo, { gestos: S.gestos, climas: S.climas, dia: hoje(), eu: S.eu, outro: S.outro, agora: agora() });
  S.gestos = { ...S.gestos, [S.eu]: { ...r, id: S.eu } };
  mudar();
  emFila(no(`gestos/${S.eu}`), r);
}
/* Estrela cadente: "pensei em você". Quem recebe vê a estrela uma vez, neste aparelho. */
export const mandarEstrela = () => tenta(() => porta.gravar(no(`estrelas/${porta.novoId()}`), { de: S.eu, em: agora() }));
const vistas = new Map(), chaveVista = () => `cantinho-estrela-${S.cid}-${S.eu}`;
/** As do outro que este aparelho ainda não mostrou. Na primeira vez, contam as dos últimos três dias. */
export function estrelasNovas() {
  const k = chaveVista();
  if (!vistas.has(k)) { let v = 0; try { v = +localStorage.getItem(k) || 0; } catch { /* sem memória local */ } vistas.set(k, v || agora() - 3 * 864e5); }
  return paraMim(S.estrelas, S.outro, vistas.get(k));
}
export function verEstrelas(ate) { const k = chaveVista(); vistas.set(k, ate); try { localStorage.setItem(k, String(ate)); } catch { /* fica só na memória */ } }
export const deixarBilhete = (texto) => tenta(() => porta.gravar(no(`falas/${porta.novoId()}`), { de: S.eu, texto, em: agora(), amei: false }));
export const amarBilhete = (f) => tenta(() => porta.atualizar(no(`falas/${f.id}`), { amei: !f.amei }));
export const apagarBilhete = (f) => apagarComVolta(no(`falas/${f.id}`), f, 'Bilhete apagado.');
export const responder = ({ id, dia, q }, t) => tenta(() => porta.lote([
  ['juntar', no(`respostas/${id}`), { dia, q, quem: { [S.eu]: true } }],
  ['gravar', no(`respostas/${id}/textos/${S.eu}`), { t, em: agora() }],
]));
/** A pergunta de amanhã. O texto fica num documento à parte, que o outro só consegue ler quando o dia chega. */
export function escreverPergunta(q) {
  const dia = somaDias(hoje(), 1), id = idDa(dia, S.eu);
  S.escritas = { ...S.escritas, [id]: q };
  return tenta(() => porta.lote([
    ['gravar', no(`respostas/${id}`), { dia, de: S.eu, abreMs: meiaNoite(dia), quem: {}, em: agora() }],
    ['gravar', no(`respostas/${id}/textos/pergunta`), { q }],
  ]));
}
export const tirarPergunta = (id) => tenta(() => porta.lote([['apagar', no(`respostas/${id}/textos/pergunta`)], ['apagar', no(`respostas/${id}`)]]));
/** Mantém em S.escritas o texto das perguntas que eles fizeram: as de hoje e a minha de amanhã. Devolve como parar. */
export function acompanharPerguntas() {
  const ids = [idDa(S.dia, 'a'), idDa(S.dia, 'b'), idDa(somaDias(S.dia, 1), S.eu)].filter((id) => S.respostas[id]);
  const paradas = ids.map((id) => ouvirTexto(`respostas/${id}/textos/pergunta`, (x) => { if (x?.q && S.escritas[id] !== x.q) mudar({ escritas: { ...S.escritas, [id]: x.q } }); }));
  return () => soltar(paradas);
}
/** Acompanha um texto que fica num documento próprio (resposta, versão de memória, carta).
    A permissão só chega quando o servidor recebe o que liberou a leitura, então insiste um pouco antes de desistir. */
export function ouvirTexto(caminho, f) {
  let parar = () => {}, vivo = true, vezes = 0, espera = 0;
  const tentar = () => { parar = porta.ouvir(no(caminho), f, () => { if (!vivo) return; if (vezes++ < 12) espera = setTimeout(tentar, 250 + vezes * 250); else f(null); }); };
  tentar();
  return () => { vivo = false; clearTimeout(espera); parar(); };
}

/* ---------- Planos ---------- */
/** Devolve o id da ideia guardada. */
export async function novoPlano(d) {
  const id = porta.novoId();
  return (await tenta(() => porta.gravar(no(`planos/${id}`), { nota: '', quando: null, feito: null, ...d, quer: { [S.eu]: true }, por: S.eu, em: agora() }))) ? id : null;
}
export const mudarPlano = (id, d) => tenta(() => porta.atualizar(no(`planos/${id}`), d));
export const quererPlano = (p) => tenta(() => porta.atualizar(no(`planos/${p.id}`), { [`quer.${S.eu}`]: !p.quer?.[S.eu] }));
export const apagarPlano = (p) => apagarComVolta(no(`planos/${p.id}`), p, 'Ideia apagada.');

/* ---------- Cuidar ---------- */
export const salvarHabito = (h) => { const { id = porta.novoId(), em = agora(), ...d } = h; return tenta(() => porta.gravar(no(`habitos/${id}`), { ...d, em })); };
export const tirarHabito = (h) => apagarComVolta(no(`habitos/${h.id}`), h, 'Hábito tirado da lista.');
export function remar(id, i, sem = segunda()) {
  const chave = `${sem}~${S.eu}`, atual = S.remadas[chave]?.m || {}, dias = Array.from({ length: 7 }, (_, k) => !!atual[id]?.[k]);
  dias[i] = !dias[i];
  const dados = { semana: sem, por: S.eu, m: { ...atual, [id]: dias } };
  S.remadas = { ...S.remadas, [chave]: { ...dados, id: chave } };
  mudar();
  emFila(no(`remadas/${chave}`), dados);
  return dias[i];
}
export const salvarPremio = (premio, sem = segunda()) => tenta(() => porta.gravar(no(`semanas/${sem}`), { semana: sem, premio, por: S.eu }));

/* ---------- Memórias ---------- */
export async function salvarMemoria(m, { foto, semFoto, frase, nota, plano }) {
  const { id = porta.novoId(), em = agora(), contou: _, ...d } = m, novo = !m.id, escreveu = !!(frase || nota);
  /* Editar muda só os dados da memória. As versões de cada um ficam como estão. */
  const dados = novo ? { ...d, por: S.eu, em, contou: escreveu ? { [S.eu]: true } : {} } : d;
  const ops = [];
  if (foto) {
    if (!(await tenta(() => porta.gravar(no(`fotos/${id}`), { src: foto.src })))) return null;
    const v = String(agora());
    dados.foto = { w: foto.w, h: foto.h, v, mini: !!foto.mini };
    fotos.set(id + v, foto.src);
    if (foto.mini) { minis.set(id + v, foto.mini); ops.push(['gravar', no(`miniaturas/${id}`), { src: foto.mini }]); }
  }
  if (semFoto && !foto) dados.foto = null;
  ops.push([novo ? 'gravar' : 'atualizar', no(`memorias/${id}`), dados]);
  if (semFoto && !foto && m.foto) ops.push(['apagar', no(`fotos/${id}`)], ['apagar', no(`miniaturas/${id}`)]);
  if (novo && escreveu) ops.push(['gravar', no(`memorias/${id}/textos/${S.eu}`), { frase: frase || '', nota: nota || 0 }]);
  if (plano) ops.push(['atualizar', no(`planos/${plano}`), { feito: id }]);
  return (await tenta(() => porta.lote(ops))) ? id : null;
}
export const contarVersao = (m, frase, nota) => tenta(() => porta.lote([
  ['atualizar', no(`memorias/${m.id}`), { [`contou.${S.eu}`]: true }],
  ['gravar', no(`memorias/${m.id}/textos/${S.eu}`), { frase, nota }],
]));
export async function apagarMemoria(m) {
  const plano = S.planos.find((p) => p.feito === m.id), { id, ...dados } = m;
  const soPlano = (feito) => (plano ? [['atualizar', no(`planos/${plano.id}`), { feito }]] : []);
  if (!(await tenta(() => porta.lote([['apagar', no(`memorias/${id}`)], ...soPlano(null)])))) return;
  let voltou = false;
  avisar('Memória apagada.', { nome: 'Desfazer', fazer: () => { voltou = true; tenta(() => porta.lote([['gravar', no(`memorias/${id}`), dados], ...soPlano(id)])); } });
  /* Foto e textos só vão embora quando já não dá mais para desfazer. */
  setTimeout(() => { if (!voltou) for (const c of [`fotos/${id}`, `miniaturas/${id}`, `memorias/${id}/textos/a`, `memorias/${id}/textos/b`]) porta.apagar(no(c)).catch(() => {}); }, 7200);
}
const fotos = new Map(), minis = new Map();
export const limiteDaFoto = () => porta.limiteFoto;
async function lerImagem(mapa, colecao, m) {
  const k = m.id + (m.foto?.v || '');
  if (!mapa.has(k)) {
    const d = await porta.ler(no(`${colecao}/${m.id}`), { guardado: true });
    if (!/^data:image\/(jpeg|png|webp);base64,/.test(d?.src || '')) return null;
    mapa.set(k, d.src);
  }
  return mapa.get(k);
}
export const lerFoto = (m) => lerImagem(fotos, 'fotos', m);
export const fotoPronta = (m) => fotos.get(m.id + (m.foto?.v || '')) || null;
export const lerMiniatura = (m) => (m.foto?.mini ? lerImagem(minis, 'miniaturas', m) : lerFoto(m));
export const miniaturaPronta = (m) => (m.foto?.mini ? minis.get(m.id + (m.foto?.v || '')) : null) || fotoPronta(m);

/* ---------- Cartas ---------- */
const meiaNoite = (d) => { const [a, m, x] = d.split('-').map(Number); return new Date(a, m - 1, x).getTime(); };
export async function entregarCarta({ id, texto, quando, abreEm, em, rascunho }) {
  const cid = id || porta.novoId();
  const ops = [
    ['gravar', no(`cartas/${cid}`), { de: S.eu, quando: quando || '', abreEm: abreEm || null, abreMs: abreEm ? meiaNoite(abreEm) : 0, em: em || agora(), abertaEm: null }],
    ['gravar', no(`cartas/${cid}/textos/carta`), { texto }],
  ];
  if (rascunho) ops.push(['apagar', `usuarios/${S.uid}/rascunhos/${rascunho}`]);
  return tenta(() => porta.lote(ops));
}
export const abrirCarta = (c) => tenta(() => porta.atualizar(no(`cartas/${c.id}`), { abertaEm: agora() }));
export const lerTexto = (caminho) => porta.ler(no(caminho)).catch(() => null);
export async function apagarCarta(c) {
  const { id, ...dados } = c, texto = await lerTexto(`cartas/${id}/textos/carta`);
  if (!(await tenta(() => porta.lote([['apagar', no(`cartas/${id}/textos/carta`)], ['apagar', no(`cartas/${id}`)]])))) return;
  avisar('Carta apagada.', texto && { nome: 'Desfazer', fazer: () => tenta(() => porta.lote([['gravar', no(`cartas/${id}`), dados], ['gravar', no(`cartas/${id}/textos/carta`), texto]])) });
}
export const guardarRascunho = ({ id = porta.novoId(), ...d }) => tenta(() => porta.gravar(`usuarios/${S.uid}/rascunhos/${id}`, { ...d, em: agora() }));
export const apagarRascunho = (r) => apagarComVolta(`usuarios/${S.uid}/rascunhos/${r.id}`, r, 'Rascunho apagado.');
export const cartaDeBoasVindas = () => S.cartas.find((c) => c.id === BOAS_VINDAS);

/* ---------- Pessoas e datas ---------- */
export const salvarEu = (d) => tenta(() => porta.atualizar(`cantinhos/${S.cid}`, { [`pessoas.${S.eu}`]: { ...S.pessoas[S.eu], ...d } }));
export const salvarData = (d) => { const { id = porta.novoId(), em = agora(), ...resto } = d; return tenta(() => porta.gravar(no(`datas/${id}`), { ...resto, em })); };
export const apagarData = (d) => apagarComVolta(no(`datas/${d.id}`), d, 'Data apagada.');
export const nomearBarco = (nome) => tenta(() => porta.atualizar(`cantinhos/${S.cid}`, { nome: nome || null }));
export const usarNoContador = (id) => tenta(() => porta.atualizar(`cantinhos/${S.cid}`, { contador: id }));
export async function novoConvite() {
  const codigo = codigoNovo(), eu = S.pessoas.a, velho = S.barco.convite;
  const ok = await tenta(() => porta.lote([
    ['gravar', `convites/${codigo}`, { cantinho: S.cid, nome: eu.nome, cor: eu.cor, visual: eu.visual, para: S.barco.reservado, em: agora() }],
    ['atualizar', `cantinhos/${S.cid}`, { convite: codigo }],
    ...(velho ? [['apagar', `convites/${velho}`]] : []),
  ]));
  if (ok) avisar('Link novo pronto. O antigo não funciona mais.');
}

/** Baixa uma cópia completa dos dados já liberados do casal (memórias, fotos, cartas, respostas, planos e datas). */
export async function exportarTudo() {
  const memorias = await Promise.all(S.memorias.map(async (m) => {
    const textos = {};
    if (m.contou?.[S.eu]) textos[S.eu] = await lerTexto(`memorias/${m.id}/textos/${S.eu}`);
    if (m.contou?.[S.outro] && (!m.cego || m.contou?.[S.eu])) textos[S.outro] = await lerTexto(`memorias/${m.id}/textos/${S.outro}`);
    const foto = m.foto ? await lerFoto(m).catch(() => null) : null;
    return { ...m, textos, fotoDataUrl: foto };
  }));
  const cartas = await Promise.all(S.cartas.map(async (c) => {
    const pode = c.de === S.eu || !!c.abertaEm;
    const t = pode ? await lerTexto(`cartas/${c.id}/textos/carta`) : null;
    return { ...c, texto: t?.texto ?? null };
  }));
  const respostas = await Promise.all(Object.values(S.respostas).map(async (r) => {
    let q = r.q || S.escritas[r.id] || '';
    if (!q && (r.de === S.eu || r.dia <= S.dia)) q = (await lerTexto(`respostas/${r.id}/textos/pergunta`))?.q || '';
    const textos = {};
    if (r.quem?.[S.eu]) textos[S.eu] = await lerTexto(`respostas/${r.id}/textos/${S.eu}`);
    if (r.quem?.[S.outro] && r.quem?.[S.eu]) textos[S.outro] = await lerTexto(`respostas/${r.id}/textos/${S.outro}`);
    return { ...r, q, textos };
  }));
  const copia = {
    versao: 1,
    exportadoEm: new Date().toISOString(),
    barco: S.barco,
    datas: S.datas,
    planos: S.planos,
    memorias,
    cartas,
    respostas,
    bilhetes: S.falas,
    habitos: S.habitos,
    rascunhos: S.rascunhos,
  };
  if (typeof document !== 'undefined') {
    const blob = new Blob([JSON.stringify(copia, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nosso-cantinho-${hoje()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return copia;
}
