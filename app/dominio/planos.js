import { sem } from './figurinhas.js';

export const TIPOS = [
  { id: 'cinema', nome: 'Cinema', cor: '#f4a3ad' }, { id: 'comer', nome: 'Comer', cor: '#a9d9d4' }, { id: 'sair', nome: 'Passear', cor: '#ffd58a' },
  { id: 'casa', nome: 'Em casa', cor: '#e6c3e6' }, { id: 'viajar', nome: 'Viajar', cor: '#b5dcef' },
];
export const MOMENTO = { id: 'momento', nome: 'Momento', cor: '#ffc59a' };
export const tipoDe = (id) => TIPOS.find((t) => t.id === id) || MOMENTO;
export const CUSTOS = ['De graça', 'Baratinho', 'Caprichado'];
/* Todos os assuntos que uma ideia pode ter. */
export const TEMAS = [...TIPOS, { id: 'outro', nome: 'Outros' }];
/** Para o dia em que não vem nada na cabeça: [ideia, custo]. */
export const IDEIAS = [
  ['Provar um sushi novo', 2], ['Escolher um filme às cegas', 1], ['Ver o pôr do sol', 0], ['Cozinhar uma receita nova', 1], ['Boliche', 1], ['Piquenique no parque', 1], ['Noite de jogos', 0], ['Cachoeira num bate e volta', 1],
  ['Maratona de trilogia em casa', 0], ['Caminhar num lugar novo', 0], ['Um fim de semana fora', 2], ['Sessão da meia-noite', 1], ['Montar um quebra-cabeça', 1], ['Café da manhã na padaria', 1], ['Filme da infância de cada um', 0], ['Praia de rio', 1],
  ['Karaokê', 1], ['Andar de bicicleta', 0], ['Acampar uma noite', 1], ['Fazer pizza em casa', 1], ['Ver as estrelas', 0], ['Feira de domingo', 0], ['Museu com história inventada', 1], ['Pintar uma tela juntos', 1],
  ['Trilha cedinho', 0], ['Show de uma banda que ninguém conhece', 1], ['Sorvete antes do jantar', 1], ['Dia inteiro sem celular', 0], ['Aprender uma dança', 0], ['Ler o mesmo livro', 1], ['Patins na orla', 1], ['Festival de pastel', 1],
  ['Montar uma playlist dos dois', 0], ['Plantar alguma coisa', 1], ['Ensaio de fotos no celular', 0], ['Jantar à luz de vela', 1], ['Fondue num dia frio', 2], ['Escape room', 2], ['Jogo no estádio', 1], ['Nadar à noite', 0],
  ['Doar o que não usamos', 0], ['Escolher o presente um do outro', 1], ['Caiaque', 1], ['Churrasco só nosso', 1], ['Peça de teatro', 1], ['Dormir numa pousada', 2], ['Cerâmica', 2], ['Soneca na rede', 0],
];
/* Palavras que não mudam a ideia: "Ir ao cinema" e "Cinema" são a mesma coisa. */
const VAZIAS = new Set('a ao aos as com da das de do dos e em esse essa la na no nas nos num numa o os pra pro para por um uma umas uns ir fazer ver comer tomar assistir jogar andar visitar conhecer provar experimentar novo nova junto juntos gente'.split(' '));
const miolo = (s) => [...new Set(sem(s).split(/[^a-z0-9]+/).filter((w) => w && !VAZIAS.has(w)).map((w) => w.replace(/s$/, '')))].sort().join(' ');
/** A ideia que já diz a mesma coisa, mesmo escrita um pouco diferente. */
export function parecida(titulo, planos, menos = null) {
  const m = miolo(titulo);
  return (m && vivos(planos).find((p) => p.id !== menos && miolo(p.titulo) === m)) || null;
}
/** Ideias que ainda não estão no mural, começando de um ponto qualquer. */
export function sugerir(planos, desde = 0, n = 3) {
  const tem = new Set(planos.map((p) => miolo(p.titulo))), livres = IDEIAS.filter(([t]) => !tem.has(miolo(t)));
  return Array.from({ length: Math.min(n, livres.length) }, (_, k) => livres[(desde + k) % livres.length]);
}
export const querem = (p) => (p.quer?.a ? 1 : 0) + (p.quer?.b ? 1 : 0);
export const vivos = (planos) => planos.filter((p) => !p.feito);

/** O que tem data vem primeiro, do mais perto ao mais longe. Depois, da ideia mais nova para a mais antiga. */
export const ordenar = (planos) => { const l = vivos(planos); return [...l.filter((p) => p.quando).sort((x, y) => (x.quando || '').localeCompare(y.quando || '')), ...l.filter((p) => !p.quando).sort((x, y) => (y.em || 0) - (x.em || 0))]; };
/** Os filtros que fazem sentido para a lista de agora: [id, nome, teste]. */
export function filtros(planos) {
  const l = vivos(planos), todos = [['data', 'Com data', (p) => !!p.quando], ['dois', 'Os dois querem', (p) => querem(p) === 2], ...TEMAS.map((t) => [t.id, t.nome, (p) => (TEMAS.some((x) => x.id === p.tipo) ? p.tipo : 'outro') === t.id])];
  return todos.filter(([, , f]) => { const n = l.filter(f).length; return n > 0 && n < l.length; });
}
export const procurar = (planos, texto) => { const ws = sem(texto).split(/\s+/).filter(Boolean); return planos.filter((p) => { const t = sem(`${p.titulo} ${p.nota || ''}`); return ws.every((w) => t.includes(w)); }); };
/** Reparte em colunas: cada ficha vai para a que está mais curta. A altura é estimada pelo tamanho do título. */
export function colunas(lista, n) {
  const cs = Array.from({ length: n }, () => ({ h: 0, l: [] }));
  for (const p of lista) { const c = cs.reduce((a, b) => (b.h < a.h - 1 ? b : a)); c.l.push(p); c.h += 135 + Math.ceil(p.titulo.length / 16) * 27 + (p.quando ? 34 : 0); }
  return cs.map((c) => c.l);
}
/** Quem entra no sorteio com as opções escolhidas. */
export const candidatos = (planos, { lugar = 'tanto', barato = false } = {}) => vivos(planos).filter((p) => (lugar === 'tanto' || (lugar === 'casa') === (p.tipo === 'casa')) && (!barato || (p.custo ?? 1) < 2));
const CHANCE_DOS_DOIS = 0.7;
/** O sorteio cai no que os dois querem 7 em cada 10 vezes e no que só um quer nas outras 3; dentro de cada grupo, todos têm a
    mesma chance. Se um grupo está vazio, vale o outro. Ideia que ninguém quer só entra quando não sobra outra.
    O último sorteado não repete em seguida. */
export function sortear(lista, anterior = null, acaso = Math.random) {
  const livres = lista.length > 1 ? lista.filter((p) => p.id !== anterior) : lista;
  const dois = livres.filter((p) => querem(p) === 2), um = livres.filter((p) => querem(p) === 1);
  const grupo = dois.length && um.length ? (acaso() < CHANCE_DOS_DOIS ? dois : um) : dois.length ? dois : um.length ? um : livres;
  return grupo[Math.floor(acaso() * grupo.length)] || null;
}
