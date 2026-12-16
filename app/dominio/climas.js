/* Como cada um está hoje. Amanhã some sozinho: não existe histórico de humor. */
export const CLIMAS = [
  { id: 'sol', nome: 'Feliz', frase: 'está feliz' },
  { id: 'brisa', nome: 'Em paz', frase: 'está em paz' },
  { id: 'saudade', nome: 'Com saudade', frase: 'está com saudade' },
  { id: 'neblina', nome: 'Sem energia', frase: 'está sem energia' },
  { id: 'chuva', nome: 'Triste', frase: 'está triste' },
  { id: 'trovoada', nome: 'Cabeça cheia', frase: 'está com a cabeça cheia' },
];
export const climaPorId = (id) => CLIMAS.find((c) => c.id === id) || null;
/** O clima só vale no dia em que foi contado. */
export const climaDoDia = (registro, dia) => (registro?.dia === dia ? climaPorId(registro.c) : null);
