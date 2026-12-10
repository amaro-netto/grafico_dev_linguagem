/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Conversão de SVG para PNG com as fontes do projeto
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

const path = require('path');
const fs = require('fs');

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

/** Converte um SVG em PNG na largura pedida. */
function toPng(svg, width) {
  // Carregado só quando precisa: as rotas em SVG não dependem dessa biblioteca.
  const { Resvg } = require('@resvg/resvg-js');
  return new Resvg(svg, {
    fitTo: { mode: 'width', value: width },
    font: { fontFiles: fonts(), loadSystemFonts: false, defaultFontFamily: 'Inter' },
  }).render().asPng();
}

module.exports = { toPng };
