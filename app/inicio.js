/* Ponto de partida: escolhe onde os dados moram e desenha a tela certa. */
import { html, render, useEffect } from '../externo/preact.js';
import { S, acertarRelogio, fechar, mudar, useEstado } from './nucleo/estado.js';
import * as dados from './dados/cantinho.js';
import { ABA } from './desenho/objetos.js';
import { corDe } from './desenho/cores.js';
import { Lua } from './desenho/lua.js';
import { trancada } from './dominio/cartas.js';
import { Cena, FolhaBilhete, FolhaConstelacao, FolhaData, FolhaDatas, FolhaDia, FolhaGestos, FolhaPergunta, FolhaPerguntaForm, FolhaPerguntas, Hoje } from './telas/hoje.js';
import { FolhaPlano, FolhaPlanoData, FolhaPlanoForm, FolhaSorteio, Planos } from './telas/planos.js';
import { Cuidar, FolhaHabito, FolhaHabitoForm, FolhaPremio } from './telas/cuidar.js';
import { FolhaMemoria, FolhaMemoriaForm, FolhaVersao, Memorias } from './telas/memorias.js';
import { Cartas, FolhaCarta, FolhaCartaForm, Leitura } from './telas/cartas.js';
import { FolhaAjustes, FolhaConvite, FolhaInstalar, FolhaNomeBarco, FolhaPerfil } from './telas/ajustes.js';
import { Entrada, lerConviteDoLink } from './telas/entrada.js';
import { Aviso, acompanharTela } from './pecas/pecas.js';

const TELAS = { hoje: Hoje, planos: Planos, cuidar: Cuidar, memorias: Memorias, cartas: Cartas };
const ABAS = [['hoje', 'Hoje'], ['planos', 'Planos'], ['cuidar', 'Cuidar'], ['memorias', 'Memórias'], ['cartas', 'Cartas']];
const FOLHAS = {
  dia: FolhaDia, gestos: FolhaGestos, pergunta: FolhaPergunta, perguntaForm: FolhaPerguntaForm, perguntas: FolhaPerguntas, bilhete: FolhaBilhete, datas: FolhaDatas, data: FolhaData, constelacao: FolhaConstelacao,
  plano: FolhaPlano, planoForm: FolhaPlanoForm, planoData: FolhaPlanoData, sorteio: FolhaSorteio, habito: FolhaHabito, habitoForm: FolhaHabitoForm, premio: FolhaPremio,
  memoria: FolhaMemoria, memoriaForm: FolhaMemoriaForm, versao: FolhaVersao, carta: FolhaCarta, cartaForm: FolhaCartaForm, ler: Leitura,
  ajustes: FolhaAjustes, perfil: FolhaPerfil, nomeBarco: FolhaNomeBarco, convite: FolhaConvite, instalar: FolhaInstalar,
};

function Barra() {
  const i = ABAS.findIndex(([id]) => id === S.aba), a = corDe(S.pessoas.a?.cor), b = corDe(S.pessoas.b?.cor || 'pitaya');
  const novidades = {
    cartas: S.cartas.some((c) => c.de === S.outro && !c.abertaEm && !trancada(c, S.dia)),
    memorias: S.memorias.some((m) => m.cego && m.contou?.[S.outro] && !m.contou?.[S.eu]),
  };
  return html`<nav class="barra" aria-label="Lugares"><svg class="barra-onda" viewBox="0 0 400 14" preserveAspectRatio="none" aria-hidden="true"><path d="M0 15V9q20-12 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0v6z" /></svg>
    <svg class="barquinho" style=${`--i:${i}`} viewBox="0 0 78 34" aria-hidden="true"><path d="M2 4 39 12v20H14z" fill=${a.cor} /><path d="M39 12 76 4 64 32H39z" fill=${b.cor} /><path d="M2 4l37 8 37-8" fill="none" stroke="#fff8f0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" /></svg>
    ${ABAS.map(([id, n]) => html`<button key=${id} aria-current=${S.aba === id ? 'page' : undefined} onClick=${() => (S.aba === id ? document.querySelector('.rolagem')?.scrollTo({ top: 0, behavior: 'smooth' }) : mudar({ aba: id }))}><svg class="aba-ic" viewBox="0 0 32 32" aria-hidden="true">${ABA[id]}</svg>${novidades[id] && html`<i class="ponto-aba" aria-hidden="true" />`}<span>${n}</span></button>`)}</nav>`;
}

