const fs = require('fs')
const path = require('path')
const readAndValidateSvgFile = require('./readAndValidateSvgFile')

const PACKAGE = '@material-design-icons/svg'
const VARIANTS = ['filled', 'outlined', 'round', 'sharp', 'two-tone']

module.exports = function () {
  const version = require(`${PACKAGE}/package.json`).version
  const pkgRoot = path.dirname(require.resolve(`${PACKAGE}/package.json`))

  const data = []

  VARIANTS.forEach(variant => {
    const dir = path.join(pkgRoot, variant)

    fs.readdirSync(dir).filter(f => f.endsWith('.svg')).forEach(file => {
      const base = file.replace(/\.svg$/, '').replace(/_/g, ' ')
      const name = variant === 'filled' ? base : `${base} ${variant.replaceAll('-', ' ')}`

      data.push({
        file: path.join(dir, file),
        base,
        source: 'Google',
        author: 'Google',
        package: `${PACKAGE}@${version}`,
        source_path: `${variant}/${file}`,
        variant,
        name,
        version: 'Google ' + version
      })
    })
  })

  return Promise.all(data.map(d => readAndValidateSvgFile(d.file, 'Google', d.name))).then(files => {
    files.forEach((f, i) => {
      delete data[i].file
      data[i].data = f
    })

    // Different variants (outlined/round/sharp/two-tone) of the same icon
    // sometimes render to the exact same path -- often against 'filled' (the
    // canonical, unsuffixed name) but also between two non-filled variants.
    // Catch that here with a plain string comparison and keep only the
    // shortest name per identical-data cluster: a longer variant name adds no
    // vendor-naming value when it's the same vendor duplicating itself.
    const byBase = new Map()
    data.forEach(d => {
      if (!byBase.has(d.base)) {
        byBase.set(d.base, [])
      }

      byBase.get(d.base).push(d)
    })

    const toDrop = new Set()
    byBase.forEach(group => {
      const byData = new Map()
      group.forEach(d => {
        if (!byData.has(d.data)) {
          byData.set(d.data, [])
        }

        byData.get(d.data).push(d)
      })

      byData.forEach(dupes => {
        if (dupes.length < 2) {
          return
        }

        dupes.sort((a, b) => a.name.length - b.name.length)
        dupes.slice(1).forEach(d => toDrop.add(d))
      })
    })

    return data.filter(d => {
      delete d.base
      return !toDrop.has(d)
    })
  })
}
