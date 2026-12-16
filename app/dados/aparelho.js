/* Guarda tudo neste aparelho, sem conta e sem internet. Serve para experimentar o app.
   Tem as mesmas funções de firebase.js, então o resto do app não sabe a diferença.
   `cofre` decide onde os dados dormem: localStorage, outro lugar, ou lugar nenhum. */
const copia = (x) => (x === undefined ? undefined : structuredClone(x));
const UNIR = '__unir';

function aplicar(alvo, campos) {
  for (const [k, v] of Object.entries(campos)) {
    const partes = k.split('.'), fim = partes.pop();
    let o = alvo;
    for (const p of partes) o = o[p] = { ...(o[p] || {}) };
    if (v && typeof v === 'object' && UNIR in v) o[fim] = [...new Set([...(o[fim] || []), v[UNIR]])]; else o[fim] = copia(v);
  }
  return alvo;
}

const simples = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const juntar = (a, b) => (simples(a) && simples(b) ? Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => [k, k in b ? juntar(a[k], b[k]) : a[k]])) : b);

export function criarAparelho(cofre = null, inicial = null) {
  const docs = new Map(Object.entries(inicial?.docs || {})), contas = new Map(Object.entries(inicial?.contas || {}));
  let quem = inicial?.quem || null;
  const deDoc = new Map(), deLista = new Map(), deConta = new Set();
  const pai = (c) => c.slice(0, c.lastIndexOf('/'));
  const lista = (caminho, { ordem, limite } = {}) => {
    let l = [];
    for (const [c, d] of docs) if (pai(c) === caminho) l.push({ ...copia(d), id: c.slice(caminho.length + 1) });
    if (ordem) l.sort((x, y) => (x[ordem[0]] < y[ordem[0]] ? -1 : x[ordem[0]] > y[ordem[0]] ? 1 : 0) * (ordem[1] === 'desc' ? -1 : 1));
    return limite ? l.slice(0, limite) : l;
  };
  const contar = (caminho) => {
    for (const f of deDoc.get(caminho) || []) f(copia(docs.get(caminho)) ?? null);
    for (const [f, o] of deLista.get(pai(caminho)) || []) f(lista(pai(caminho), o));
  };
  const por = (caminho, dados) => {
    if (dados === null) docs.delete(caminho); else docs.set(caminho, dados);
    cofre?.salvar?.(caminho, copia(dados), { docs, contas, quem });
  };
  const fazer = (op, caminho, dados) => {
    if (op === 'gravar') por(caminho, copia(dados));
    else if (op === 'juntar') por(caminho, juntar(docs.get(caminho), copia(dados)));
    else if (op === 'apagar') por(caminho, null);
    else { if (!docs.has(caminho)) throw Object.assign(new Error('nao-existe'), { code: 'not-found' }); por(caminho, aplicar({ ...docs.get(caminho) }, dados)); }
  };
  const entrar = (uid) => { quem = uid; cofre?.salvar?.(null, null, { docs, contas, quem }); const u = uid ? { uid, email: [...contas].find(([, v]) => v === uid)?.[0] || '' } : null; for (const f of deConta) f(u); };
  const erro = (code) => Object.assign(new Error(code), { code });

  return {
    simulada: true,
    limiteFoto: 190000,
    conta: {
      observar(f) { deConta.add(f); queueMicrotask(() => f(quem ? { uid: quem, email: [...contas].find(([, v]) => v === quem)?.[0] || '' } : null)); return () => deConta.delete(f); },
      async criar(email) { if (contas.has(email)) throw erro('auth/email-already-in-use'); const uid = `u${contas.size + 1}${Math.random().toString(36).slice(2, 7)}`; contas.set(email, uid); entrar(uid); return { uid, email }; },
      async entrar(email) { if (!contas.has(email)) throw erro('auth/invalid-credential'); entrar(contas.get(email)); },
      async esqueci() {},
      async sair() { entrar(null); },
    },
    entrarComo: entrar,
    ouvir(caminho, f) { const s = deDoc.get(caminho) || new Set(); deDoc.set(caminho, s); s.add(f); queueMicrotask(() => s.has(f) && f(copia(docs.get(caminho)) ?? null)); return () => s.delete(f); },
    ouvirLista(caminho, o, f) { const m = deLista.get(caminho) || new Map(); deLista.set(caminho, m); m.set(f, o); queueMicrotask(() => m.has(f) && f(lista(caminho, o))); return () => m.delete(f); },
    async ler(caminho) { return copia(docs.get(caminho)) ?? null; },
    async gravar(caminho, dados) { fazer('gravar', caminho, dados); contar(caminho); },
    async atualizar(caminho, campos) { fazer('atualizar', caminho, campos); contar(caminho); },
    async apagar(caminho) { fazer('apagar', caminho); contar(caminho); },
    async lote(ops) { for (const [op, c, d] of ops) fazer(op, c, d); for (const c of new Set(ops.map((o) => o[1]))) contar(c); },
    novoId: () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
    unir: (v) => ({ [UNIR]: v }),
    docs,
  };
}

/* Cofre no próprio navegador. */
const CHAVE = 'nosso-cantinho-teste';
export function doNavegador() {
  let inicial = null, espera = 0;
  try { inicial = JSON.parse(localStorage.getItem(CHAVE) || 'null'); } catch { /* começa vazio */ }
  const cofre = {
    salvar(_c, _d, { docs, contas, quem }) {
      clearTimeout(espera);
      espera = setTimeout(() => { try { localStorage.setItem(CHAVE, JSON.stringify({ docs: Object.fromEntries(docs), contas: Object.fromEntries(contas), quem })); } catch { /* sem espaço: segue só na memória */ } }, 150);
    },
  };
  return criarAparelho(cofre, inicial);
}
