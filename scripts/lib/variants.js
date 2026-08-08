// A "canonical" icon is the single representative per base icon per source that gets
// perceptual-hash compared against every other icon in the O(n^2) compare.js step.
// Sibling style variants (e.g. "alarm-rounded", "alarm-outlined-fill") are known-related
// by filename, not perceptual similarity, and get linked to their canonical base directly
// in bundle.js instead of being hashed against everything.
function isCanonical (item) {
  if (item.source === 'Google') return item.variant === 'filled'
  if (item.source === 'Google Symbols') return item.variant === 'outlined' && item.weight === 400 && !item.fill
  return true
}

function canonicalName (item) {
  if (item.source === 'Google') {
    return item.variant === 'filled' ? item.name : item.name.slice(0, -(` ${item.variant}`.length))
  }

  if (item.source === 'Google Symbols') {
    let base = item.name

    if (item.fill) {
      base = base.slice(0, -' fill'.length)
    }

    base = base.slice(0, -(` ${item.weight}`.length))
    base = base.slice(0, -(` ${item.variant}`.length))

    return `${base} outlined 400`
  }

  return item.name
}

exports.isCanonical = isCanonical
exports.canonicalName = canonicalName
