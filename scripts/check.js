const meta = require('../data/meta.json')

console.log(`Total icons: ${meta.length}`)

const bySource = {}
meta.forEach(m => { bySource[m.source] = (bySource[m.source] || 0) + 1 })
console.log('By source:', bySource)

const linked = meta.filter(m => m.link >= 0).length
console.log(`Aliases (link set): ${linked}`)
console.log(`With own data: ${meta.length - linked}`)

// Anything sharing identical path data while NOT linked means a duplicate slipped
// through detection (compare.js hashing, bundle.js linking, or the load-time
// fill/non-fill check) undetected.
const byData = new Map()
meta.forEach(m => {
  if (m.link >= 0) {
    return
  }

  const key = JSON.stringify(m.data)

  if (!byData.has(key)) {
    byData.set(key, [])
  }

  byData.get(key).push(m.name)
})

const missed = [...byData.values()].filter(names => names.length > 1)

console.log(`Undetected exact-data duplicates: ${missed.length} group(s)`)
missed.slice(0, 500).forEach(names => console.log('  ', names.join(' / ')))

if (missed.length) {
  process.exitCode = 1
}
