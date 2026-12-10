/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Endpoint JSON com as linguagens do usuário (usado pela página)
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

// Rota: /api/languages?username=<login>[&forks=true][&hide=HTML,CSS][&count=5]
// Resposta: { username, repoCount, totalBytes, top: [...], others: [...], languages: [...] }

const { parseChartQuery, loadChartData } = require('../lib/chart-data');
const { GitHubError } = require('../lib/github');

function sendJson(res, status, body, cache) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', cache);
  res.end(JSON.stringify(body));
}

const round = (n) => Math.round(n * 100) / 100;

module.exports = async (req, res) => {
  const opts = parseChartQuery(req.query);

  if (!opts.username) {
    return sendJson(res, 400, { error: 'Informe um usuário válido do GitHub em ?username=seu-usuario.' }, 'no-store');
  }

  try {
    const { stats, top, others } = await loadChartData(opts);
    return sendJson(res, 200, {
      username: opts.username,
      repoCount: stats.repoCount,
      totalBytes: stats.totalBytes,
      top: top.map((l) => ({ name: l.name, percent: round(l.percent) })),
      others,
      languages: stats.languages.map((l) => ({ name: l.name, bytes: l.bytes, percent: round(l.percent) })),
    }, 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
  } catch (error) {
    if (error instanceof GitHubError) {
      return sendJson(res, error.status, { error: error.message }, 'public, max-age=0, s-maxage=300');
    }
    console.error('[languages] erro inesperado:', error);
    return sendJson(res, 500, { error: 'Erro interno. Tente novamente em instantes.' }, 'no-store');
  }
};
