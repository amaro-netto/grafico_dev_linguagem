/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Função serverless que gera o gráfico de radar em SVG (Vercel)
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
// Parâmetros opcionais (todos validados; valor inválido volta ao padrão):
//   theme=classic|light|dark|ctrl3   tema pronto (padrão: classic)
//   lineColor, fillColor, pointColor, textColor, gridColor, angleLineColor  (hex, sobrescrevem o tema)
//   bg=transparent|<hex>             fundo do cartão
//   count=3..8                       linguagens no radar (padrão: 5)
//   others=false                     esconde a linha "Outras: ..."
//   hide=HTML,CSS                    oculta linguagens e recalcula os percentuais
//   forks=true                       inclui repositórios que são fork
//   title=Texto                      título personalizado

const { parseChartQuery, loadChartData } = require('../lib/chart-data');
const { renderRadar } = require('../lib/radar-svg');
const { GitHubError } = require('../lib/github');
const { sendError } = require('../lib/error-svg');

module.exports = async (req, res) => {
  const opts = parseChartQuery(req.query);

  if (!opts.username) {
    return sendError(res, 400, 'Informe um usuário válido do GitHub em ?username=seu-usuario.');
  }

  try {
    const { top, others } = await loadChartData(opts);

    if (top.length === 0) {
      return sendError(res, 404, `Nenhum repositório público com código encontrado para "${opts.username}".`);
    }

    // O radar precisa de pelo menos 3 eixos: completa com eixos vazios só se faltar.
    while (top.length < 3) top.push({ name: ' '.repeat(top.length + 1), percent: 0 });

    const svg = renderRadar({
      username: opts.username,
      top,
      others: opts.showOthers ? others : [],
      colors: opts.colors,
      bg: opts.bg,
      title: opts.title,
    });

    res.statusCode = 200;
    res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
    return res.end(svg);
  } catch (error) {
    if (error instanceof GitHubError) {
      return sendError(res, error.status, error.message);
    }
    console.error('[generate-chart] erro inesperado:', error);
    return sendError(res, 500, 'Erro interno ao gerar o gráfico. Tente novamente em instantes.');
  }
};
