const fs = require('fs')
const extractSvg = require('./extractSvg')
const assertViewBox = require('./assertViewBox')

module.exports = function (filename, source, name) {
  return new Promise((resolve, reject) => {
    fs.readFile(filename, 'utf8', (err, svg) => {
      if (err) {
        reject(err)
        return
      }

      assertViewBox(svg, source, name)
      extractSvg(svg).then(resolve)
    })
  })
}
