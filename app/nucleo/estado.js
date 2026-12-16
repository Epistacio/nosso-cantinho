/* Um estado só para o app inteiro. Quem muda avisa, e a tela se redesenha uma vez por quadro. */
import { useLayoutEffect, useState } from '../../externo/preact.js';
import { hoje, periodo } from './datas.js';

const vazio = () => ({
  eu: null, outro: null, cid: null, barco: null, pessoas: {}, pronto: {},
  datas: [], planos: [], memorias: [], falas: [], respostas: {}, escritas: {}, habitos: [], remadas: {}, semanas: {}, cartas: [], climas: {}, gestos: {}, presenca: {}, estrelas: [], rascunhos: [], ideiaNova: null,
});
export const S = { fase: 'abrindo', embarcando: false, problema: '', uid: null, email: '', convite: null, aba: 'hoje', folha: null, aviso: null, dia: hoje(), periodo: periodo(), ...vazio() };
export const limpar = () => Object.assign(S, vazio(), { folha: null, aviso: null, aba: 'hoje' });

const ouvintes = new Set();
let pedido = false, versao = 0;
export function mudar(novo) {
  if (novo) Object.assign(S, novo);
  versao++;
  if (pedido) return;
  pedido = true;
  queueMicrotask(() => { pedido = false; for (const f of ouvintes) f(); });
}
export function useEstado() {
  const [, repinta] = useState(0), vista = versao;
  /* Se algo mudou entre o desenho e a inscrição, desenha de novo. */
  useLayoutEffect(() => { const f = () => repinta((n) => n + 1); ouvintes.add(f); if (vista !== versao) f(); return () => ouvintes.delete(f); }, []);
  return S;
}
export const pessoa = (lado) => S.pessoas[lado] || null;
export const nome = (lado) => S.pessoas[lado]?.nome || S.barco?.reservado || 'Alguém';

/* Folhas: uma por vez. No Android, o botão voltar fecha a folha em vez de sair do app. */
const TEM_VOLTAR = typeof navigator !== 'undefined' && /android/i.test(navigator.userAgent);
export function abrir(tipo, args = {}) {
  if (TEM_VOLTAR && !S.folha) try { history.pushState({ folha: true }, ''); } catch { /* sem histórico, segue sem */ }
  mudar({ folha: { tipo, n: Date.now() + Math.random(), ...args } });
}
/** Depois de salvar: passa para outra folha, a não ser que a pessoa já tenha fechado esta. */
export const seguir = (tipo, args) => { if (S.folha && !S.folha.saindo) abrir(tipo, args); };
function recolher() {
  const n = S.folha?.n;
  if (!n || S.folha.saindo) return;
  mudar({ folha: { ...S.folha, saindo: true } });
  setTimeout(() => { if (S.folha?.n === n) mudar({ folha: null }); }, 190);
}
export function fechar() {
  if (!S.folha) return;
  if (TEM_VOLTAR && history.state?.folha) history.back(); else recolher();
}
if (TEM_VOLTAR) addEventListener('popstate', recolher);

let relogio = 0;
/** Recado curto no pé da tela. Com ação, fica mais tempo. */
export function avisar(texto, acao = null) {
  clearTimeout(relogio);
  mudar({ aviso: { texto, acao, n: Date.now() } });
  relogio = setTimeout(() => mudar({ aviso: null }), acao ? 7000 : 3600);
}
export const calarAviso = () => { clearTimeout(relogio); mudar({ aviso: null }); };
/** Recado que espera a vez: só aparece quando não há outro recado nem folha aberta e o app está na tela.
    antes() roda na hora de mostrar e pode desistir. Devolve a função que cancela a espera. */
export function avisarNaVez(texto, antes = () => true) {
  let t = setTimeout(function olha() {
    if (S.aviso || S.folha || document.hidden) { t = setTimeout(olha, 900); return; }
    if (antes()) avisar(texto);
  }, 1600);
  return () => clearTimeout(t);
}

/** A virada do dia e a cor do céu acompanham o relógio do aparelho. */
export function acertarRelogio() {
  const d = hoje(), p = periodo();
  document.documentElement.dataset.hora = p;
  if (d !== S.dia || p !== S.periodo) mudar({ dia: d, periodo: p });
}
