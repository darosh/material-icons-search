const path = require('path')
const readAndValidateSvgFile = require('./readAndValidateSvgFile')

const PACKAGE = '@mdi/light-svg'

module.exports = function () {
  const meta = require(`${PACKAGE}/meta.json`)
  const version = require(`${PACKAGE}/package.json`).version
  const pkgRoot = path.dirname(require.resolve(`${PACKAGE}/package.json`))

  const data = meta.map(m => {
    const name = m.name.replace(/-/g, ' ') + ' light'

    return {
      file: path.join(pkgRoot, 'svg', `${m.name}.svg`),
      source: 'Light',
      author: m.author || 'Templarian',
      package: `${PACKAGE}@${version}`,
      source_path: `svg/${m.name}.svg`,
      name,
      aliases: m.aliases && m.aliases.length ? m.aliases : undefined,
      tags: ['light'],
      version: m.version || version
    }
  })

  return Promise.all(data.map(d => readAndValidateSvgFile(d.file, 'Light', d.name))).then(files => {
    files.forEach((f, i) => {
      delete data[i].file
      data[i].data = f
    })

    return data
  })
}
