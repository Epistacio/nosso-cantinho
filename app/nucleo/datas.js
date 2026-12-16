/* Datas sempre no formato AAAA-MM-DD, no fuso do aparelho. */
const pad = (n) => String(n).padStart(2, '0');
export const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const hoje = () => iso(new Date());
export const dataDe = (s) => { const [a, m, d] = s.slice(0, 10).split('-').map(Number); return new Date(a, m - 1, d); };
const utc = (s) => { const [a, m, d] = s.slice(0, 10).split('-').map(Number); return Date.UTC(a, m - 1, d); };
export const entre = (de, ate) => Math.round((utc(ate) - utc(de)) / 864e5);
export const somaDias = (s, n) => { const d = dataDe(s); d.setDate(d.getDate() + n); return iso(d); };
/** Soma meses sem pular para o mês seguinte: 31 de janeiro + 1 mês = 28 (ou 29) de fevereiro. */
export function somaMeses(s, n) {
  const [a, m, d] = s.split('-').map(Number);
  const ultimo = new Date(a, m + n, 0).getDate();
  return iso(new Date(a, m - 1 + n, Math.min(d, ultimo)));
}
export const segunda = (s = hoje()) => somaDias(s, -((dataDe(s).getDay() + 6) % 7));
export const fmt = (s, o) => new Intl.DateTimeFormat('pt-BR', o).format(dataDe(s));
export const maiuscula = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
export const porExtenso = (s, ref = hoje()) => fmt(s, Math.abs(entre(ref, s)) < 300 ? { day: 'numeric', month: 'long' } : { day: 'numeric', month: 'long', year: 'numeric' });
export const horaDe = (t) => { const d = new Date(t); return `${d.getHours()}:${pad(d.getMinutes())}`; };
export function quandoFoi(t) {
  const d = iso(new Date(t)), n = entre(d, hoje());
  if (n <= 0) return `hoje, ${horaDe(t)}`;
  if (n === 1) return `ontem, ${horaDe(t)}`;
  return n < 7 ? fmt(d, { weekday: 'long' }) : porExtenso(d);
}
export const emDias = (n) => (n === 0 ? 'hoje' : n === 1 ? 'amanhã' : `em ${n} dias`);
const horaCurta = (q) => { const h = q.slice(11, 16); return h && `${+h.slice(0, 2)}h${h.slice(3) === '00' ? '' : h.slice(3)}`; };
/** "Sábado, 20 de dez, 19h30" */
export const dataHora = (q) => maiuscula([fmt(q, { weekday: 'long' }), fmt(q, { day: 'numeric', month: 'short' }).replace('.', ''), horaCurta(q)].filter(Boolean).join(', '));
/** "Hoje, 20h", "Sáb, 19h30" ou "20 dez, 19h": cabe numa fichinha. */
export function dataCurta(q, ref = hoje()) {
  const n = entre(ref, q), dia = n === 0 ? 'hoje' : n === 1 ? 'amanhã' : n > 1 && n < 7 ? fmt(q, { weekday: 'short' }) : fmt(q, { day: 'numeric', month: 'short' }).replace(' de ', ' ');
  return maiuscula([dia.replace('.', ''), horaCurta(q)].filter(Boolean).join(', '));
}
export function periodo(d = new Date()) {
  const h = d.getHours() + d.getMinutes() / 60;
  return h >= 5 && h < 9 ? 'manha' : h >= 9 && h < 16.5 ? 'dia' : h >= 16.5 && h < 18.75 ? 'tarde' : 'noite';
}
