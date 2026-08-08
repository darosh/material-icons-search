const svgpath = require('svgpath')

const SOURCE_SIZE = 960
const TARGET_SIZE = 24

// @material-symbols viewBox is "0 -960 960 960" at 48x48 -- translate/scale into the
// standard 24x24 viewBox everything else in the pipeline (render.js, extractSvg.js) assumes.
module.exports = function normalizeSymbol (svg) {
  const m = /<path d="([^"]+)"/.exec(svg)

  if (!m) {
    throw new Error('Expected a single <path d="..."> in Symbols source SVG')
  }

  const d = svgpath(m[1]).translate(0, SOURCE_SIZE).scale(TARGET_SIZE / SOURCE_SIZE).round(3).toString()

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${TARGET_SIZE}" height="${TARGET_SIZE}" viewBox="0 0 ${TARGET_SIZE} ${TARGET_SIZE}"><path d="${d}"/></svg>`
}
