import test from 'node:test';
import assert from 'node:assert/strict';
import { entre, segunda, somaDias, somaMeses, dataCurta, dataHora, periodo } from '../app/nucleo/datas.js';
import { contador, proximas } from '../app/dominio/proximas.js';
import { ESCOLHAS, PAPEIS, adivinhar, figDe, papelDe, pintar, proximoPapel, soEmoji } from '../app/dominio/figurinhas.js';
import { IDEIAS, candidatos, colunas, filtros, ordenar, parecida, procurar, sortear, sugerir } from '../app/dominio/planos.js';
import { contas } from '../app/dominio/habitos.js';
import { climaDoDia } from '../app/dominio/climas.js';
import { alternar, gestoPara, gestosDeHoje, jaCuidou } from '../app/dominio/gestos.js';
import { PERGUNTAS, doDia, faltaResponder, perguntaDe, podeLer } from '../app/dominio/perguntas.js';
import { rotulo, trancada, chegouAHora } from '../app/dominio/cartas.js';
import { proximoPasso } from '../app/dominio/passo.js';
import { lugarDoAparelho, luaEm, sombraDaLua } from '../app/dominio/lua.js';
import { CONSTELACAO, RITMO, SOLTAS, acesas, novasNoCeu, paraMim, presente, vence } from '../app/dominio/ceu.js';
import { maoDeDentro } from '../app/desenho/pessoa.js';
import { letraDaVela } from '../app/desenho/barco.js';

test('datas: diferença, soma de meses no fim do mês e começo da semana', () => {
  assert.equal(entre('2026-06-01', '2026-12-15'), 197);
  assert.equal(somaMeses('2026-01-31', 1), '2026-02-28');
  assert.equal(somaMeses('2027-11-30', 3), '2028-02-29');
  assert.equal(somaDias('2026-12-31', 1), '2027-01-01');
  assert.equal(segunda('2026-12-13'), '2026-12-07');
  assert.equal(segunda('2026-12-14'), '2026-12-14');
  assert.match(dataHora('2026-12-19T19:30'), /^Sábado, 19 de dez, 19h30$/);
});
test('o céu muda nas horas certas', () => {
  const h = (a, b = 0) => periodo(new Date(2026, 0, 1, a, b));
  assert.deepEqual([h(4, 59), h(5), h(9), h(16, 29), h(16, 30), h(18, 45)], ['noite', 'manha', 'dia', 'dia', 'tarde', 'noite']);
});
test('contador e próximas datas', () => {
  const datas = [{ id: 'c', titulo: 'o dia', frase: 'desde que a gente se conheceu', data: '2026-06-01' }];
  assert.deepEqual(contador(datas[0], '2026-12-15'), { n: 197, falta: false, texto: 'desde que a gente se conheceu' });
  assert.equal(contador({ data: '2027-01-01', titulo: 'a viagem' }, '2026-12-30').texto, 'até a viagem');
  const l = proximas({ datas, principal: 'c', pessoas: { a: { nome: 'Ana', niver: '03-20' }, b: { nome: 'Bia', niver: '12-14' } }, planos: [{ id: 'p', titulo: 'Cinema', quando: '2026-12-19T19:00' }, { id: 'q', titulo: 'Feito', quando: '2026-12-19', feito: 'x' }], eu: 'a', hoje: '2026-12-15' });
  assert.deepEqual(l.map((x) => [x.n, x.titulo]), [[3, '200 dias'], [4, 'Cinema'], [17, '7 meses'], [95, 'Seu aniversário'], [364, 'Aniversário de Bia']]);
});
test('sorteio: 7 em cada 10 caem no que os dois querem, 3 no que só um quer', () => {
  const dois = [{ id: 'd1', quer: { a: true, b: true } }, { id: 'd2', quer: { a: true, b: true } }];
  const um = [{ id: 'u1', quer: { a: true } }, { id: 'u2', quer: { b: true } }, { id: 'u3', quer: { a: true } }];
  const ninguem = [{ id: 'n1', quer: {} }], todos = [...ninguem, ...um, ...dois];
  const em = (...v) => () => v.shift();
  assert.equal(sortear(todos, null, em(0.69, 0.6)).id, 'd2', 'abaixo de 0,7: o que os dois querem');
  assert.equal(sortear(todos, null, em(0.7, 0.4)).id, 'u2', 'de 0,7 para cima: o que só um quer');
  /* Com um acaso que espalha bem, a conta fecha perto de 70% e 30%, e quem ninguém quer não sai. */
  let x = 7, n = { d: 0, u: 0, n: 0 };
  const acaso = () => { x = (x * 48271) % 2147483647; return x / 2147483647; };
  for (let i = 0; i < 20000; i++) n[sortear(todos, null, acaso).id[0]]++;
  assert.ok(Math.abs(n.d / 20000 - 0.7) < 0.015 && Math.abs(n.u / 20000 - 0.3) < 0.015 && n.n === 0, JSON.stringify(n));
  assert.equal(sortear([...ninguem, ...um], null, em(0.1, 0)).id, 'u1', 'sem nada que os dois querem, vale o que só um quer');
  assert.equal(sortear([...ninguem, ...dois], null, em(0.95, 0.9)).id, 'd2', 'sem nada que só um quer, vale o que os dois querem');
  assert.equal(sortear([...ninguem, dois[0]], 'd1', em(0.1, 0)).id, 'n1', 'quem ninguém quer só entra quando não sobra outra');
  assert.equal(sortear(dois, 'd1', em(0.1, 0.9)).id, 'd2', 'o último sorteado não repete em seguida');
});