/* A primeira vez de quem foi convidado começa pela carta, se houver uma. */
function Dentro() {
  const Tela = TELAS[S.aba], F = S.folha && FOLHAS[S.folha.tipo], bv = S.eu === 'b' ? dados.cartaDeBoasVindas() : null, esperando = bv && !bv.abertaEm;
  useEffect(() => { if (esperando) dados.abrirCarta(bv).then(() => mudar({ folha: { tipo: 'ler', id: bv.id, n: 1, primeira: true } })); }, [!!esperando]);
  useEffect(() => dados.acompanharPerguntas(), [S.dia, Object.keys(S.respostas).filter((id) => id >= S.dia).sort().join()]);
  const { tipo, n, saindo, primeira, ...args } = S.folha || {};
  /* Se o outro apagar o que está aberto aqui, a folha some sozinha. Sem isto o app ficaria achando que ela continua aberta. */
  useEffect(() => { if (n && S.folha?.n === n && !S.folha.saindo && !document.querySelector('dialog.folha')) fechar(); });
  return html`<main class=${`aba-${S.aba}`}><${Tela} key=${S.aba} /></main><${Barra} />${F && html`<${F} key=${n} ...${args} depois=${primeira ? () => mudar({ folha: null }) : undefined} />`}`;
}

const PROBLEMAS = {
  internet: ['Sem internet', 'Abra de novo quando a conexão voltar.'], demora: ['Está demorando', 'Confira a internet. Se for a primeira vez, veja se o banco foi criado no Firebase, no passo 4 do guia.'], regras: ['O Firebase não deixou entrar', 'Confira se as regras foram publicadas. É o passo 5 do guia.'], outro: ['Algo deu errado', 'Feche e abra de novo.'],
};
const Placa = ({ titulo, children }) => html`<section class="entrada-app"><${Cena} a=${null} b=${null} astro=${html`<i class="astro"><${Lua} /></i>`} /><div class="capa"><h1>${titulo}</h1>${children}</div></section>`;

function App({ extra }) {
  useEstado();
  useEffect(acompanharTela, []);
  const tela = S.fase === 'dentro' && !S.embarcando ? html`<${Dentro} />`
    : S.fase === 'fora' || S.fase === 'semBarco' || S.embarcando ? html`<${Entrada} />`
      : S.fase === 'configurar' ? html`<${Placa} titulo="Falta ligar o Firebase"><p>Cole as suas chaves em configuracao.js. O passo a passo está no guia CONFIGURAR-FIREBASE.md.</p><div class="pilha"><button class="bt forte grande" onClick=${S.experimentar}>Experimentar sem conta</button></div></${Placa}>`
        : S.fase === 'problema' ? html`<${Placa} titulo=${PROBLEMAS[S.problema][0]}><p>${PROBLEMAS[S.problema][1]}</p><div class="pilha"><button class="bt forte" onClick=${() => location.reload()}>Tentar de novo</button>${S.uid && html`<button class="bt agua" onClick=${() => dados.conta.sair()}>Sair da conta</button>`}</div></${Placa}>`
          : html`<section class="entrada-app abrindo"><${Cena} a=${null} b=${null} astro=${html`<i class="astro"><${Lua} /></i>`} /></section>`;
  return html`${extra && html`<${extra} />`}${tela}${(!S.folha || S.folha.saindo) && html`<${Aviso} />`}`;
}

/** @param {{porta?: object, extra?: Function}} o porta: onde os dados moram. extra: faixa por cima do app (modo de teste). */
/* Quem anda pelo app com o teclado vê o contorno de foco; um toque ou clique o esconde de novo (veja base.css). */
const PELO_TECLADO = /^(Tab|Arrow|Escape|Enter| $)/;
const marcarTeclado = (e) => { if (PELO_TECLADO.test(e.key) && (e.key === 'Tab' || !e.target.closest?.('input, textarea, select, [contenteditable]'))) document.documentElement.classList.add('teclado'); };

export function comecar({ porta = null, extra = null } = {}) {
  addEventListener('keydown', marcarTeclado, true);
  addEventListener('pointerdown', () => document.documentElement.classList.remove('teclado'), true);
  acertarRelogio(); setInterval(acertarRelogio, 30000);
  document.addEventListener('visibilitychange', () => document.hidden || acertarRelogio());
  S.convite = lerConviteDoLink();
  render(html`<${App} extra=${extra} />`, document.getElementById('app'));
  if (porta) dados.ligar(porta);
}
