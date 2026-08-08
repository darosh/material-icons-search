const compactJSON = require('json-stringify-pretty-compact')
const { writeFileSync } = require('fs')
const { getHashes } = require('similar-icons')
const items = require('../data/_loaded.json')

console.time('Rendering')

// Hashing every icon (not just canonical variants) is O(n) and cheap -- each icon
// renders independently. It's compare.js's all-pairs comparison that's O(n^2) and
// needs to be restricted to canonical representatives (see compare.js).
;(async () => {
  const hashes = await getHashes({ items, toSVG })

  hashes.forEach((f, i) => {
    items[i].hash = f.hash
    items[i].pixels = f.pixels
  })

  console.timeEnd('Rendering')

  writeFileSync('data/_rendered.json', compactJSON(items, { maxLength: 2048 }))
})()

function pathToSVG (pathOrSvg) {
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="24" height="24" viewBox="0 0 24 24">${
    pathOrSvg[0] === '<' ? `<g>${pathOrSvg}</g>` : `<path d="${pathOrSvg}"></path>`
  }</svg>`
}

function toSVG ({ data }) {
  return pathToSVG(data)
}
