/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Testes do renderizador SVG e da leitura de parâmetros (node --test)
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
const { renderRadar, THEMES } = require('../lib/radar-svg');
const { parseChartQuery } = require('../lib/chart-data');

const top = [
  { name: 'JavaScript', percent: 45.2 },
  { name: 'HTML', percent: 22 },
  { name: 'C++', percent: 15 },
];

test('renderRadar gera SVG válido com um eixo por linguagem', () => {
  const svg = renderRadar({ username: 'amaro-netto', top, others: ['Go'], colors: THEMES.dark });
  assert.ok(svg.startsWith('<svg'));
  assert.ok(svg.trim().endsWith('</svg>'));
  assert.equal((svg.match(/<circle /g) || []).length, 3);
  assert.ok(svg.includes('Outras: Go'));
  assert.ok(svg.includes('45.2%'));
});

test('renderRadar escapa nomes e título', () => {
  const svg = renderRadar({ username: 'x', top, colors: THEMES.light, title: '<b>&' });
  assert.ok(!svg.includes('<b>'));
  assert.ok(svg.includes('&lt;b&gt;&amp;'));
});

test('renderRadar desenha fundo só quando não é transparente', () => {
  assert.ok(!renderRadar({ username: 'x', top, colors: THEMES.light }).includes('<rect'));
  assert.ok(renderRadar({ username: 'x', top, colors: THEMES.ctrl3, bg: '101820' }).includes('fill="#101820"'));
});

test('parseChartQuery aplica tema, sobrescritas e limites', () => {
  const opts = parseChartQuery({ username: 'amaro-netto', theme: 'CTRL3', lineColor: 'ff0000', count: '20', others: 'false' });
  assert.equal(opts.theme, 'ctrl3');
  assert.equal(opts.colors.lineColor, 'ff0000');
  assert.equal(opts.colors.textColor, THEMES.ctrl3.textColor);
  assert.equal(opts.bg, '101820');
  assert.equal(opts.count, 8);
  assert.equal(opts.showOthers, false);
});

test('parseChartQuery mantém compatibilidade com URLs antigas', () => {
  const opts = parseChartQuery({ username: 'amaro-netto', lineColor: 'ffffff' });
  assert.equal(opts.theme, 'classic');
  assert.equal(opts.bg, 'transparent');
  assert.equal(opts.count, 5);
  assert.equal(opts.colors.fillColor, '36a2eb');
});
