/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Função serverless que gera o gráfico de radar (Vercel)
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

// Rota: /api/generate-chart?username=<login>
// Parâmetros opcionais:
//   lineColor, fillColor, pointColor, textColor, gridColor, angleLineColor  (hex sem #)
//   forks=true   inclui repositórios que são fork (padrão: ignora)
//   hide=HTML,CSS  oculta linguagens e recalcula os percentuais

const QuickChart = require('quickchart-js');
const { parseUsername, parseColors, parseBool, parseList, hexToRgba } = require('../lib/validate');
const { getLanguageStats, hideLanguages, GitHubError } = require('../lib/github');
const { sendError } = require('../lib/error-svg');

const MAX_RADAR_POINTS = 5;

function buildChartConfig(username, top, colors) {
  const labels = top.map((lang) => lang.name);
  const data = top.map((lang) => Number(lang.percent.toFixed(1)));
  // Escala acompanha a maior linguagem (arredondada para cima de 10 em 10),
  // para o radar não ficar "espremido" quando ninguém passa de 40%.
  const max = Math.min(100, Math.max(20, Math.ceil(Math.max(...data, 0) / 10) * 10));

  return {
    type: 'radar',
    data: {
      labels,
      datasets: [{
        label: '',
        data,
        backgroundColor: hexToRgba(colors.fillColor, 0.3),
        borderColor: `#${colors.lineColor}`,
        borderWidth: 2,
        pointBackgroundColor: `#${colors.pointColor}`,
        pointRadius: 5,
      }],
    },
    options: {
      layout: { padding: 20 },
      plugins: {
        legend: { display: false },
        title: {
          display: true,
          text: `Top ${labels.length} linguagens de ${username}`,
          font: { size: 20, weight: 'bold', family: 'Arial' },
          color: `#${colors.textColor}`,
        },
      },
      scales: {
        r: {
          min: 0,
          max,
          ticks: {
            stepSize: max / 5,
            backdropColor: 'transparent',
            color: `#${colors.textColor}`,
            font: { size: 12, weight: 'bold' },
          },
          pointLabels: { color: `#${colors.textColor}`, font: { size: 14, weight: 'bold' } },
          grid: { color: hexToRgba(colors.gridColor, 0.3) },
          angleLines: { color: hexToRgba(colors.angleLineColor, 0.15) },
        },
      },
    },
  };
}

module.exports = async (req, res) => {
  const query = req.query || {};
  const username = parseUsername(query.username);

  if (!username) {
    return sendError(res, 400, 'Informe um usuário válido do GitHub em ?username=seu-usuario.');
  }

  try {
    const stats = hideLanguages(
      await getLanguageStats(username, { includeForks: parseBool(query.forks) }),
      parseList(query.hide),
    );

    if (stats.languages.length === 0) {
      return sendError(res, 404, `Nenhum repositório público com código encontrado para "${username}".`);
    }

    // Radar precisa de pelo menos 3 eixos; completa com eixos vazios só se faltar.
    const top = stats.languages.slice(0, MAX_RADAR_POINTS);
    while (top.length < 3) top.push({ name: ' '.repeat(top.length + 1), percent: 0 });

    const chart = new QuickChart();
    chart.setWidth(500);
    chart.setHeight(500);
    chart.setBackgroundColor('transparent');
    chart.setVersion('4');
    chart.setConfig(buildChartConfig(username, top, parseColors(query)));

    const image = await chart.toBinary();

    res.statusCode = 200;
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
    return res.end(image);
  } catch (error) {
    if (error instanceof GitHubError) {
      return sendError(res, error.status, error.message);
    }
    console.error('[generate-chart] erro inesperado:', error);
    return sendError(res, 500, 'Erro interno ao gerar o gráfico. Tente novamente em instantes.');
  }
};

module.exports.buildChartConfig = buildChartConfig;
