/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Ranking por temporada: inscrição (opt-in), atualização e consulta
 * @author amaro-netto / Amaro Amarante da Silva Netto
 * @company CTRL+3 · ctrl3.com.br (desenvolvedor da empresa)
 * @contact contato@amaronetto.com.br
 * @date 10/12/2026
 * * SOBRE OS DIREITOS AUTORAIS:
 * A arquitetura, design estrutural e desenvolvimento deste software foram
 * realizados pelo autor supracitado. Os direitos patrimoniais e de licença
 * de uso pertencem à CTRL+3 (ctrl3.com.br).
 * * Ficam resguardados os direitos morais do autor original, sendo vedada a
 * remoção deste aviso de autoria do código-fonte (Lei 9.609/1998).
 */

'use strict';

const store = require('./store');
const { RODA, elementoId, poder } = require('./duel');

const ELEMENTOS = RODA.map(elementoId);

const P = 'gd';
/** Temporadas antigas apagam sozinhas depois de ~13 meses. */
const VIDA_TEMPORADA = 400 * 24 * 3600;
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

/** Temporada mensal no horário de Brasília: "2026-12". */
function temporadaAtual(now = new Date()) {
  const br = new Date(now.getTime() - 3 * 3600 * 1000);
  return `${br.getUTCFullYear()}-${String(br.getUTCMonth() + 1).padStart(2, '0')}`;
}

function temporadaValida(t) {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(String(t || '')) ? t : null;
}

function nomeTemporada(t) {
  const [ano, mes] = t.split('-');
  return `${MESES[Number(mes) - 1]}/${ano}`;
}

/** Temporada anterior a t. */
function temporadaAnterior(t) {
  const [ano, mes] = t.split('-').map(Number);
  return mes === 1 ? `${ano - 1}-12` : `${ano}-${String(mes - 1).padStart(2, '0')}`;
}

const k = {
  inscritos: () => `${P}:inscritos`,
  perfil: (login) => `${P}:p:${login.toLowerCase()}`,
  geral: (t) => `${P}:t:${t}:geral`,
  elemento: (t, e) => `${P}:t:${t}:el:${e}`,
  lang: (t, l) => `${P}:t:${t}:lang:${l}`,
  langs: (t) => `${P}:t:${t}:langs`,
  limite: (chave) => `${P}:rl:${chave}`,
};

/** Pontuação do ranking geral: poder do time + desempate pelo nível de todos os monstrinhos. */
function pontos(data) {
  const niveis = (data.time || []).reduce((soma, m) => soma + m.nivel, 0);
  return data.poder + niveis / 1000;
}

/** Melhor monstrinho de cada elemento no time, com o poder dele. */
function melhoresPorElemento(time) {
  const melhores = {};
  for (const m of time || []) {
    const id = elementoId(m.elemento);
    const p = poder(m, null).total;
    if (!melhores[id] || p > melhores[id].poder) {
      melhores[id] = { nome: m.nome, linguagem: m.linguagem, estagio: m.estagio, elemento: m.elemento, poder: p };
    }
  }
  return melhores;
}

async function inscrito(login) {
  if (!store.enabled()) return false;
  return (await store.cmd('SISMEMBER', k.inscritos(), login.toLowerCase())) === 1;
}

/** Grava (ou atualiza) o perfil na temporada atual. Só para inscritos. */
async function registrar(data, t = temporadaAtual()) {
  const login = data.profile.login.toLowerCase();
  const melhores = melhoresPorElemento(data.time);
  const resumo = {
    login: data.profile.login,
    nome: data.profile.name,
    poder: data.poder,
    time: (data.time || []).slice(0, 3).map((m) => ({ nome: m.nome, linguagem: m.linguagem, estagio: m.estagio, nivel: m.nivel })),
    melhores,
    atualizado: new Date().toISOString(),
  };
  const cmds = [
    ['SET', k.perfil(login), JSON.stringify(resumo)],
    ['ZADD', k.geral(t), pontos(data), login],
    ...ELEMENTOS.filter((e) => !melhores[e]).map((e) => ['ZREM', k.elemento(t, e), login]),
    ...Object.entries(melhores).map(([e, m]) => ['ZADD', k.elemento(t, e), m.poder, login]),
  ];
  const expirar = [k.geral(t), k.langs(t), ...Object.keys(melhores).map((e) => k.elemento(t, e))];
  for (const l of data.languages.slice(0, 8)) {
    cmds.push(['ZADD', k.lang(t, l.name), l.bytes, login]);
    cmds.push(['SADD', k.langs(t), l.name]);
    expirar.push(k.lang(t, l.name));
  }
  for (const chave of expirar) cmds.push(['EXPIRE', chave, VIDA_TEMPORADA]);
  await store.pipeline(cmds);
  return resumo;
}

