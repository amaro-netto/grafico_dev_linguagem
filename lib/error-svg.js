/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Imagem SVG de erro (aparece legível no README)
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

function escapeXml(text) {
  return String(text).replace(/[<>&"']/g, (c) => ({
    '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;',
  }[c]));
}

/** Cartão 500x120 com a mensagem de erro, para não virar "imagem quebrada". */
function errorSvg(message) {
  const safe = escapeXml(message).slice(0, 140);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="500" height="120" viewBox="0 0 500 120" role="img" aria-label="Erro: ${safe}">
  <rect x="0.5" y="0.5" width="499" height="119" rx="12" fill="#101820" stroke="#00D6C9"/>
  <text x="24" y="48" font-family="Inter, Segoe UI, Arial, sans-serif" font-size="16" font-weight="700" fill="#00D6C9">Não foi possível gerar o gráfico</text>
  <foreignObject x="24" y="60" width="452" height="50">
    <div xmlns="http://www.w3.org/1999/xhtml" style="font:13px Inter,Segoe UI,Arial,sans-serif;color:#F5F7FA">${safe}</div>
  </foreignObject>
</svg>`;
}

/** Envia o erro como SVG, com status HTTP correto e cache curto. */
function sendError(res, status, message) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300');
  res.end(errorSvg(message));
}

module.exports = { errorSvg, sendError, escapeXml };
