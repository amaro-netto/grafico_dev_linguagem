/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Testes das funções de validação e agregação (node --test)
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
const { parseUsername, parseHex, parseColors, parseBool, parseList, hexToRgba, parseIntInRange, parseText } = require('../lib/validate');
const { summarize, hideLanguages } = require('../lib/github');
const { errorSvg } = require('../lib/error-svg');

test('parseUsername aceita logins válidos e rejeita o resto', () => {
  assert.equal(parseUsername('amaro-netto'), 'amaro-netto');
  assert.equal(parseUsername(' @Amaro-Netto '), 'Amaro-Netto');
  assert.equal(parseUsername(['a1', 'b2']), 'a1');
  for (const bad of ['', '-abc', 'abc-', 'a--b', 'a b', '../etc', 'x'.repeat(40), undefined]) {
    assert.equal(parseUsername(bad), null, `deveria rejeitar ${bad}`);
  }
});

test('parseHex normaliza e cai no padrão quando inválido', () => {
  assert.equal(parseHex('#00D6C9', 'x'), '00d6c9');
  assert.equal(parseHex('fff', 'x'), 'ffffff');
  assert.equal(parseHex('zzz', '123456'), '123456');
  assert.equal(parseHex('12345', '123456'), '123456');
});

test('parseColors preenche todas as cores', () => {
  const colors = parseColors({ lineColor: 'ff0000', textColor: 'nope' });
  assert.equal(colors.lineColor, 'ff0000');
  assert.equal(colors.textColor, '222222');
  assert.equal(Object.keys(colors).length, 6);
});

test('parseBool e parseList', () => {
  assert.equal(parseBool('true'), true);
  assert.equal(parseBool('0'), false);
  assert.equal(parseBool(undefined, true), true);
  assert.deepEqual(parseList('HTML, css,,Shell'), ['html', 'css', 'shell']);
});

test('hexToRgba', () => {
  assert.equal(hexToRgba('36a2eb', 0.3), 'rgba(54, 162, 235, 0.3)');
});

test('summarize ordena e calcula percentuais; hideLanguages recalcula', () => {
  const stats = summarize({ CSS: 100, JavaScript: 300, HTML: 100 }, 2);
  assert.deepEqual(stats.languages.map((l) => l.name), ['JavaScript', 'CSS', 'HTML']);
  assert.equal(stats.languages[0].percent, 60);
  const hidden = hideLanguages(stats, ['html']);
  assert.equal(hidden.totalBytes, 400);
  assert.equal(hidden.languages[0].percent, 75);
});

test('errorSvg escapa a mensagem', () => {
  const svg = errorSvg('<script>alert(1)</script>');
  assert.ok(!svg.includes('<script>'));
  assert.ok(svg.includes('&lt;script&gt;'));
});

test('parseIntInRange e parseText', () => {
  assert.equal(parseIntInRange('4', 3, 8, 5), 4);
  assert.equal(parseIntInRange('99', 3, 8, 5), 8);
  assert.equal(parseIntInRange('abc', 3, 8, 5), 5);
  assert.equal(parseText('  Minhas\n linguagens  '), 'Minhas linguagens');
  assert.equal(parseText(''), null);
});
