/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Testes do duelo, da inscrição e do ranking por temporada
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

const test = require('node:test');
const assert = require('node:assert/strict');
const { summarize } = require('../lib/github');
const { scoreCard } = require('../lib/card-score');
const { duelar, renderDuel, frase } = require('../lib/duel');
const { temFigurinha } = require('../api/inscricao');
const ranking = require('../lib/ranking');
const { instalar } = require('./fake-upstash');

const AGORA = Date.parse('2026-12-10T12:00:00Z');

function dev(login, langs, extra = {}) {
  const stats = summarize(langs, Object.keys(langs).length * 3);
  stats.meta = { stars: extra.stars || 0, recentlyActive: extra.ativos || 0 };
  const profile = { id: 1, login, name: login, followers: extra.seguidores || 0, createdAt: extra.criado || '2020-01-01T00:00:00Z', avatarUrl: '' };
  return { profile, score: scoreCard(profile, stats, AGORA), languages: stats.languages, time: [] };
}

const forte = dev('forte', { JavaScript: 4e6, TypeScript: 2e6, Python: 1e6, Go: 5e5 }, { stars: 300, ativos: 12, seguidores: 200, criado: '2014-01-01T00:00:00Z' });
const fraco = dev('fraco', { HTML: 20000 }, { criado: '2025-06-01T00:00:00Z' });

test('duelar: o perfil mais forte vence e o placar soma no máximo 6', () => {
  const d = duelar(forte, fraco);
  assert.equal(d.rodadas.length, 6);
  assert.equal(d.vencedor, 0);
  assert.ok(d.placar[0] + d.placar[1] <= 6);
  assert.match(frase(forte, fraco, d), /^forte vence por \d a \d$/);
  assert.equal(duelar(fraco, forte).vencedor, 1);
});

test('duelar: espelho dá empate técnico', () => {
  const d = duelar(forte, forte);
  assert.deepEqual(d.placar, [0, 0]);
  assert.equal(d.vencedor, null);
  assert.equal(frase(forte, forte, d), 'Empate técnico!');
});

test('renderDuel gera SVG 1200x630 com nomes escapados', () => {
  const malicioso = dev('x', { Rust: 1e5 });
  malicioso.profile.name = '<script>';
  const svg = renderDuel(forte, malicioso);
  assert.match(svg, /^<svg[^>]+width="1200" height="630"/);
  assert.ok(!svg.includes('<script>'));
  assert.match(svg, /DUELO GRAFDEV/);
});

test('temFigurinha exige o login exato no README', () => {
  const md = '[![Figurinha](https://grafdev.amaronetto.com.br/api/card?username=Ana)](https://grafdev.amaronetto.com.br/u/Ana)';
  assert.equal(temFigurinha(md, 'ana'), true);
  assert.equal(temFigurinha('![t](/api/team?username=ana&theme=dark)', 'ana'), true);
  assert.equal(temFigurinha('![c](/api/card?theme=dark&amp;username=ana)', 'ana'), true);
  assert.equal(temFigurinha(md, 'an'), false);
  assert.equal(temFigurinha('/u/anabela', 'ana'), false);
  assert.equal(temFigurinha('', 'ana'), false);
});

test('temporadas mensais no horário de Brasília', () => {
  assert.equal(ranking.temporadaAtual(new Date('2027-01-01T02:00:00Z')), '2026-12');
  assert.equal(ranking.temporadaAtual(new Date('2027-01-01T03:00:00Z')), '2027-01');
  assert.equal(ranking.temporadaAnterior('2027-01'), '2026-12');
  assert.equal(ranking.nomeTemporada('2026-12'), 'dez/2026');
  assert.equal(ranking.temporadaValida('2026-13'), null);
  assert.equal(ranking.temporadaValida('2026-02'), '2026-02');
});

test('ranking desligado sem variáveis do Upstash', async () => {
  delete process.env.KV_REST_API_URL;
  delete process.env.UPSTASH_REDIS_REST_URL;
  assert.equal(ranking.enabled(), false);
  assert.equal(await ranking.posicao('forte'), null);
  assert.equal(await ranking.inscrito('forte'), false);
});

test('entrar, ordenar, atualizar só inscritos e sair', async (t) => {
  const db = instalar();
  t.after(() => db.desinstalar());
  const tp = ranking.temporadaAtual();

  await ranking.entrar(fraco);
  await ranking.entrar(forte);
  assert.deepEqual(await ranking.posicao('forte'), { posicao: 1, total: 2 });
  assert.deepEqual(await ranking.posicao('FRACO'), { posicao: 2, total: 2 });

  const geral = await ranking.listar({ tipo: 'geral', temporada: tp });
  assert.deepEqual(geral.map((p) => [p.login, p.posicao]), [['forte', 1], ['fraco', 2]]);
  const js = await ranking.listar({ tipo: 'lang', valor: 'JavaScript', temporada: tp });
  assert.deepEqual(js.map((p) => p.login), ['forte']);
  assert.ok((await ranking.linguagens(tp)).includes('HTML'));

  const curioso = dev('curioso', { C: 1e6 });
  await ranking.atualizarSeInscrito(curioso);
  assert.equal(await ranking.posicao('curioso'), null, 'quem não entrou não aparece');

  await ranking.sair('forte');
  assert.equal(await ranking.inscrito('forte'), false);
  assert.deepEqual(await ranking.posicao('fraco'), { posicao: 1, total: 1 });
  assert.deepEqual((await ranking.listar({ temporada: tp })).map((p) => p.login), ['fraco']);
});

test('quem sai some também das temporadas antigas', async (t) => {
  const db = instalar();
  t.after(() => db.desinstalar());
  await ranking.entrar(forte);
  await ranking.registrar(forte, '2026-11');
  await ranking.registrar(fraco, '2026-11');
  await ranking.entrar(fraco);
  await ranking.sair('forte');
  const nov = await ranking.listar({ temporada: '2026-11' });
  assert.deepEqual(nov.map((p) => [p.login, p.posicao]), [['fraco', 1]]);
});

test('limite de tentativas por chave', async (t) => {
  const db = instalar();
  t.after(() => db.desinstalar());
  for (let i = 0; i < 3; i += 1) assert.equal(await ranking.dentroDoLimite('ip:1', 3), true);
  assert.equal(await ranking.dentroDoLimite('ip:1', 3), false);
  assert.equal(await ranking.dentroDoLimite('ip:2', 3), true);
});
