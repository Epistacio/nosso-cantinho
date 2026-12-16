/* A Lua de verdade: quanto dela está acesa e para que lado a luz aponta, vista de um lugar.
   Fórmulas astronômicas de baixa precisão (erro de poucas horas na fase), suficientes para o desenho. */
/* Sem pedir a localização: o céu é o da cidade que dá nome ao fuso horário do celular.
   Fora destes fusos, a longitude sai da diferença para o horário de Greenwich, e a latitude é a do meio do Brasil. */
const FUSOS = {
  'America/Araguaina': [-7.19, -48.21], 'America/Sao_Paulo': [-23.55, -46.63], 'America/Bahia': [-12.97, -38.5], 'America/Fortaleza': [-3.73, -38.52],
  'America/Recife': [-8.05, -34.9], 'America/Maceio': [-9.67, -35.74], 'America/Belem': [-1.46, -48.5], 'America/Santarem': [-2.44, -54.71],
  'America/Manaus': [-3.12, -60.02], 'America/Cuiaba': [-15.6, -56.1], 'America/Campo_Grande': [-20.44, -54.65], 'America/Porto_Velho': [-8.76, -63.9],
  'America/Boa_Vista': [2.82, -60.67], 'America/Rio_Branco': [-9.97, -67.81], 'America/Eirunepe': [-6.66, -69.87], 'America/Noronha': [-3.85, -32.42],
};
let lugar = null;
export function lugarDoAparelho() {
  if (lugar) return lugar;
  let fuso = '';
  try { fuso = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { /* sem fuso conhecido */ }
  const c = FUSOS[fuso];
  lugar = c ? { lat: c[0], lon: c[1] } : { lat: -15.8, lon: -new Date().getTimezoneOffset() / 4 };
  return lugar;
}

const RAD = Math.PI / 180, DIA = 864e5, J1970 = 2440588, J2000 = 2451545, EIXO = RAD * 23.4397;
const diasDesde2000 = (d) => d.valueOf() / DIA - 0.5 + J1970 - J2000;
const ascensao = (l, b) => Math.atan2(Math.sin(l) * Math.cos(EIXO) - Math.tan(b) * Math.sin(EIXO), Math.cos(l));
const declinacao = (l, b) => Math.asin(Math.sin(b) * Math.cos(EIXO) + Math.cos(b) * Math.sin(EIXO) * Math.sin(l));
const sideral = (d, oeste) => RAD * (280.16 + 360.9856235 * d) - oeste;

function sol(d) {
  const M = RAD * (357.5291 + 0.98560028 * d);
  const L = M + RAD * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M)) + RAD * 102.9372 + Math.PI;
  return { ra: ascensao(L, 0), dec: declinacao(L, 0) };
}
function lua(d) {
  const L = RAD * (218.316 + 13.176396 * d), M = RAD * (134.963 + 13.064993 * d), F = RAD * (93.272 + 13.22935 * d);
  const l = L + RAD * 6.289 * Math.sin(M), b = RAD * 5.128 * Math.sin(F);
  return { ra: ascensao(l, b), dec: declinacao(l, b), dist: 385001 - 20905 * Math.cos(M) };
}

const nomeDa = (fase) => (fase < 0.03 || fase > 0.97 ? 'Lua nova' : Math.abs(fase - 0.5) < 0.03 ? 'Lua cheia' : Math.abs(fase - 0.25) < 0.03 ? 'Quarto crescente' : Math.abs(fase - 0.75) < 0.03 ? 'Quarto minguante' : fase < 0.5 ? 'Lua crescente' : 'Lua minguante');

/**
 * fracao: parte acesa (0 a 1). fase: 0 nova, 0,25 quarto crescente, 0,5 cheia, 0,75 quarto minguante.
 * inclinacao: para onde aponta a borda acesa, em graus a partir do alto, no sentido anti-horário (como se vê no céu).
 * altura: graus acima do horizonte.
 */
export function luaEm(quando = new Date(), { lat, lon } = lugarDoAparelho()) {
  const d = diasDesde2000(quando), s = sol(d), m = lua(d), SOL_KM = 149598000;
  const fi = Math.acos(Math.sin(s.dec) * Math.sin(m.dec) + Math.cos(s.dec) * Math.cos(m.dec) * Math.cos(s.ra - m.ra));
  const angulo = Math.atan2(SOL_KM * Math.sin(fi), m.dist - SOL_KM * Math.cos(fi));
  const borda = Math.atan2(Math.cos(s.dec) * Math.sin(s.ra - m.ra), Math.sin(s.dec) * Math.cos(m.dec) - Math.cos(s.dec) * Math.sin(m.dec) * Math.cos(s.ra - m.ra));
  const fase = 0.5 + (0.5 * angulo * (borda < 0 ? -1 : 1)) / Math.PI;
  const latR = RAD * lat, H = sideral(d, RAD * -lon) - m.ra;
  const altura = Math.asin(Math.sin(latR) * Math.sin(m.dec) + Math.cos(latR) * Math.cos(m.dec) * Math.cos(H));
  const paralaxe = Math.atan2(Math.sin(H), Math.tan(latR) * Math.cos(m.dec) - Math.sin(m.dec) * Math.cos(H));
  const fracao = (1 + Math.cos(angulo)) / 2;
  return { fracao, fase, crescendo: fase < 0.5, inclinacao: (((borda - paralaxe) / RAD) % 360 + 360) % 360, altura: altura / RAD, nome: nomeDa(fase) };
}

/** O lado escuro, num círculo de raio 1 com a borda acesa virada para cima. */
export function sombraDaLua(fracao) {
  const k = Math.round(Math.abs(2 * fracao - 1) * 1e4) / 1e4;
  return `M-1 0A1 1 0 0 0 1 0A1 ${k} 0 0 ${fracao > 0.5 ? 1 : 0} -1 0Z`;
}
