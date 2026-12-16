/* Liga o app ao Firebase: contas (Authentication) e dados (Cloud Firestore). */
import * as fb from '../../externo/firebase.js';

export function criarFirebase(config) {
  const { emulador, ...chaves } = config;
  const app = fb.initializeApp(chaves);
  const auth = fb.initializeAuth(app, { persistence: [fb.indexedDBLocalPersistence, fb.browserLocalPersistence] });
  let db;
  /* Com a cópia local, o app abre e aceita mudanças sem internet. Navegação anônima pode não deixar. */
  try { db = fb.initializeFirestore(app, { localCache: fb.persistentLocalCache({ tabManager: fb.persistentMultipleTabManager() }) }); } catch { db = fb.initializeFirestore(app, { localCache: fb.memoryLocalCache() }); }
  if (emulador) { fb.connectAuthEmulator(auth, emulador.auth, { disableWarnings: true }); fb.connectFirestoreEmulator(db, emulador.host, emulador.porta); }
  auth.languageCode = 'pt-BR';

  const d = (caminho) => fb.doc(db, caminho);
  let tardia = () => {};
  /* Sem internet, o Firestore guarda a mudança e envia depois. A tela não fica esperando por isso. */
  const enviar = (p) => {
    let solta = false;
    p.catch((e) => solta && tardia(e));
    if (navigator.onLine === false) { solta = true; return Promise.resolve(); }
    return Promise.race([p, new Promise((ok) => setTimeout(() => { solta = true; ok(); }, 6000))]);
  };
  const por = { gravar: (l, c, v) => l.set(d(c), v), juntar: (l, c, v) => l.set(d(c), v, { merge: true }), atualizar: (l, c, v) => l.update(d(c), v), apagar: (l, c) => l.delete(d(c)) };

  return {
    simulada: false,
    limiteFoto: 480000,
    quandoFalhar(f) { tardia = f; },
    conta: {
      observar: (f) => fb.onAuthStateChanged(auth, (u) => f(u ? { uid: u.uid, email: u.email } : null)),
      criar: async (email, senha) => { const { user } = await fb.createUserWithEmailAndPassword(auth, email, senha); return { uid: user.uid, email: user.email }; },
      entrar: (email, senha) => fb.signInWithEmailAndPassword(auth, email, senha),
      esqueci: (email) => fb.sendPasswordResetEmail(auth, email),
      sair: () => fb.signOut(auth),
    },
    /* Ao abrir de novo, o Firestore entrega primeiro o que ficou guardado no aparelho. Se nada mudou no servidor, ele não avisaria
       de novo, e uma lista vazia (sem hábitos, sem planos) ficaria esperando para sempre. Por isso as escutas pedem também o aviso
       de quando o servidor confirma; na lista, só esse aviso a mais é repassado, e não o de cada gravação confirmada. */
    ouvir: (caminho, f, erro) => fb.onSnapshot(d(caminho), { includeMetadataChanges: true }, (s) => { if (s.exists() || !s.metadata.fromCache) f(s.exists() ? s.data() : null); }, erro),
    ouvirLista(caminho, { ordem, limite } = {}, f, erro) {
      const q = fb.query(fb.collection(db, caminho), ...(ordem ? [fb.orderBy(ordem[0], ordem[1] || 'asc')] : []), ...(limite ? [fb.limit(limite)] : []));
      let antes = null;
      return fb.onSnapshot(q, { includeMetadataChanges: true }, (s) => {
        const doServidor = !s.metadata.fromCache;
        if (antes === doServidor && !s.docChanges().length) return;
        antes = doServidor;
        f(s.docs.map((x) => ({ ...x.data(), id: x.id })), { doServidor });
      }, erro);
    },
    async ler(caminho, { guardado = false } = {}) {
      if (guardado) try { const c = await fb.getDocFromCache(d(caminho)); if (c.exists()) return c.data(); } catch { /* não está no aparelho */ }
      const s = await fb.getDoc(d(caminho));
      return s.exists() ? s.data() : null;
    },
    gravar: (caminho, dados) => enviar(fb.setDoc(d(caminho), dados)),
    atualizar: (caminho, campos) => enviar(fb.updateDoc(d(caminho), campos)),
    apagar: (caminho) => enviar(fb.deleteDoc(d(caminho))),
    lote(ops) { const l = fb.writeBatch(db); for (const [op, c, v] of ops) por[op](l, c, v); return enviar(l.commit()); },
    novoId: () => fb.doc(fb.collection(db, 'x')).id,
    unir: (v) => fb.arrayUnion(v),
  };
}
