/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Montagem das páginas renderizadas no servidor (template, endereço base)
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

const TEMPLATE = require('./page-template');
const { escapeXml: esc } = require('./error-svg');

const BASE = process.env.SITE_URL || 'https://grafdev.amaronetto.com.br';
const INDEXAR = '<meta name="robots" content="index, follow, max-image-preview:large">';
const NAO_INDEXAR = '<meta name="robots" content="noindex, follow">';

/**
 * Preenche o template comum (cabeçalho, rodapé, cookies e autoria).
 * @param {{ title: string, desc: string, canon: string, og?: string, indexar?: boolean, body: string, scripts?: string[] }} p
 */
function pagina({ title, desc, canon, og = `${BASE}/og-image.png`, indexar = true, body, scripts = [] }) {
  const extras = scripts.map((s) => `\n  <script src="${esc(s)}" defer></script>`).join('');
  return TEMPLATE
    .split('%%TITLE%%').join(esc(title))
    .split('%%DESC%%').join(esc(desc))
    .split('%%CANON%%').join(esc(canon))
    .split('%%OGIMG%%').join(esc(og))
    .split('%%ROBOTS%%').join(indexar ? INDEXAR : NAO_INDEXAR)
    .split('%%BODY%%').join(body)
    .replace('<!--%%SCRIPTS%%-->', extras);
}

/** Envia o HTML com status e cache. */
function enviarHtml(res, status, html, cache = 'public, max-age=0, s-maxage=300') {
  res.statusCode = status;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', cache);
  res.end(html);
}

module.exports = { BASE, pagina, enviarHtml };
