/* Cores de cada pessoa: pintam a metade do barco, a roupa e as etiquetas. */
export const CORES = [
  { id: 'lago', nome: 'Lago', cor: '#14999e', escura: '#0b7378', clara: '#c5ecec' },
  { id: 'pitaya', nome: 'Pitaya', cor: '#ec4f88', escura: '#bd2f64', clara: '#ffd6e4' },
  { id: 'manga', nome: 'Manga', cor: '#f59a1c', escura: '#c97207', clara: '#ffe6bf', sobre: '#3a1a02' },
  { id: 'ipe', nome: 'Ipê-roxo', cor: '#9a56c9', escura: '#7336a0', clara: '#ead9f6' },
  { id: 'buriti', nome: 'Buriti', cor: '#d04e26', escura: '#9f3614', clara: '#ffdacc' },
  { id: 'folha', nome: 'Folha', cor: '#4f9d3e', escura: '#367629', clara: '#d8efd1' },
  { id: 'ceu', nome: 'Céu', cor: '#3f7fe0', escura: '#2a5db0', clara: '#d6e4fd' },
  { id: 'noite', nome: 'Noite', cor: '#4a4463', escura: '#312c45', clara: '#dcd8ea' },
];
export const corDe = (id) => CORES.find((c) => c.id === id) || CORES[0];
