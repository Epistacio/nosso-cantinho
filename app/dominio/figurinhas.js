/* A cara de cada ideia: a figurinha e o assunto saem do que a pessoa escreveu, e ela troca se quiser. */

/** Tira acentos e maiúsculas, para "Açaí" e "acai" serem a mesma palavra. */
export const sem = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/* Uma linha por figurinha: emoji, assunto e palavras. Quem vem antes ganha.
   A palavra vale como começo ("jogo" acha "jogos"). Com ponto no fim, só inteira ("bar." não acha "barco"). Ponto no meio é espaço. */
const LISTA = `
🍣 comer sushi temaki japones. japonesa sashimi poke.
🍕 comer pizza
🍔 comer hamburg burger lanche
🍟 comer batata
🌮 comer taco. tacos mexican nacho burrito
🍝 comer massa. massas macarr lasanha italian nhoque
🍜 comer lamen ramen yakissoba chinesa coreana tailandesa
🥟 comer pastel gyoza
🍗 comer frango galinha coxinha salgad
🌭 comer cachorro-quente cachorro.quente hot.dog dogao
🫕 comer fondue
🥩 comer churrasc rodizio carne. espetinho picanha
🍤 comer camarao frutos.do.mar moqueca
🐟 comer peixe peixaria
🍲 comer feijoada sopa caldo caldinho
🌽 comer pamonha milho
🥞 comer panqueca crepe tapioca
🧇 comer waffle
🍦 comer sorvete gelato milk-shake milkshake picole
🫐 comer acai
🍫 comer chocolate brigadeiro brownie
🍪 comer cookie biscoito
🍰 comer bolo torta. tortas sobremesa confeitaria doceria doce. doces pudim
🍩 comer donut rosquinha
🥐 comer padaria croissant pao. paes
🍓 comer morango fruta
🧀 comer queijo
🍵 comer cha. chazinho
☕ comer cafe
🍷 comer vinho vinicola
🍹 comer drink coquetel caipirinha
🍻 sair bar. barzinho boteco cerveja chopp chope happy.hour pub.
🧺 sair piquenique picnic pic-nic
🍳 casa cozinhar receita cozinha.
🍽️ comer jantar almoc restaurante comer. comida brunch
🎳 sair boliche
🎤 sair karaoke cantar
🎢 sair montanha.russa beto.carrero hopi.hari
🎡 sair parque.de.diversoes roda.gigante
🏰 viajar disney castelo
💦 sair parque.aquatico tobogua
🎪 sair circo festival
🎭 sair teatro peca. stand-up comedia musical.
🖼️ sair museu galeria exposicao arte.
🪐 sair planetario observatorio telescopio
🎸 sair show. shows banda. violao guitarra musica.ao.vivo
💃 sair danca balada forro samba.
🦁 sair zoologico zoo. safari
🤿 viajar mergulh snorkel
🐠 sair aquario
🏎️ sair kart corrida.de.carro autodromo
🎯 sair dardo arco.e.flecha paintball laser
🔐 sair escape
🧗 sair escalar escalada rapel tirolesa arvorismo
🪂 viajar paraquedas parapente asa.delta
🎈 viajar balao
⛸️ sair patinacao.no.gelo patinar.no.gelo
🛼 sair patins patinar patinacao
🛹 sair skate
🏍️ sair moto.
🚲 sair bicicleta bike pedal
🛶 sair caiaque canoa stand.up.paddle remar
🎣 sair pesca pescar
🏄 viajar surf
🏊 sair piscina nadar natacao clube
🐴 sair cavalo cavalgada
🤠 sair rodeio vaquejada
🌅 sair por.do.sol nascer.do.sol amanhecer
🌠 sair estrela estrelas meteoro ceu. lua.
🔥 sair fogueira lual festa.junina arraia
🏙️ viajar rio.de.janeiro sao.paulo
🏞️ sair cachoeira rio. lago. balneario represa
🏖️ sair praia mar. litoral
🏕️ viajar acampar camping acampamento
🥾 sair trilha trekking serra. montanha
🏜️ viajar jalapao deserto chapada dunas
🗼 viajar paris. franca.
🗽 viajar nova.york estados.unidos
⛩️ viajar japao
❄️ viajar neve. bariloche
✈️ viajar aviao passagem exterior internacional europa
🚗 viajar estrada viagem.de.carro bate.e.volta
🚂 viajar trem.
🚤 viajar barco lancha cruzeiro ilha. ilhas
🏨 viajar hotel pousada resort hospedar airbnb chale
🧳 viajar viaj viagem fim.de.semana.fora mala. feriado
⚽ sair futebol estadio jogo.do. jogo.da. flamengo corinthians palmeiras vasco
🏐 sair volei futevolei
🏀 sair basquete
🎾 sair tenis. beach.tennis padel
🏓 sair ping-pong pingue-pongue
🎱 sair sinuca bilhar
🥊 sair boxe muay luta.
🏋️ sair academia treinar treino musculacao
🏃 sair correr corrida
🧘 sair yoga ioga meditar pilates
👟 sair caminhar caminhada andar.
💆 sair massagem spa. skincare
🎮 casa videogame video.game playstation xbox nintendo fliperama
🧩 casa quebra-cabeca quebra.cabeca lego
🎲 casa jogo jogar tabuleiro baralho uno.
🎵 casa musica playlist disco. vinil
🎥 casa video. videos gravar vlog
📔 casa album scrapbook diario
⏳ casa capsula.do.tempo
📺 casa serie maratona novela anime. animes dorama
🍿 cinema cinema filme sessao pipoca pre-estreia trilogia
🎨 casa pintar pintura desenhar desenho tela.
🏺 casa ceramica argila
🧶 casa croche trico costura bordado
📸 sair foto ensaio
📚 casa livr ler. leitura biblioteca
✍️ casa escrever carta. cartas
🌱 casa plantar planta horta jardim
🛋️ casa decorar arrumar sofa movel moveis quarto
🛁 casa banho banheira
😴 casa dormir soneca preguica descansar pijama
📵 casa sem.celular sem.internet
🐶 sair cachorro pet. canil
🐱 sair gato. gatos gatinho
🛍️ sair shopping compras comprar loja
🥬 sair feira mercado supermercado
🎁 outro presente surpresa amigo.secreto
🎂 sair aniversario
🎄 outro natal. ceia
🎆 sair ano.novo reveillon virada fogos
🐰 outro pascoa
🎃 outro halloween fantasia
🎉 sair festa carnaval formatura
💌 outro bilhete
💇 sair cabelo salao
💅 sair unha
👕 sair roupa look.
🧽 casa lavar limpar faxina
🎓 outro aprender curso. aula estudar ingles idioma
🤝 outro voluntari doar doacao ajudar
⛪ sair igreja missa. culto
🍀 outro loteria aposta bingo
🌳 sair parque praca bosque passear passeio orla
🧳 viajar conhecer
`.trim().split('\n').map((linha) => {
  const [fig, tipo, ...palavras] = linha.split(' ');
  return { fig, tipo, acha: new RegExp(`(?:^|[^a-z0-9])(?:${palavras.map((p) => p.replace(/\.$/, '(?![a-z0-9])').replace(/\./g, ' ')).join('|')})`) };
});
const EM_CASA = /(^| )(em|na (minha|nossa|sua)) casa( |$)|no sofa|na cama|na rede/;

