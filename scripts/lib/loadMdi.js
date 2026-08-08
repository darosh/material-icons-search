const path = require('path')
const readAndValidateSvgFile = require('./readAndValidateSvgFile')

const PACKAGE = '@mdi/svg'

module.exports = function () {
  const meta = require(`${PACKAGE}/meta.json`)
  const version = require(`${PACKAGE}/package.json`).version
  const pkgRoot = path.dirname(require.resolve(`${PACKAGE}/package.json`))

  const data = meta.map(m => {
    const name = m.name.replace(/-/g, ' ')

    return {
      file: path.join(pkgRoot, 'svg', `${m.name}.svg`),
      source: 'Community',
      author: m.author,
      package: `${PACKAGE}@${version}`,
      source_path: `svg/${m.name}.svg`,
      name,
      aliases: m.aliases && m.aliases.length ? m.aliases : undefined,
      tags: m.tags && m.tags.length ? m.tags : undefined,
      version: m.version || version
    }
  })

  return Promise.all(data.map(d => readAndValidateSvgFile(d.file, 'Community', d.name))).then(files => {
    files.forEach((f, i) => {
      delete data[i].file
      data[i].data = f
    })

    return data
  })
}
