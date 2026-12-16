export const PRONTOS = [
  ['Caminhar 20 minutos', 'sneaker-move', 3], ['Beber mais água', 'drop', 5], ['Treinar', 'barbell', 3], ['Dormir antes da meia-noite', 'moon-stars', 4],
  ['Comer uma fruta', 'orange', 4], ['Alongar 10 minutos', 'person-simple-tai-chi', 3], ['Andar de bicicleta', 'bicycle', 2], ['Uma hora sem celular', 'device-mobile-slash', 4], ['Cozinhar em casa', 'fork-knife', 3], ['Ler um pouco', 'book-open-text', 3],
];
export const ICONES = [['sneaker-move', 'Tênis'], ['drop', 'Gota'], ['barbell', 'Halter'], ['moon-stars', 'Lua'], ['orange', 'Fruta'], ['person-simple-tai-chi', 'Alongamento'], ['bicycle', 'Bicicleta'], ['device-mobile-slash', 'Sem celular'], ['fork-knife', 'Talheres'], ['book-open-text', 'Livro'], ['heart', 'Coração'], ['sun', 'Sol']];
export const PREMIOS = ['Cinema no fim de semana', 'Passeio surpresa', 'Escolher o filme', 'Um dia sem louça'];
export const feitos = (remadas, semana, lado, id) => (remadas[`${semana}~${lado}`]?.m?.[id] || []).filter(Boolean).length;
/** A chegada é 80% do combinado: semana boa não precisa ser perfeita. */
export function contas(habitos, remadas, semana) {
  const total = habitos.reduce((s, h) => s + h.vezes * 2, 0);
  let fez = 0;
  for (const h of habitos) for (const p of ['a', 'b']) fez += Math.min(h.vezes, feitos(remadas, semana, p, h.id));
  const marca = Math.max(1, Math.ceil(total * 0.8));
  return { fez, marca, total, caminho: total ? Math.min(1, fez / marca) : 0, chegou: total > 0 && fez >= marca };
}