test('planos: ordem do mural, filtros e sorteio', () => {
  const ps = [{ id: '1', tipo: 'casa', custo: 0, quer: { a: true, b: true }, em: 1 }, { id: '2', tipo: 'sair', custo: 2, quer: { a: true }, em: 5 }, { id: '3', tipo: 'sair', custo: 1, quando: '2026-12-20', em: 2 }, { id: '4', tipo: 'casa', feito: 'm', em: 9 }, { id: '5', tipo: 'outro', custo: null, quando: '2026-12-18', em: 3 }];
  assert.deepEqual(ordenar(ps).map((p) => p.id), ['5', '3', '2', '1'], 'com data primeiro, do mais perto ao mais longe; depois, da mais nova para a mais antiga');
  assert.deepEqual(filtros(ps).map(([id, , f]) => [id, ps.filter((p) => !p.feito && f(p)).map((p) => p.id)]), [['data', ['3', '5']], ['dois', ['1']], ['sair', ['2', '3']], ['casa', ['1']], ['outro', ['5']]]);
  assert.deepEqual(filtros([ps[1]]), [], 'filtro que não separa nada não aparece');
  assert.deepEqual(candidatos(ps, { lugar: 'sair' }).map((p) => p.id), ['2', '3', '5']);
  assert.deepEqual(candidatos(ps, { lugar: 'casa', barato: true }).map((p) => p.id), ['1']);
  assert.equal(sortear(ps.slice(0, 2), '1', () => 0).id, '2');
  assert.equal(sortear([ps[0]], '1', () => 0.99).id, '1');
  assert.equal(sortear([], null), null);
});
test('planos: busca sem acento, ideia repetida e sugestões', () => {
  const ps = [{ id: '1', titulo: 'Comer sushi' }, { id: '2', titulo: 'Ir ao cinema', nota: 'no Capim Dourado' }, { id: '3', titulo: 'Tomar açaí' }, { id: '4', titulo: 'Boliche', feito: 'm' }];
  assert.deepEqual(procurar(ps, 'ACAI').map((p) => p.id), ['3']);
  assert.deepEqual(procurar(ps, 'dourado cine').map((p) => p.id), ['2']);
  assert.equal(parecida('provar um sushi', ps)?.id, '1'); assert.equal(parecida('Cinema', ps)?.id, '2');
  assert.equal(parecida('Cinema ao ar livre', ps), null); assert.equal(parecida('ir', ps), null); assert.equal(parecida('Boliche', ps), null, 'o que já foi feito pode voltar');
  assert.equal(parecida('Comer sushi', ps, '1'), null, 'a ideia não é parecida com ela mesma');
  assert.ok(!sugerir([{ titulo: 'boliche' }], 0, 99).some(([t]) => t === 'Boliche'));
  assert.equal(sugerir([], IDEIAS.length - 1, 3).length, 3); assert.deepEqual(sugerir(IDEIAS.map(([titulo]) => ({ titulo })), 0), []);
});
test('planos: o mural enche por igual e não troca ninguém de coluna quando carrega mais', () => {
  const ps = Array.from({ length: 300 }, (_, i) => ({ id: String(i), titulo: 'a'.repeat(5 + ((i * 37) % 70)) })), [a, b] = colunas(ps, 2);
  assert.ok(Math.abs(a.length - b.length) < 20); assert.equal(a.length + b.length, 300);
  const antes = colunas(ps.slice(0, 40), 2);
  assert.deepEqual(a.slice(0, antes[0].length), antes[0]); assert.deepEqual(b.slice(0, antes[1].length), antes[1]);
});
test('figurinhas: cada ideia tem uma, mesmo a que não combina com nada', () => {
  const f = (t) => adivinhar(t).fig, tipo = (t) => adivinhar(t).tipo;
  assert.deepEqual(['Comer SUSHI', 'Pôr do sol', 'Ir num bar', 'Jogo do Flamengo', 'Noite de jogos'].map(f), ['🍣', '🌅', '🍻', '⚽', '🎲']);
  assert.deepEqual(['Barra do dia', 'Pará', 'Algo que ninguém pensou'].map(f), ['', '', '']);
  assert.deepEqual([tipo('Filme'), tipo('Filme em casa'), tipo('Algo que ninguém pensou')], ['cinema', 'casa', 'outro']);
  assert.ok(IDEIAS.every(([t]) => f(t)), 'toda sugestão tem figurinha');
  assert.equal(figDe({ id: 'x', titulo: 'Sushi', fig: '🐙' }), '🐙'); assert.equal(figDe({ id: 'x', titulo: 'Algo', papel: 'creme' }), '💡');
  assert.deepEqual(pintar([{ id: 'c' }, { id: 'b', papel: 'creme' }, { id: 'a' }]).map((p) => p.papel), [PAPEIS[1].id, 'creme', PAPEIS[0].id]); assert.equal(papelDe({ papel: 'uva' }).id, 'uva'); assert.equal(proximoPapel([]), PAPEIS[0].id); assert.equal(proximoPapel([{ papel: PAPEIS.at(-1).id }]), PAPEIS[0].id);
  assert.equal(new Set(ESCOLHAS).size, ESCOLHAS.length);
  assert.deepEqual(['oi 🐙', 'abc 5', '🍕👨‍👩‍👧', '🇧🇷'].map(soEmoji), ['🐙', '', '👨‍👩‍👧', '🇧🇷']);
});
test('data curta cabe na fichinha', () => {
  const d = (q) => dataCurta(q, '2026-12-15');
  assert.deepEqual([d('2026-12-15T20:00'), d('2026-12-16T09:30'), d('2026-12-19T19:30'), d('2026-12-22T19:00'), d('2027-01-03')], ['Hoje, 20h', 'Amanhã, 9h30', 'Sáb, 19h30', '22 dez, 19h', '3 jan']);
});
test('hábitos: passar do combinado não conta a mais e a chegada é 80%', () => {
  const hs = [{ id: 'x', vezes: 3 }, { id: 'y', vezes: 2 }], d = (n) => Array.from({ length: 7 }, (_, i) => i < n);
  const r = { 's~a': { m: { x: d(6), y: d(1) } }, 's~b': { m: { x: d(2) } } };
  assert.deepEqual(contas(hs, r, 's'), { fez: 6, marca: 8, total: 10, caminho: 0.75, chegou: false });
  assert.equal(contas([], {}, 's').chegou, false);
});
test('clima e gesto valem só no dia', () => {
  assert.equal(climaDoDia({ dia: '2026-12-14', c: 'sol' }, '2026-12-15'), null);
  assert.equal(climaDoDia({ dia: '2026-12-15', c: 'chuva' }, '2026-12-15').nome, 'Triste');
  assert.equal(gestoPara('chuva'), 'guarda'); assert.equal(gestoPara(undefined), 'oi');
});
test('gestos: ligam, desligam e somam, e as mãos só se soltam quando alguém solta', () => {
  const dia = '2026-12-15', s = { gestos: {}, climas: { b: { dia, c: 'chuva' } }, dia }; let agora = 100;
  const faz = (eu, t) => { s.gestos[eu] = alternar(t, { ...s, eu, outro: eu === 'a' ? 'b' : 'a', agora: agora += 10 }); return gestosDeHoje(s.gestos, s.climas, dia); };
  assert.deepEqual(faz('a', 'mao'), { a: {}, b: {}, maos: true });
  assert.deepEqual(faz('a', 'guarda'), { a: { guarda: true }, b: {}, maos: true });
  assert.deepEqual(faz('a', 'lanterna'), { a: { guarda: true, lanterna: true }, b: {}, maos: true });
  assert.deepEqual(faz('a', 'guarda'), { a: { lanterna: true }, b: {}, maos: true }, 'fechar o guarda-chuva não solta a mão nem apaga a lanterna');
  assert.equal(jaCuidou('guarda', { ...s, eu: 'a', outro: 'b' }), true, 'quem fechou de propósito não é cobrado de novo');
  assert.deepEqual(faz('a', 'remo').a, { lanterna: true, remo: true }); assert.deepEqual(faz('a', 'oi').a, { lanterna: true, oi: true }, 'o braço de fora faz um gesto por vez');
  assert.equal(faz('b', 'mao').maos, false, 'qualquer um dos dois pode soltar'); agora = 0; assert.equal(faz('a', 'mao').maos, true, 'relógio atrasado não atrapalha'); assert.equal(faz('b', 'mao').maos, false);
  assert.deepEqual(gestosDeHoje(s.gestos, s.climas, '2026-12-16'), { a: {}, b: {}, maos: false });
});
test('gestos: o que foi feito pela chuva se desfaz quando ela passa; o que foi por vontade fica', () => {
  const dia = '2026-12-15', s = { gestos: {}, climas: { b: { dia, c: 'chuva' } }, dia, eu: 'a', outro: 'b', agora: 5 };
  s.gestos.a = alternar('guarda', s); s.gestos.a = alternar('lanterna', s); s.climas.b = { dia, c: 'sol' };
  assert.deepEqual(gestosDeHoje(s.gestos, s.climas, dia).a, { lanterna: true });
  assert.deepEqual(gestosDeHoje({ a: { dia, tipo: 'mao', em: 9 }, b: { dia, tipo: 'comemorar', em: 9 } }, { a: { dia, c: 'sol' } }, dia), { a: {}, b: { comemorar: true }, maos: true }, 'registro antigo continua valendo');
});
test('pergunta do dia: a deles vale primeiro, e a do app só entra quando ninguém escreveu', () => {
  const d = '2026-12-15', l = (respostas, escritas = {}) => doDia({ respostas, escritas }, d, 'a', 'b');
  assert.deepEqual(l({}), [{ id: d, dia: d, de: null, q: perguntaDe(d), quem: {} }]);
  const so = l({ [`${d}~a`]: { quem: {} } }, { [`${d}~a`]: 'Minha?' }); assert.deepEqual(so.map((p) => [p.de, p.q]), [['a', 'Minha?']]); assert.equal(faltaResponder(so, 'a').length, 1, 'sozinha no dia, a pergunta é para os dois');
  const duas = l({ [`${d}~a`]: { quem: { b: true } }, [`${d}~b`]: { quem: {} } }, { [`${d}~a`]: 'Minha?', [`${d}~b`]: 'Sua?' });
  assert.deepEqual(duas.map((p) => p.de), ['b', 'a']); assert.deepEqual(faltaResponder(duas, 'a').map((p) => p.de), ['b', 'a']);
  assert.equal(podeLer(duas[1], 'a', 'b'), false, 'quem perguntou também precisa responder para ler'); assert.equal(podeLer({ ...duas[1], quem: { a: true, b: true } }, 'a', 'b'), true); assert.equal(podeLer({ de: null, quem: { b: true } }, 'a', 'b'), false);
  assert.equal(faltaResponder(l({ [`${d}~b`]: { quem: {} } }), 'a').length, 0, 'texto que ainda não chegou não é cobrado');
  assert.equal(l({ [d]: { q: 'App?', quem: { b: true } }, [`${d}~b`]: { quem: {} } }).length, 2, 'resposta já dada à do app não some');
});
test('perguntas: uma por dia, a mesma para os dois, sem repetir no ciclo', () => {
  const dias = Array.from({ length: PERGUNTAS.length }, (_, i) => perguntaDe(somaDias('2026-12-01', i)));
  assert.equal(new Set(dias).size, PERGUNTAS.length);
  assert.equal(new Set(PERGUNTAS).size, PERGUNTAS.length);
});
test('cartas: data futura tranca, data de hoje abre', () => {
  assert.equal(trancada({ abreEm: '2026-12-16' }, '2026-12-15'), true);
  assert.equal(trancada({ abreEm: '2026-12-15' }, '2026-12-15'), false);
  assert.equal(rotulo({ quando: 'precisar rir' }), 'Abre quando precisar rir');
  const h = (c, clima) => chegouAHora(c, { dia: '2026-12-15', clima, agora: 1e12 });
  assert.deepEqual([h({ quando: 'tiver um dia ruim', em: 1 }, 'sol'), h({ quando: 'tiver um dia ruim', em: 1 }, 'chuva'), h({ quando: 'tiver um dia ruim', em: 1e12 - 5 }, 'sol'), h({ abreEm: '2026-12-15', em: 1 }, 'sol'), h({ abreEm: '2026-12-16', em: 1 }, 'sol'), h({ quando: '', em: 1 }, 'sol')], [false, true, true, true, false, true]);
});
const LIDA = { lida: () => true };
test('próximo passo: cuidar vem antes de tudo, e a fila anda', () => {
  const d = '2026-12-15', s = { eu: 'a', outro: 'b', dia: d, barco: { reservado: 'Bia' }, pessoas: { a: { nome: 'Ana' }, b: null }, climas: {}, gestos: {}, respostas: {}, escritas: {}, cartas: [], planos: [] };
  assert.equal(proximoPasso(s).abre, 'convite');
  s.pessoas.b = { nome: 'Bia' }; s.climas.b = { dia: d, c: 'chuva' };
  assert.equal(proximoPasso(s).gesto, 'guarda');
  s.gestos.a = { dia: d, tipo: 'guarda' };
  assert.equal(proximoPasso(s).abre, 'dia');
  s.climas.a = { dia: d, c: 'brisa' }; assert.equal(proximoPasso(s).abre, 'pergunta');
  s.climas.b = { dia: d, c: 'sol' }; assert.equal(proximoPasso(s).gesto, 'comemorar');
  s.gestos.a = { dia: d, tipo: 'comemorar' }; s.respostas[d] = { q: 'x', dia: d, quem: { a: true, b: true } };
  assert.equal(proximoPasso(s).botao, 'Ler a resposta');
  assert.equal(proximoPasso(s, LIDA).abre, 'perguntaForm'); s.respostas['2026-12-16~a'] = { dia: '2026-12-16', de: 'a', quem: {} };
  s.respostas[`${d}~b`] = { dia: d, de: 'b', quem: {} }; s.escritas[`${d}~b`] = 'E aí?'; assert.deepEqual([proximoPasso(s, LIDA).texto, proximoPasso(s, LIDA).antes], ['E aí?', 'Bia pergunta']); delete s.respostas[`${d}~b`];
  s.cartas = [{ de: 'b', abreEm: '2026-12-20' }]; assert.equal(proximoPasso(s, LIDA).calmo, true);
  s.cartas = [{ de: 'b' }]; assert.equal(proximoPasso(s, LIDA).vai, 'cartas');
  s.planos = [{ id: 'p', titulo: 'Boliche', quando: '2026-12-14T20:00' }]; assert.deepEqual(proximoPasso(s, LIDA).args, { plano: 'p' });
  s.cartas = []; s.planos = [{ id: 'q', titulo: 'Cinema', quando: '2026-12-15T19:30' }]; assert.equal(proximoPasso(s, LIDA).texto, 'Hoje tem: Cinema, 19h30.');
});

