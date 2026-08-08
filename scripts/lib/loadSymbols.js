const fs = require('fs')
const path = require('path')
const extractSvg = require('./extractSvg')
const assertViewBox = require('./assertViewBox')
const normalizeSymbol = require('./normalizeSymbol')

const VARIANTS = ['outlined', 'rounded', 'sharp']
const WEIGHTS = [200, 400]

module.exports = function () {
  const data = []

  WEIGHTS.forEach(weight => {
    const PACKAGE = `@material-symbols/svg-${weight}`
    const version = require(`${PACKAGE}/package.json`).version
    const pkgRoot = path.dirname(require.resolve(`${PACKAGE}/package.json`))

    VARIANTS.forEach(variant => {
      const dir = path.join(pkgRoot, variant)

      fs.readdirSync(dir).filter(f => f.endsWith('.svg')).forEach(file => {
        const fill = file.endsWith('-fill.svg')
        const base = file.replace(/-fill\.svg$/, '').replace(/\.svg$/, '').replace(/_/g, ' ')
        const name = `${base} ${variant} ${weight}${fill ? ' fill' : ''}`

        data.push({
          file: path.join(dir, file),
          base,
          source: 'Google Symbols',
          author: 'Google Symbols',
          package: `${PACKAGE}@${version}`,
          source_path: `${variant}/${file}`,
          variant,
          weight,
          fill: fill || undefined,
          name,
          version: 'Symbols ' + version
        })
      })
    })
  })

  return Promise.all(data.map(d => {
    const raw = fs.readFileSync(d.file, 'utf8')
    const normalized = normalizeSymbol(raw)
    assertViewBox(normalized, 'Symbols', d.name)
    return extractSvg(normalized)
  })).then(files => {
    files.forEach((f, i) => {
      delete data[i].file
      data[i].data = f
    })

    // Variant (outlined/rounded/sharp) and fill state sometimes render to the
    // exact same path at a given weight (e.g. weight-200 icons collapsing to a
    // single stroke regardless of variant or fill). Catch that here with a
    // plain string comparison, before render.js/compare.js's perceptual-hash
    // pipeline -- which only ever compares canonical representatives (see
    // lib/variants.js) and never sees most of these pairs at all. Group by
    // weight+base only (not variant/fill) so every combination at a given
    // weight is compared, and keep the shortest name per identical-data
    // cluster -- a longer name adds no vendor-naming value when it's the same
    // vendor duplicating itself across its own variant/fill axes.
    const byGroup = new Map()
    data.forEach(d => {
      const key = `${d.weight} ${d.base}`

      if (!byGroup.has(key)) {
        byGroup.set(key, [])
      }

      byGroup.get(key).push(d)
    })

    const toDrop = new Set()
    byGroup.forEach(group => {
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
