import { entre, fmt, plural, porExtenso, somaDias, somaMeses, dataHora } from '../nucleo/datas.js';

/** Dias desde (ou até) a data do contador. */
export function contador(d, hoje) {
  if (!d) return null;
  const n = entre(d.data, hoje);
  return n < 0 ? { n: -n, falta: true, texto: `até ${d.titulo}` } : { n, falta: false, texto: d.frase || `desde ${d.titulo}` };
}
/** Tudo o que vem pela frente, do mais perto ao mais longe. */
export function proximas({ datas, principal, pessoas, planos, eu, hoje: h }) {
  const lista = [], por = (data, titulo, sub, mais = {}) => { const n = entre(h, data); if (n >= 0) lista.push({ n, data, titulo, sub, ...mais }); };
  for (const d of datas) {
    if (d.data > h) { por(d.data, d.titulo, porExtenso(d.data, h)); continue; }
    const passados = entre(d.data, h);
    if (d.id === principal) {
      for (let k = Math.max(1, Math.floor(passados / 31) - 1), i = 0; i < 40; k++, i++) {
        const dt = somaMeses(d.data, k);
        if (dt < h || (k > 12 && k % 12)) continue;
        por(dt, k % 12 ? plural(k, 'mês', 'meses') : plural(k / 12, 'ano', 'anos'), porExtenso(dt, h), { marco: true });
        break;
      }
      const alvo = passados < 500 ? Math.ceil(Math.max(passados, 1) / 50) * 50 : Math.ceil(passados / 100) * 100;
      por(somaDias(d.data, alvo), `${alvo} dias`, porExtenso(somaDias(d.data, alvo), h), { marco: true });
    } else if (d.repete !== false) {
      for (let k = Math.max(1, +h.slice(0, 4) - +d.data.slice(0, 4)); ; k++) {
        const dt = somaMeses(d.data, k * 12);
        if (dt < h) continue;
        por(dt, d.titulo, `${plural(k, 'ano', 'anos')}, ${porExtenso(dt, h)}`);
        break;
      }
    }
  }
  for (const q of ['a', 'b']) {
    const niver = pessoas?.[q]?.niver;
    if (!niver) continue;
    const ano = +h.slice(0, 4), dt = `${ano}-${niver}` >= h ? `${ano}-${niver}` : `${ano + 1}-${niver}`;
    por(dt, q === eu ? 'Seu aniversário' : `Aniversário de ${pessoas[q].nome}`, fmt(dt, { weekday: 'long', day: 'numeric', month: 'long' }), { festa: true });
  }
  for (const p of planos) if (p.quando && !p.feito) por(p.quando, p.titulo, dataHora(p.quando), { plano: p.id });
  return lista.sort((x, y) => x.n - y.n);
}
