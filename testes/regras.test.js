/* Roda com o emulador: npm run testar:regras */
import test, { after, before, beforeEach } from 'node:test';
import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { arrayUnion, collection, deleteDoc, doc, getDoc, getDocs, setDoc, updateDoc, writeBatch } from 'firebase/firestore';

const COD = 'abcdefghjkmn', CID = 'barco';
let amb, ana, bia, eva, solto;
const p = (db, c) => doc(db, ...c.split('/'));
before(async () => { amb = await initializeTestEnvironment({ projectId: 'demo-cantinho', firestore: { rules: readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8') } }); });
after(() => amb.cleanup());
beforeEach(async () => {
  await amb.clearFirestore();
  [ana, bia, eva] = ['ana', 'bia', 'eva'].map((u) => amb.authenticatedContext(u).firestore()); solto = amb.unauthenticatedContext().firestore();
  await setDoc(p(ana, `cantinhos/${CID}`), { membros: ['ana'], pessoas: { a: { nome: 'Ana' }, b: null }, convite: COD, reservado: 'Bia', contador: 'c' });
  await setDoc(p(ana, `convites/${COD}`), { cantinho: CID, nome: 'Ana' });
});
const entrar = (db, uid, chave = COD, mais = {}) => updateDoc(p(db, `cantinhos/${CID}`), { membros: arrayUnion(uid), 'pessoas.b': { nome: 'X' }, chave, ...mais });

test('convite: com o código dá para ver, sem ele não dá para listar', async () => {
  await assertSucceeds(getDoc(p(solto, `convites/${COD}`)));
  await assertFails(getDocs(collection(eva, 'convites')));
  await assertFails(setDoc(p(eva, 'convites/zzzzzzzzzzzz'), { cantinho: CID }));
});
test('entrar no barco exige o código certo e só há dois lugares', async () => {
  await assertFails(entrar(bia, 'bia', 'errado'));
  await assertFails(entrar(bia, 'bia', COD, { contador: 'outro' }));
  await assertFails(entrar(bia, 'bia', COD, { 'pessoas.a': { nome: 'Trocada' } }));
  await assertSucceeds(entrar(bia, 'bia'));
  await assertFails(entrar(eva, 'eva'));
  await assertSucceeds(deleteDoc(p(bia, `convites/${COD}`)));
});
test('quem está fora não lê nem escreve nada', async () => {
  await setDoc(p(ana, `cantinhos/${CID}/planos/1`), { titulo: 'x' });
  for (const db of [eva, solto]) {
    await assertFails(getDoc(p(db, `cantinhos/${CID}`)));
    await assertFails(getDocs(collection(db, 'cantinhos', CID, 'planos')));
    await assertFails(setDoc(p(db, `cantinhos/${CID}/planos/2`), { titulo: 'y' }));
  }
  await assertFails(setDoc(p(ana, `cantinhos/${CID}/inventada/1`), { a: 1 }));
  await assertFails(getDoc(p(ana, 'usuarios/bia')));
  await assertFails(getDocs(collection(ana, 'usuarios/bia/rascunhos')));
});
test('cada um só muda o que é seu', async () => {
  await entrar(bia, 'bia');
  await assertSucceeds(updateDoc(p(bia, `cantinhos/${CID}`), { 'pessoas.b': { nome: 'Bia' } }));
  await assertFails(updateDoc(p(bia, `cantinhos/${CID}`), { 'pessoas.a': { nome: 'Outra' } }));
  await assertFails(updateDoc(p(bia, `cantinhos/${CID}`), { membros: ['bia'] }));
  await assertSucceeds(setDoc(p(bia, `cantinhos/${CID}/climas/b`), { c: 'sol' }));
  await assertFails(setDoc(p(bia, `cantinhos/${CID}/climas/a`), { c: 'sol' }));
  await assertSucceeds(setDoc(p(bia, `cantinhos/${CID}/remadas/2026-12-14~b`), { m: {} }));
  await assertFails(setDoc(p(bia, `cantinhos/${CID}/remadas/2026-12-14~a`), { m: {} }));
});
test('a resposta do outro só abre depois da sua', async () => {
  await entrar(bia, 'bia');
  const r = (q) => `cantinhos/${CID}/respostas/2026-12-15/textos/${q}`;
  await setDoc(p(ana, r('a')), { t: 'oi' });
  await assertFails(getDoc(p(bia, r('a'))));
  await assertSucceeds(setDoc(p(bia, r('b')), { t: 'olá' }));
  await assertSucceeds(getDoc(p(bia, r('a'))));
  await assertFails(setDoc(p(bia, r('a')), { t: 'mexi' }));
});
test('pergunta escrita por alguém: surpresa até o dia chegar, e quem perguntou também só lê depois de responder', async () => {
  await entrar(bia, 'bia');
  const r = (id, t) => `cantinhos/${CID}/respostas/${id}${t ? `/textos/${t}` : ''}`;
  const escreve = (db, id, de, abreMs, q = 'E aí?') => { const l = writeBatch(db); l.set(p(db, r(id)), { dia: id.slice(0, 10), de, abreMs, quem: {} }); l.set(p(db, r(id, 'pergunta')), { q }); return l.commit(); };
  const amanha = Date.now() + 864e5, A = '2026-12-16~a';
  await assertSucceeds(escreve(ana, A, 'a', amanha)); await assertSucceeds(escreve(ana, A, 'a', amanha, 'Mudei de ideia')); await assertSucceeds(getDoc(p(ana, r(A, 'pergunta'))));
  await assertFails(getDoc(p(bia, r(A, 'pergunta')))); await assertSucceeds(getDoc(p(bia, r(A)))); await assertSucceeds(getDocs(collection(bia, 'cantinhos', CID, 'respostas')));
  await assertFails(updateDoc(p(bia, r(A)), { abreMs: 0 })); await assertFails(escreve(bia, A, 'a', 0)); await assertFails(escreve(bia, '2026-12-17~a', 'a', amanha)); await assertFails(deleteDoc(p(bia, r(A))));
  const tira = writeBatch(ana); tira.delete(p(ana, r(A, 'pergunta'))); tira.delete(p(ana, r(A))); await assertSucceeds(tira.commit());
  /* O dia chegou. */
  await assertSucceeds(escreve(ana, A, 'a', amanha)); await amb.withSecurityRulesDisabled((c) => updateDoc(p(c.firestore(), r(A)), { abreMs: Date.now() - 1000 }));
  await assertSucceeds(getDoc(p(bia, r(A, 'pergunta')))); await assertFails(setDoc(p(ana, r(A, 'pergunta')), { q: 'tarde demais' })); await assertFails(deleteDoc(p(ana, r(A))));
  const responde = writeBatch(bia); responde.set(p(bia, r(A)), { dia: '2026-12-16', q: 'E aí?', quem: { b: true } }, { merge: true }); responde.set(p(bia, r(A, 'b')), { t: 'oi' }); await assertSucceeds(responde.commit());
  await assertFails(getDoc(p(ana, r(A, 'b')))); await assertSucceeds(setDoc(p(ana, r(A, 'a')), { t: 'eu' })); await assertSucceeds(getDoc(p(ana, r(A, 'b')))); await assertFails(setDoc(p(ana, r(A, 'b')), { t: 'mexi' }));
});
test('as duas respostas ao mesmo tempo não se apagam', async () => {
  await entrar(bia, 'bia');
  const c = `cantinhos/${CID}/respostas/2026-12-15`, marca = (l) => ({ dia: '2026-12-15', q: 'x', quem: { [l]: true } });
  await Promise.all([setDoc(p(ana, c), marca('a'), { merge: true }), setDoc(p(bia, c), marca('b'), { merge: true })]);
  const r = await getDoc(p(ana, c)); if (!r.data().quem.a || !r.data().quem.b) throw new Error(JSON.stringify(r.data()));
});
test('memória às cegas segue a mesma regra; a comum fica aberta', async () => {
  await entrar(bia, 'bia');
  for (const [id, cego] of [['m1', true], ['m2', false]]) { await setDoc(p(ana, `cantinhos/${CID}/memorias/${id}`), { cego, contou: { a: true } }); await setDoc(p(ana, `cantinhos/${CID}/memorias/${id}/textos/a`), { frase: 'x' }); }
  await assertFails(getDoc(p(bia, `cantinhos/${CID}/memorias/m1/textos/a`)));
  await assertFails(updateDoc(p(bia, `cantinhos/${CID}/memorias/m1`), { cego: false }));
  await assertFails(updateDoc(p(bia, `cantinhos/${CID}/memorias/m1`), { 'contou.a': false }));
  await assertFails(deleteDoc(p(bia, `cantinhos/${CID}/memorias/m1/textos/a`)));
  await assertSucceeds(updateDoc(p(bia, `cantinhos/${CID}/memorias/m1`), { titulo: 'Outro nome' }));
  await assertSucceeds(getDoc(p(bia, `cantinhos/${CID}/memorias/m2/textos/a`)));
});
test('carta: fechada até abrir, e com data não abre antes', async () => {
  await entrar(bia, 'bia');
  const c = (id) => `cantinhos/${CID}/cartas/${id}`;
  const entrega = (id, abreMs) => { const l = writeBatch(ana); l.set(p(ana, c(id)), { de: 'a', abreMs, abertaEm: null }); l.set(p(ana, `${c(id)}/textos/carta`), { texto: 'x' }); return l.commit(); };
  await assertSucceeds(entrega('livre', 0)); await assertSucceeds(entrega('futura', Date.now() + 864e5));
  await assertFails(getDoc(p(bia, `${c('livre')}/textos/carta`)));
  await assertFails(updateDoc(p(bia, c('futura')), { abertaEm: Date.now() }));
  await assertFails(updateDoc(p(bia, c('futura')), { abreMs: 0 }));
  await assertSucceeds(updateDoc(p(bia, c('livre')), { abertaEm: Date.now() }));
  await assertSucceeds(getDoc(p(bia, `${c('livre')}/textos/carta`)));
  await assertFails(entrega('livre', 0));
  await assertFails(deleteDoc(p(bia, c('livre'))));
  await assertFails(setDoc(p(bia, c('falsa')), { de: 'a', abertaEm: null }));
});
test('estrela cadente: cada um manda a sua, e ninguém mexe depois', async () => {
  await entrar(bia, 'bia');
  const e = (id) => `cantinhos/${CID}/estrelas/${id}`;
  await assertSucceeds(setDoc(p(bia, e('1')), { de: 'b', em: Date.now() }));
  await assertSucceeds(getDoc(p(ana, e('1'))));
  await assertSucceeds(getDocs(collection(ana, 'cantinhos', CID, 'estrelas')));
  await assertFails(setDoc(p(bia, e('2')), { de: 'a', em: Date.now() }));
  await assertFails(setDoc(p(bia, e('3')), { de: 'b', em: Date.now(), texto: 'oi' }));
  await assertFails(setDoc(p(bia, e('4')), { de: 'b', em: 'agora' }));
  await assertFails(updateDoc(p(ana, e('1')), { em: 1 }));
  await assertFails(updateDoc(p(bia, e('1')), { em: 1 }));
  await assertFails(deleteDoc(p(ana, e('1'))));
  await assertFails(setDoc(p(eva, e('5')), { de: 'b', em: Date.now() }));
  await assertFails(getDoc(p(eva, e('1'))));
});
test('nome do barco: qualquer um dos dois muda, com até 20 letras', async () => {
  await entrar(bia, 'bia');
  const c = `cantinhos/${CID}`;
  await assertSucceeds(updateDoc(p(bia, c), { nome: 'Estrela do Norte' }));
  await assertSucceeds(updateDoc(p(ana, c), { nome: 'x'.repeat(20) }));
  await assertFails(updateDoc(p(ana, c), { nome: 'x'.repeat(21) }));
  await assertFails(updateDoc(p(ana, c), { nome: 7 }));
  await assertSucceeds(updateDoc(p(ana, c), { nome: null }));
  await assertFails(updateDoc(p(eva, c), { nome: 'De fora' }));
});
test('presença: cada um avisa a sua, também quando sai', async () => {
  await entrar(bia, 'bia');
  await assertSucceeds(setDoc(p(bia, `cantinhos/${CID}/presenca/b`), { em: Date.now(), fora: true }));
  await assertFails(setDoc(p(bia, `cantinhos/${CID}/presenca/a`), { em: Date.now() }));
  await assertSucceeds(getDoc(p(ana, `cantinhos/${CID}/presenca/b`)));
});
