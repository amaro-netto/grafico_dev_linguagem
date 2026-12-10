/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Testes da batalha de monstrinhos, da inscrição e do ranking por temporada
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
const { duelar, renderDuel, frase, narrar, poder, poderTime, temVantagem, RODA, BONUS_ESTAGIO } = require('../lib/duel');
const { montarTime } = require('../lib/monsters');
const { temFigurinha } = require('../api/inscricao');
const ranking = require('../lib/ranking');
const { instalar } = require('./fake-upstash');

const AGORA = Date.parse('2026-12-10T12:00:00Z');

function dev(login, langs, extra = {}) {
  const stats = summarize(langs, Object.keys(langs).length * 3);
  stats.meta = { stars: extra.stars || 0, recentlyActive: extra.ativos || 0 };
  const profile = { id: 1, login, name: login, followers: extra.seguidores || 0, createdAt: extra.criado || '2020-01-01T00:00:00Z', avatarUrl: '' };
  const time = montarTime(stats.languages);
  return { profile, score: scoreCard(profile, stats, AGORA), languages: stats.languages, time, poder: poderTime(time) };
}

const forte = dev('forte', { JavaScript: 4e6, TypeScript: 2e6, Python: 1e6, Go: 5e5 }, { stars: 300, ativos: 12, seguidores: 200, criado: '2014-01-01T00:00:00Z' });
const fraco = dev('fraco', { HTML: 20000 }, { criado: '2025-06-01T00:00:00Z' });

test('roda de elementos: cada um vence o seguinte e fecha o ciclo', () => {
  assert.equal(RODA.length, 8);
  RODA.forEach((e, i) => {
    const prox = RODA[(i + 1) % RODA.length];
    assert.equal(temVantagem(e, prox), true);
    assert.equal(temVantagem(prox, e), false);
  });
  assert.equal(temVantagem('Pixel', 'Pixel'), false);
});

test('poder = nível + bônus do estágio, com +25% de vantagem', () => {
  const m = (elemento, nivel, estagio) => ({ elemento, nivel, estagio });
  assert.deepEqual(poder(m('Pixel', 70, 1), m('Metal', 1, 0)), { base: 78, vantagem: false, total: 78 });
  assert.deepEqual(poder(m('Pixel', 70, 1), m('Névoa', 1, 0)), { base: 78, vantagem: true, total: 98 });
  assert.equal(poder(m('Código', 90, 3), null).total, 90 + BONUS_ESTAGIO[3]);
});

test('batalha: time mais forte vence e o resultado não muda entre chamadas', () => {
  const d = duelar(forte, fraco);
  assert.equal(d.batalhas.length, 3);
  assert.equal(d.vencedor, 0);
  assert.deepEqual(d.placar, [3, 0]);
  assert.deepEqual(duelar(forte, fraco), d);
  assert.equal(duelar(fraco, forte).vencedor, 1);
  assert.match(frase(forte, fraco, d), /^Time de forte vence por 3 a 0$/);
  assert.match(narrar(d.batalhas[0]), /usa .+ e vence .+ por \d+ a \d+\./);
});

test('batalha: time menor perde por W.O. a batalha sem lutador', () => {
  const d = duelar(forte, fraco);
  const wo = d.batalhas.filter((b) => b.wo);
  assert.equal(wo.length, 2, 'fraco só tem 1 monstrinho');
  assert.ok(wo.every((b) => b.vence === 0));
  assert.match(narrar(wo[0]), /W\.O\./);
});

test('batalha espelhada dá empate técnico', () => {
  const d = duelar(forte, forte);
  assert.equal(d.vencedor, null);
  assert.equal(frase(forte, forte, d), 'Empate técnico!');
});

test('renderDuel gera SVG 1200x630 com nomes escapados', () => {
  const malicioso = dev('x<script>', { Rust: 1e5 });
  const svg = renderDuel(forte, malicioso);
  assert.match(svg, /^<svg[^>]+width="1200" height="630"/);
  assert.ok(!svg.includes('<script>'));
  assert.match(svg, /BATALHA DE MONSTRINHOS/);
});

test('inscrição exige o time com o login exato no README', () => {
  const md = '[![Time](https://grafdev.amaronetto.com.br/api/team?username=Ana)](https://grafdev.amaronetto.com.br/time/Ana)';
  assert.equal(temFigurinha(md, 'ana'), true);
  assert.equal(temFigurinha('![t](/api/team?username=ana&theme=dark)', 'ana'), true);
  assert.equal(temFigurinha('![c](/api/team?max=3&amp;username=ana)', 'ana'), true);
  assert.equal(temFigurinha('![c](/api/card?username=ana)', 'ana'), false, 'o card não vale para o ranking de times');
  assert.equal(temFigurinha(md, 'an'), false);
  assert.equal(temFigurinha('/time/anabela', 'ana'), false);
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

test('ranking por elemento guarda o melhor monstrinho de cada elemento', async (t) => {
  const db = instalar();
  t.after(() => db.desinstalar());
  await ranking.entrar(forte);
  await ranking.entrar(fraco);
  const tp = ranking.temporadaAtual();
  const pixel = await ranking.listar({ tipo: 'elemento', valor: 'pixel', temporada: tp });
  assert.ok(pixel.length >= 1);
  assert.ok(pixel.every((p) => p.melhores.pixel && p.melhores.pixel.poder === Math.round(p.pontos)));
  assert.ok(ranking.ELEMENTOS.includes('nevoa') && ranking.ELEMENTOS.includes('codigo'));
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