const palpites = new Map();
/** { fig, tipo } para um título. fig vem vazia quando nada combina. */
export function adivinhar(titulo) {
  const t = sem(titulo).trim();
  if (!palpites.has(t)) {
    const achou = LISTA.find((x) => x.acha.test(t));
    palpites.set(t, { fig: achou?.fig || '', tipo: EM_CASA.test(t) ? 'casa' : achou?.tipo || 'outro' });
  }
  return palpites.get(t);
}

/* Os papéis. Cada um tem a própria figurinha, para a ideia que não combina com nenhuma da lista. */
export const PAPEIS = [
  { id: 'sol', nome: 'Amarelo', cor: '#ffd45e', dobra: '#dca029', fig: '⭐' }, { id: 'chiclete', nome: 'Rosa', cor: '#ffb1ce', dobra: '#d9769f', fig: '💖' },
  { id: 'ceu', nome: 'Azul', cor: '#a8d8fa', dobra: '#649fca', fig: '🎈' }, { id: 'limao', nome: 'Verde-limão', cor: '#d3e87c', dobra: '#98b138', fig: '🍀' },
  { id: 'uva', nome: 'Lilás', cor: '#d5c3f8', dobra: '#9a81cf', fig: '🔮' }, { id: 'pessego', nome: 'Pêssego', cor: '#ffc19c', dobra: '#da8452', fig: '✨' },
  { id: 'hortela', nome: 'Hortelã', cor: '#a6e5c8', dobra: '#59ab86', fig: '🌈' }, { id: 'creme', nome: 'Creme', cor: '#fff1d8', dobra: '#d4b683', fig: '💡' },
];
export const papelDe = (p) => PAPEIS.find((x) => x.id === p.papel) || PAPEIS[0];
/** Ideia guardada sem cor ganha uma pela ordem em que foi criada. Recebe a lista da mais nova para a mais antiga. */
export function pintar(planos) {
  let i = 0;
  for (const p of [...planos].reverse()) if (!p.papel) p.papel = PAPEIS[i++ % PAPEIS.length].id;
  return planos;
}
export const figDe = (p) => p.fig || adivinhar(p.titulo || '').fig || papelDe(p).fig;
/** A cor seguinte à da última ideia, para as fichinhas vizinhas não saírem iguais. */
export const proximoPapel = (planos) => PAPEIS[planos[0] ? (PAPEIS.indexOf(papelDe(planos[0])) + 1) % PAPEIS.length : 0].id;

/** Para escolher na mão. O que faltar vem do teclado do celular. */
export const ESCOLHAS = '🍿 🍣 🍕 🍔 🍦 🍰 ☕ 🍷 🍳 🧺 🎳 🎤 🎡 🎭 🎸 💃 🌅 🌠 🏞️ 🏖️ 🏕️ 🥾 ✈️ 🚗 🧳 🎲 🎮 🧩 📺 🎨 📸 📚 🎵 🚲 🏊 ⚽ 🏃 🧘 🌱 🐶 🛍️ 🎁 🎂 🎄 🎉 💌 💖 ✨'.split(' ');
/** O último emoji do que foi digitado. Letras, números e espaços não valem. */
export function soEmoji(s) {
  const partes = typeof Intl.Segmenter === 'function' ? Array.from(new Intl.Segmenter('pt', { granularity: 'grapheme' }).segment(s), (x) => x.segment) : [...s];
  return partes.filter((x) => /\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(x)).pop() || '';
}