/** Atualiza só se a pessoa estiver inscrita. Nunca derruba a página por erro do banco. */
async function atualizarSeInscrito(data) {
  try {
    if (await inscrito(data.profile.login)) await registrar(data);
  } catch (error) {
    console.warn('[ranking] não atualizou:', error.message);
  }
}

async function entrar(data) {
  await store.cmd('SADD', k.inscritos(), data.profile.login.toLowerCase());
  return registrar(data);
}

async function sair(login, t = temporadaAtual()) {
  const l = login.toLowerCase();
  const langs = (await store.cmd('SMEMBERS', k.langs(t))) || [];
  await store.pipeline([
    ['SREM', k.inscritos(), l],
    ['DEL', k.perfil(l)],
    ['ZREM', k.geral(t), l],
    ...ELEMENTOS.map((e) => ['ZREM', k.elemento(t, e), l]),
    ...langs.map((lang) => ['ZREM', k.lang(t, lang), l]),
  ]);
}

/** Posição (1 = primeiro) no ranking geral da temporada, ou null. */
async function posicao(login, t = temporadaAtual()) {
  if (!store.enabled()) return null;
  const [rank, total] = await store.pipeline([
    ['ZREVRANK', k.geral(t), login.toLowerCase()],
    ['ZCARD', k.geral(t)],
  ]);
  return rank === null || rank === undefined ? null : { posicao: Number(rank) + 1, total: Number(total) };
}

/**
 * Lista do ranking.
 * @param {{ tipo: 'geral'|'elemento'|'lang', valor?: string, temporada?: string, limite?: number }} q
 */
async function listar({ tipo = 'geral', valor, temporada = temporadaAtual(), limite = 50 }) {
  const chave = tipo === 'elemento' ? k.elemento(temporada, valor) : tipo === 'lang' ? k.lang(temporada, valor) : k.geral(temporada);
  const bruto = (await store.cmd('ZREVRANGE', chave, 0, limite - 1, 'WITHSCORES')) || [];
  const logins = [];
  const pontosPor = {};
  for (let i = 0; i < bruto.length; i += 2) {
    logins.push(bruto[i]);
    pontosPor[bruto[i]] = Number(bruto[i + 1]);
  }
  if (!logins.length) return [];
  const perfis = await store.cmd('MGET', ...logins.map((l) => k.perfil(l)));
  // Quem saiu do ranking não tem mais perfil salvo: some também das temporadas antigas.
  return logins
    .map((login, i) => (perfis[i] ? { ...JSON.parse(perfis[i]), pontos: pontosPor[login] } : null))
    .filter(Boolean)
    .map((p, i) => ({ ...p, posicao: i + 1 }));
}

/** Linguagens com ranking na temporada. */
async function linguagens(temporada = temporadaAtual()) {
  return ((await store.cmd('SMEMBERS', k.langs(temporada))) || []).sort((a, b) => a.localeCompare(b));
}

/** Limite simples por chave (ex.: IP): até `max` ações por hora. */
async function dentroDoLimite(chave, max = 20) {
  if (!store.enabled()) return true;
  const hora = new Date().toISOString().slice(0, 13);
  const [n] = await store.pipeline([['INCR', k.limite(`${chave}:${hora}`)], ['EXPIRE', k.limite(`${chave}:${hora}`), 3600]]);
  return Number(n) <= max;
}

module.exports = {
  ELEMENTOS, temporadaAtual, temporadaValida, temporadaAnterior, nomeTemporada,
  pontos, inscrito, registrar, atualizarSeInscrito, entrar, sair, posicao, listar, linguagens, dentroDoLimite,
  enabled: store.enabled,
};
