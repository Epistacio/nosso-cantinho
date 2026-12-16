/* A única coisa que a tela de hoje sugere, escolhida pela ordem do que importa mais. */
import { climaDoDia } from './climas.js';
import { GESTOS, PRECISA_DE_COLO, gestoPara, gestosDeHoje, jaCuidou } from './gestos.js';
import { chegouAHora } from './cartas.js';
import { doDia, faltaResponder, idDa, podeLer } from './perguntas.js';
import { dataHora, entre, somaDias } from '../nucleo/datas.js';

/** lida(id): a resposta do outro àquela pergunta já foi lida neste aparelho? */
export function proximoPasso(s, { lida = () => false, agora = Date.now() } = {}) {
  const { eu, outro, dia, pessoas } = s, nome = pessoas[outro]?.nome || s.barco?.reservado || '';
  if (!pessoas[outro]) return { texto: `O lugar de ${nome} está guardado.`, botao: 'Mandar o convite', abre: 'convite' };
  const meu = climaDoDia(s.climas[eu], dia), dela = climaDoDia(s.climas[outro], dia), tipo = gestoPara(dela?.id), jaFiz = jaCuidou(tipo, s);
  const gesto = { texto: `${nome} ${dela?.frase || 'ainda não contou o dia'}.`, botao: GESTOS[tipo].botao(nome), gesto: tipo };
  if (dela && PRECISA_DE_COLO.includes(dela.id) && !jaFiz) return gesto;
  if (!meu) return { texto: 'E você, como está hoje?', botao: 'Contar', abre: 'dia' };
  if (dela && !jaFiz) return gesto;
  const hojeTem = doDia(s, dia, eu, outro), falta = faltaResponder(hojeTem, eu)[0], nova = hojeTem.find((p) => podeLer(p, eu, outro) && !lida(p.id));
  if (falta) return { texto: falta.q, antes: falta.de === outro ? `${nome} pergunta` : '', botao: 'Responder', abre: 'pergunta', args: { id: falta.id }, pergunta: true };
  if (nova) return { texto: `${nome} também respondeu.`, botao: 'Ler a resposta', abre: 'pergunta', args: { id: nova.id } };
  const foi = s.planos.find((p) => p.quando && !p.feito && entre(p.quando, dia) > 0 && entre(p.quando, dia) < 15);
  if (foi) return { texto: `E aí, como foi: ${foi.titulo}?`, botao: 'Guardar memória', abre: 'memoriaForm', args: { plano: foi.id } };
  if (s.cartas.some((c) => c.de === outro && chegouAHora(c, { dia, clima: meu.id, agora }))) return { texto: `Tem carta de ${nome} esperando.`, botao: 'Ver as cartas', vai: 'cartas' };
  if (!dela && !jaFiz) return gesto;
  const hoje = s.planos.find((p) => p.quando?.slice(0, 10) === dia && !p.feito);
  if (hoje) return { texto: `Hoje tem: ${hoje.titulo}${hoje.quando.length > 10 ? `, ${dataHora(hoje.quando).split(', ').pop()}` : ''}.`, botao: 'Ver o plano', abre: 'plano', args: { id: hoje.id }, calmo: true };
  if (!s.respostas[idDa(somaDias(dia, 1), eu)]) return { texto: 'Qual vai ser a sua pergunta de amanhã?', botao: 'Escrever', abre: 'perguntaForm', calmo: true };
  const g = gestosDeHoje(s.gestos, s.climas, dia), ultimo = s.gestos[outro], recebi = ultimo?.dia === dia && (ultimo.tipo === 'mao' ? g.maos : g[outro][ultimo.tipo]) ? ultimo.tipo : null;
  return { texto: recebi ? `${nome} ${GESTOS[recebi].fez}.` : dela ? `${nome} ${dela.frase}.` : 'Tudo em dia no barco.', botao: 'Deixar um bilhete', abre: 'bilhete', calmo: true };
}
