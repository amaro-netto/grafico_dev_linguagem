/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Testes da figurinha: nota, classe, raridade e desenho (node --test)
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
const { scoreCard, pickClass, languageColor } = require('../lib/card-score');
const { renderCard, renderOg, renderPost } = require('../lib/card-svg');
const { summarize } = require('../lib/github');

function stats(langs, repoCount, meta) {
  const s = summarize(langs, repoCount);
  s.meta = meta;
  return s;
}

const perfil = { id: 42, login: 'dev-teste', name: 'Dev <Teste>', followers: 30, createdAt: '2019-03-01T00:00:00Z' };

test('pickClass identifica classes', () => {
  const cls = (langs) => pickClass(summarize(langs).languages).id;
  assert.equal(cls({ HTML: 50, CSS: 30, JavaScript: 20 }), 'front');
  assert.equal(cls({ HTML: 30, PHP: 40, JavaScript: 30 }), 'full');
  assert.equal(cls({ 'Jupyter Notebook': 70, Python: 30 }), 'dados');
  assert.equal(cls({ Rust: 80, C: 20 }), 'sistemas');
  assert.equal(cls({ Kotlin: 60, Swift: 40 }), 'mobile');
  assert.equal(cls({ Brainfuck: 100 }), 'geral');
});

test('scoreCard fica entre 30 e 99 e a raridade acompanha a nota', () => {
  const fraco = scoreCard({ ...perfil, followers: 0, createdAt: new Date().toISOString() }, stats({ Python: 2000 }, 1, { stars: 0, recentlyActive: 0 }));
  const forte = scoreCard({ ...perfil, followers: 9000, createdAt: '2009-01-01T00:00:00Z' }, stats({ Rust: 3e7, C: 5e6, Go: 2e6, Shell: 1e6 }, 250, { stars: 50000, recentlyActive: 30 }));
  assert.ok(fraco.geral >= 30 && fraco.geral < 65);
  assert.equal(fraco.raridade.id, 'bronze');
  assert.ok(forte.geral >= 88 && forte.geral <= 99);
  assert.equal(forte.raridade.id, 'lendaria');
  for (const a of forte.atributos) assert.ok(a.valor >= 1 && a.valor <= 99);
  assert.equal(forte.atributos.length, 6);
});

test('languageColor usa o Linguist e gera cor estável para o resto', () => {
  assert.equal(languageColor('JavaScript'), 'f1e05a');
  assert.match(languageColor('LinguagemInventada'), /^[0-9a-f]{6}$/);
  assert.equal(languageColor('LinguagemInventada'), languageColor('LinguagemInventada'));
});

test('renderCard escapa textos e funciona sem foto', () => {
  const s = stats({ JavaScript: 5000, HTML: 2000 }, 3, { stars: 1, recentlyActive: 1 });
  const d = { profile: perfil, score: scoreCard(perfil, s), languages: s.languages, avatar: null };
  const svg = renderCard(d);
  assert.ok(svg.startsWith('<svg') && svg.trim().endsWith('</svg>'));
  assert.ok(!svg.includes('<Teste>'));
  assert.ok(svg.includes('Dev &lt;Teste&gt;'));
  assert.ok(renderOg(d).includes('width="1200"'));
  assert.ok(renderPost(d).includes('height="1350"'));
});

test('o card não mostra monstrinhos nem insígnias (cada área no seu lugar)', () => {
  const svg = renderCard({ profile: perfil, score: scoreCard(perfil, stats({ JavaScript: 6e6, HTML: 1e6 }, 10)), languages: summarize({ JavaScript: 6e6, HTML: 1e6 }).languages });
  assert.ok(!svg.includes('MEU TIME'));
  assert.match(svg, /LINGUAGENS/);
});

