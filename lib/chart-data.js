/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Leitura comum dos parâmetros e montagem dos dados do gráfico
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

const {
  parseUsername, parseColors, parseBool, parseList, parseIntInRange, parseText, parseHex,
} = require('./validate');
const { getLanguageStats, hideLanguages } = require('./github');
const { THEMES } = require('./radar-svg');

/** Converte a query da URL em opções já validadas. */
function parseChartQuery(query = {}) {
  const themeName = String(query.theme || '').toLowerCase();
  const theme = THEMES[themeName] || THEMES.classic;
  const rawBg = String(query.bg || '').toLowerCase();
  const bg = rawBg === 'transparent' ? 'transparent' : parseHex(rawBg, theme.bg);

  return {
    username: parseUsername(query.username),
    theme: THEMES[themeName] ? themeName : 'classic',
    colors: parseColors(query, theme),
    bg,
    count: parseIntInRange(query.count, 3, 8, 5),
    showOthers: parseBool(query.others, true),
    includeForks: parseBool(query.forks),
    hide: parseList(query.hide),
    title: parseText(query.title),
  };
}

/** Busca as linguagens e separa o "top N" do restante. */
async function loadChartData(opts) {
  const stats = hideLanguages(
    await getLanguageStats(opts.username, { includeForks: opts.includeForks }),
    opts.hide,
  );
  const top = stats.languages.slice(0, opts.count);
  const others = stats.languages.slice(opts.count).map((lang) => lang.name);
  return { stats, top, others };
}

module.exports = { parseChartQuery, loadChartData };
