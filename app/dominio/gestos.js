/* O que um faz pelo outro no barco. Cada gesto liga e desliga, e vale até o fim do dia.

   Registro de cada lado: { dia, em, tipo, feitos, tirados, mao, soltou }
     em, tipo   o último gesto feito, para avisar o outro
     feitos     { guarda: 'chuva', … }: o que está ligado e como a pessoa estava quando ganhou
     tirados    o que foi desligado, para o app não insistir em sugerir de novo
     mao, soltou   a hora em que este lado deu a mão e em que soltou. Vale o último dos dois lados. */
export const GESTOS = {
  mao: { fig: '🤝', liga: 'Dar a mão', desliga: 'Soltar a mão', botao: () => 'Dar a mão', fez: 'te deu a mão' },
  guarda: { fig: '☂️', liga: 'Abrir o guarda-chuva', desliga: 'Fechar o guarda-chuva', botao: () => 'Abrir o guarda-chuva', fez: 'abriu o guarda-chuva pra você' },
  lanterna: { fig: '🏮', liga: 'Acender a lanterna', desliga: 'Apagar a lanterna', botao: () => 'Acender a lanterna', fez: 'acendeu a lanterna pra você' },
  remo: { fig: '🚣', liga: 'Remar', desliga: 'Parar de remar', botao: (nome) => `Remar por ${nome}`, fez: 'está remando por você' },
  comemorar: { fig: '🎉', liga: 'Comemorar', desliga: 'Parar a festa', botao: () => 'Comemorar junto', fez: 'comemorou com você' },
  oi: { fig: '👋', liga: 'Dar um oi', desliga: 'Parar de acenar', botao: () => 'Dar um oi', fez: 'te deu um oi' },
};
const PARA = { sol: 'comemorar', brisa: 'oi', saudade: 'mao', neblina: 'lanterna', chuva: 'guarda', trovoada: 'remo' };
/** O gesto que combina com o dia de cada um. */
export const gestoPara = (clima) => PARA[clima] || 'oi';
export const PRECISA_DE_COLO = ['chuva', 'trovoada', 'neblina', 'saudade'];

/* Estes usam o braço de fora, então só cabe um por vez. */
const BRACO_DE_FORA = ['remo', 'comemorar', 'oi'];
const doDia = (r, dia) => (r?.dia === dia ? r : null);
/* Registro de antes de os gestos poderem somar: só tinha o tipo. */
const feitosDe = (r, clima) => r?.feitos || (r?.tipo && r.tipo !== 'mao' && GESTOS[r.tipo] && gestoPara(clima) === r.tipo ? { [r.tipo]: clima } : {});
const maoDe = (r) => r?.mao || (r && !r.feitos && r.tipo === 'mao' ? r.em || 1 : 0);

/** O que está ligado agora: { a: { guarda: true }, b: {}, maos: true }. */
export function gestosDeHoje(gestos, climas, dia) {
  const r = { a: doDia(gestos.a, dia), b: doDia(gestos.b, dia) }, clima = (l) => (climas[l]?.dia === dia && climas[l].c) || '';
  /* O que foi feito para um clima se desfaz quando ele passa: choveu, abriu o sol, o guarda-chuva fecha. O que foi ligado por vontade fica. */
  const ligados = (de, para) => Object.fromEntries(Object.entries(feitosDe(r[de], clima(para))).filter(([t, quando]) => GESTOS[t] && (gestoPara(quando) !== t || (quando || '') === clima(para))).map(([t]) => [t, true]));
  return { a: ligados('a', 'b'), b: ligados('b', 'a'), maos: Math.max(maoDe(r.a), maoDe(r.b)) > Math.max(r.a?.soltou || 0, r.b?.soltou || 0) };
}
/** Já fez hoje, mesmo que tenha desligado depois? Serve para a sugestão não voltar sozinha. */
export function jaCuidou(tipo, { gestos, climas, dia, eu, outro }) {
  const g = gestosDeHoje(gestos, climas, dia), meu = doDia(gestos[eu], dia), clima = (climas[outro]?.dia === dia && climas[outro].c) || '';
  if (tipo === 'mao') return g.maos || !!meu?.soltou;
  return !!g[eu][tipo] || meu?.tirados?.[tipo] === clima;
}
/** O registro novo depois de ligar ou desligar um gesto. Não mexe em nenhum outro que esteja ligado. */
export function alternar(tipo, { gestos, climas, dia, eu, outro, agora }) {
  const ligado = gestosDeHoje(gestos, climas, dia), meu = doDia(gestos[eu], dia), clima = (climas[outro]?.dia === dia && climas[outro].c) || '';
  const r = { dia, em: meu?.em || 0, tipo: meu?.tipo || '', feitos: { ...feitosDe(meu, clima) }, tirados: { ...meu?.tirados }, mao: maoDe(meu), soltou: meu?.soltou || 0 };
  /* Um a mais que tudo o que já aconteceu, para relógios diferentes não embaralharem a ordem. */
  const em = Math.max(agora, ...['a', 'b'].flatMap((l) => { const x = doDia(gestos[l], dia); return [maoDe(x), x?.soltou || 0].map((t) => t + 1); }));
  if (tipo === 'mao') { if (ligado.maos) return { ...r, soltou: em }; return { ...r, mao: em, em, tipo }; }
  for (const t of Object.keys(r.feitos)) if (!ligado[eu][t]) delete r.feitos[t];
  if (ligado[eu][tipo]) { delete r.feitos[tipo]; r.tirados[tipo] = clima; return r; }
  if (BRACO_DE_FORA.includes(tipo)) for (const t of BRACO_DE_FORA) delete r.feitos[t];
  r.feitos[tipo] = clima; delete r.tirados[tipo];
  return { ...r, em, tipo };
}
