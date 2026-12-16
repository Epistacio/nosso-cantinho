# Nosso Cantinho

Um barco só de vocês dois. Cada pessoa tem a própria conta, as duas sentam no mesmo barco, e o tempo de cada lado mostra como cada uma está hoje.

Site estático: HTML, CSS e JavaScript. O código fica em `app/` e `estilos/`, e o site carrega a versão já montada em `montado/`: o app inteiro num arquivo, os estilos em outro e o Firebase num pedaço à parte. Contas e dados ficam no Firebase (Authentication e Cloud Firestore).

## Colocar no ar

1. Preencha `configuracao.js` com as chaves do seu projeto do Firebase.
2. Publique `firestore.rules` no Firestore do mesmo projeto.
3. Ative o GitHub Pages para a branch `main`, pasta `/ (root)`.

Sem chaves em `configuracao.js`, o site abre em modo de experiência e guarda tudo só no aparelho.

## Pastas

| Pasta | O que tem |
| --- | --- |
| `app/nucleo` | estado único do app e contas com datas |
| `app/dominio` | regras do app, sem tela e sem banco: climas, gestos, perguntas, ideias e figurinhas, hábitos, cartas, próximo passo, a Lua de cada noite e o céu (presença, estrelas cadentes, constelação dos planos) |
| `app/dados` | operações com os dados e as duas ligações possíveis: `firebase.js` e `aparelho.js` |
| `app/desenho` | os desenhos em SVG: bonecos, barco e fio vermelho, lago, lua, constelação, pote, objetos, ícones |
| `app/pecas` | folha de papel, fichinha, campos, montagem do boneco |
| `app/telas` | Hoje, Planos, Cuidar, Memórias, Cartas, Ajustes e Entrada |
| `estilos` | cores por hora do dia, cena e telas |
| `externo` | Preact e Firebase já empacotados, para não depender de outro site |
| `montado` | o que o site carrega de fato, gerado pelo `npm run montar` a partir de `app/`, `estilos/` e `externo/` |
| `testes` | testes das regras do app e das regras do banco |

## Dados

```
usuarios/{uid}                     em qual barco a pessoa está e de que lado
usuarios/{uid}/rascunhos           cartas que só ela vê
convites/{codigo}                  o lugar guardado para quem ainda vai entrar
cantinhos/{id}                     o barco: membros, pessoas, contador, nome
cantinhos/{id}/{colecao}           datas, planos, memorias, fotos, falas, respostas, habitos,
                                   remadas, semanas, cartas, climas, gestos, presenca, estrelas
…/respostas|memorias|cartas/{id}/textos   o que fica fechado até a hora certa
```

As regras em `firestore.rules` garantem que só os dois membros leem o barco, que o convite só funciona uma vez, que a resposta de uma pessoa só abre depois da resposta da outra, que a pergunta escrita para amanhã só pode ser lida amanhã, que uma carta com data não abre antes e que cada estrela cadente sai em nome de quem mandou.

## Mexer no código

```
npm install
npm run montar          # junta o código em montado/ e atualiza sw.js
npm run abrir           # http://localhost:8080
npm run testar          # regras do app
npm run testar:regras   # regras do banco, no emulador (precisa de Java)
```

Depois de mexer em `app/`, `estilos/` ou `externo/`, rode `npm run montar` antes de publicar. Ele refaz `montado/`, as linhas do app no `index.html` e a lista do `sw.js`, com uma `VERSAO` nova, que é o que avisa os celulares de que existe versão nova. Mudou só `configuracao.js`? Não precisa montar.

A Lua do disco do contador é calculada para a cidade que dá nome ao fuso horário do celular, sem pedir localização (`app/dominio/lua.js`).

A figurinha de cada ideia sai do título. Para ensinar uma palavra nova, acrescente-a na lista de `app/dominio/figurinhas.js`, que explica o formato no começo.

Ícones: [Phosphor](https://phosphoricons.com) (MIT). Letras: Bagel Fat One, Gabarito, Caveat, Patrick Hand, Gochi Hand e Shadows Into Light (SIL Open Font License).
