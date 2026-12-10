/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Rota da figurinha do dev: SVG ou PNG em 3 formatos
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

// Rota: /api/card?username=<login>
// Parâmetros opcionais:
//   layout=card|og|post   card 600x840 (padrão), banner 1200x630 ou post 1080x1350
//   format=svg|png        SVG para o README (padrão) ou PNG para LinkedIn e download
//   download=1            força o download do arquivo
//   hide=HTML,CSS         oculta linguagens   ·   forks=true  inclui forks

const path = require('path');
const fs = require('fs');
const { parseUsername, parseBool, parseList } = require('../lib/validate');
const { loadCardData } = require('../lib/card-data');
const { renderCard, renderOg, renderPost } = require('../lib/card-svg');
const { GitHubError } = require('../lib/github');
const { sendError } = require('../lib/error-svg');

const LAYOUTS = {
  card: { render: renderCard, width: 600 },
  og: { render: renderOg, width: 1200 },
  post: { render: renderPost, width: 1080 },
};

const FONT_DIR = path.join(__dirname, '..', 'fonts');
let fontFiles = null;

function fonts() {
  if (!fontFiles) {
    fontFiles = fs.existsSync(FONT_DIR)
      ? fs.readdirSync(FONT_DIR).filter((f) => f.endsWith('.ttf')).map((f) => path.join(FONT_DIR, f))
      : [];
  }
  return fontFiles;
}

function toPng(svg, width) {
  // Carregado só quando precisa: o SVG não depende dessa biblioteca.
  const { Resvg } = require('@resvg/resvg-js');
  return new Resvg(svg, {
    fitTo: { mode: 'width', value: width },
    font: { fontFiles: fonts(), loadSystemFonts: false, defaultFontFamily: 'Inter' },
  }).render().asPng();
}

module.exports = async (req, res) => {
  const query = req.query || {};
  const username = parseUsername(query.username);
  const layoutName = LAYOUTS[String(query.layout || '').toLowerCase()] ? String(query.layout).toLowerCase() : 'card';
  const layout = LAYOUTS[layoutName];
  const png = String(query.format || '').toLowerCase() === 'png';

  if (!username) {
    return sendError(res, 400, 'Informe um usuário válido do GitHub em ?username=seu-usuario.');
  }

  try {
    const data = await loadCardData(username, {
      includeForks: parseBool(query.forks),
      hide: parseList(query.hide),
    });

    if (data.languages.length === 0) {
      return sendError(res, 404, `Nenhum repositório público com código encontrado para "${username}".`);
    }

    const svg = layout.render(data);
    const body = png ? toPng(svg, layout.width) : svg;

    res.statusCode = 200;
    res.setHeader('Content-Type', png ? 'image/png' : 'image/svg+xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=21600, stale-while-revalidate=86400');
    if (parseBool(query.download)) {
      res.setHeader('Content-Disposition', `attachment; filename="figurinha-${username}-${layoutName}.${png ? 'png' : 'svg'}"`);
    }
    return res.end(body);
  } catch (error) {
    if (error instanceof GitHubError) {
      return sendError(res, error.status, error.message);
    }
    console.error('[card] erro inesperado:', error);
    return sendError(res, 500, 'Erro interno ao gerar a figurinha. Tente novamente em instantes.');
  }
};
