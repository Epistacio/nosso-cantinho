import { porExtenso } from '../nucleo/datas.js';
export const MOMENTOS = ['estiver com saudade', 'tiver um dia ruim', 'não conseguir dormir', 'precisar rir', 'a gente discutir', 'conseguir algo que queria muito'];
export const BOAS_VINDAS = 'boas-vindas';
export const trancada = (c, hoje) => !!c.abreEm && c.abreEm > hoje;
export function rotulo(c) {
  if (c.id === BOAS_VINDAS) return 'Carta de boas-vindas';
  if (c.abreEm) return `Abre em ${porExtenso(c.abreEm)}`;
  return c.quando ? `Abre quando ${c.quando}` : 'Abre quando quiser';
}
export const ordenar = (l) => [...l].sort((x, y) => !!x.abertaEm - !!y.abertaEm || y.em - x.em);
const COMBINA = { saudade: /saudade/, chuva: /dia ruim|triste|rir/, trovoada: /dia ruim|discut|rir/, neblina: /dormir|cansad/ };
/** Vale lembrar desta carta agora? Quando ela chega, quando a data vence, ou quando o momento dela combina com o dia de quem recebe. */
export const chegouAHora = (c, { dia, clima, agora }) => !c.abertaEm && !trancada(c, dia) && (!!c.abreEm || !c.quando || agora - (c.em || 0) < 864e5 || !!COMBINA[clima]?.test(c.quando));