/* ---------- Céu: lua, presença, estrelas e constelação ---------- */
const TROPICO = { lat: -10, lon: -48 };
const longe = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
test('lua: fases batem com as datas conhecidas', () => {
  assert.ok(luaEm(new Date('2026-08-12T17:37:00Z')).fracao < 0.02, 'lua nova');
  assert.ok(luaEm(new Date('2026-08-28T04:18:00Z')).fracao > 0.98, 'lua cheia');
  const q = luaEm(new Date('2026-08-06T02:22:00Z'));
  assert.ok(Math.abs(q.fase - 0.75) < 0.02, `quarto minguante: ${q.fase}`);
  assert.equal(q.crescendo, false);
  const gibosa = luaEm(new Date('2026-08-31T12:00:00Z'));
  assert.ok(!gibosa.crescendo && gibosa.fracao > 0.75 && gibosa.fracao < 0.95, `minguante gibosa: ${gibosa.fracao}`);
  assert.equal(luaEm(new Date('2026-08-12T17:37:00Z')).nome, 'Lua nova');
  assert.equal(luaEm(new Date('2026-08-28T04:18:00Z')).nome, 'Lua cheia');
});
test('lua: perto do Equador, a crescente do começo da noite fica deitada, com a luz para baixo', () => {
  const l = luaEm(new Date('2026-08-16T22:00:00Z'), TROPICO);
  assert.ok(l.crescendo && l.altura > 10, `altura ${l.altura}`);
  assert.ok(longe(l.inclinacao, 180) < 50, `inclinação ${l.inclinacao}`);
  const m = luaEm(new Date('2026-08-08T08:30:00Z'), TROPICO);
  assert.ok(!m.crescendo && m.altura > 10 && longe(m.inclinacao, 180) < 60, `minguante de manhã: ${m.altura} ${m.inclinacao}`);
});
test('lua: o lugar sai do fuso do celular', () => {
  const l = lugarDoAparelho();
  assert.ok(Number.isFinite(l.lat) && Number.isFinite(l.lon));
});
test('lua: sombra desenhada pela fração', () => {
  assert.ok(sombraDaLua(0.25).endsWith('A1 0.5 0 0 0 -1 0Z'));
  assert.ok(sombraDaLua(0.75).endsWith('A1 0.5 0 0 1 -1 0Z'));
  assert.ok(sombraDaLua(1).endsWith('A1 1 0 0 1 -1 0Z'));
  assert.ok(sombraDaLua(0).endsWith('A1 1 0 0 0 -1 0Z'));
});
test('presença: vale por pouco mais de um minuto e some quando a pessoa sai', () => {
  const t = 1e12;
  assert.equal(presente({ em: t }, t + 60000), true);
  assert.equal(presente({ em: t }, t + 80000), false);
  assert.equal(presente({ em: t, fora: true }, t), false);
  assert.equal(presente(null, t), false);
  assert.equal(vence({ em: t }, t + 15000), RITMO + 5000);
});
test('estrelas: só as do outro, depois da última vista', () => {
  const l = [{ de: 'b', em: 50 }, { de: 'a', em: 60 }, { de: 'b', em: 40 }, { de: 'b', em: 10 }];
  assert.deepEqual(paraMim(l, 'b', 20), { quantas: 2, ultima: 50 });
  assert.deepEqual(paraMim(l, 'b', 50), { quantas: 0, ultima: 50 });
  assert.deepEqual(paraMim([], 'b', 7), { quantas: 0, ultima: 7 });
});
test('constelação: plano cumprido vira estrela, na ordem em que aconteceu', () => {
  assert.equal(CONSTELACAO.length, 12);
  assert.equal(SOLTAS.length, 8);
  const planos = [{ id: 'p1', titulo: 'Boliche', feito: 'm1', em: 5 }, { id: 'p2', titulo: 'Cinema', feito: null, em: 6 }, { id: 'p3', titulo: 'Praia', feito: 'm9', quando: '2026-09-01T10:00', em: 7 }, { id: 'p4', titulo: 'Sushi', feito: 'm2', em: 8 }];
  const memorias = [{ id: 'm1', data: '2026-10-02' }, { id: 'm2', data: '2026-08-20' }];
  assert.deepEqual(acesas(planos, memorias).map((x) => [x.titulo, x.data]), [['Sushi', '2026-08-20'], ['Praia', '2026-09-01'], ['Boliche', '2026-10-02']]);
});
test('constelação: o que acendeu desde a última olhada neste aparelho', () => {
  const ceu = [{ id: 'p1', titulo: 'Sushi' }, { id: 'p3', titulo: 'Praia' }, { id: 'p2', titulo: 'Boliche' }];
  assert.deepEqual(novasNoCeu(ceu, null), [], 'primeira vez no aparelho: nada é novo');
  assert.deepEqual(novasNoCeu(ceu, ['p1', 'p2']).map((x) => x.titulo), ['Praia'], 'acha a nova mesmo fora da ordem das datas');
  assert.deepEqual(novasNoCeu(ceu, ['p1', 'p2', 'p3']), []);
  assert.deepEqual(novasNoCeu(ceu, 1).map((x) => x.id), ['p3', 'p2'], 'formato antigo, só a contagem');
  assert.deepEqual(novasNoCeu(ceu, 'lixo'), []);
});

test('fio vermelho: a mão de dentro de cada pose', () => {
  const perto = (m, x, y) => Math.abs(m.x - x) < 0.6 && Math.abs(m.y - y) < 0.6;
  assert.ok(perto(maoDeDentro({ clima: 'neutro', feitos: {} }), 88.5, 143.6), JSON.stringify(maoDeDentro({})));
  assert.ok(perto(maoDeDentro({ clima: 'neutro', feitos: { mao: true } }), 135.8, 101.2), JSON.stringify(maoDeDentro({ feitos: { mao: true } })));
});
test('nome do barco: a letra diminui até caber na vela', () => {
  assert.equal(letraDaVela('Maresia'), 19);
  assert.ok(Math.abs(letraDaVela('Estrela do Norte') - 12.5) < 0.1);
  assert.equal(letraDaVela('x'.repeat(20)), 11);
});
