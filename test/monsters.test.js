/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Testes dos monstrinhos e das insígnias (node --test)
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
const { evolucao, monstro, montarTime, desenharMonstro, nomeDo } = require('../lib/monsters');
const { calcularInsignias, desenharInsignia } = require('../lib/badges');
const { summarize } = require('../lib/github');

test('evolução segue os limites de bytes', () => {
  assert.equal(evolucao(10 * 1024).estagio, 0);
  assert.equal(evolucao(50 * 1024).estagio, 1);
  assert.equal(evolucao(600 * 1024).estagio, 2);
  assert.equal(evolucao(6 * 1024 * 1024).estagio, 3);
  assert.equal(evolucao(6 * 1024 * 1024).proximo, null);
  const meio = evolucao(275 * 1024);
  assert.ok(meio.progresso > 0.4 && meio.progresso < 0.6);
  assert.ok(evolucao(1).nivel >= 1 && evolucao(1e9).nivel <= 100);
});

test('nomes: próprios para as conhecidas e gerados para o resto', () => {
  assert.equal(nomeDo('JavaScript', 1), 'Jotinha');
  assert.equal(nomeDo('Python', 0), 'Ovo de Python');
  assert.equal(nomeDo('Elm', 3), 'Elmônix');
});

test('o mesmo monstrinho sai sempre igual e o SVG é válido', () => {
  const a = desenharMonstro(monstro('Haskell', 1e6), 'x');
  const b = desenharMonstro(monstro('Haskell', 1e6), 'x');
  assert.equal(a, b);
  for (const estagio of [1e3, 1e5, 1e6, 1e7]) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg">${desenharMonstro(monstro('C++', estagio), 'y')}</svg>`;
    assert.equal((svg.match(/<g/g) || []).length, (svg.match(/<\/g>/g) || []).length);
  }
});

test('montarTime respeita o limite', () => {
  const stats = summarize({ JavaScript: 9e5, HTML: 3e5, CSS: 1e5, PHP: 5e4, Shell: 1e4, Nix: 5e3, Go: 100 });
  const time = montarTime(stats.languages, 6);
  assert.equal(time.length, 6);
  assert.equal(time[0].linguagem, 'JavaScript');
  assert.equal(time[0].estagio, 2);
});

test('insígnias: níveis, bloqueadas e selo de mestre', () => {
  const stats = summarize({ Rust: 6 * 1024 * 1024, C: 1e5, Go: 1e5, Python: 1e5, Shell: 1e5 }, 45);
  stats.meta = { stars: 150, recentlyActive: 2 };
  const perfil = { followers: 5, createdAt: '2015-01-01T00:00:00Z' };
  const { conquistadas, bloqueadas } = calcularInsignias(perfil, stats);
  const por = Object.fromEntries(conquistadas.map((i) => [i.id, i]));
  assert.equal(por.opensource.tier.id, 'prata');
  assert.equal(por.veterano.tier.id, 'ouro');
  assert.equal(por.construtor.tier.id, 'prata');
  assert.equal(por.poliglota.tier.id, 'bronze');
  assert.ok(por['mestre-Rust']);
  assert.deepEqual(bloqueadas.map((b) => b.id).sort(), ['influente', 'maratonista']);
  assert.ok(desenharInsignia(por['mestre-Rust']).includes('RUST'));
});
