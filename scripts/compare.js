const { writeFileSync } = require('fs')
const { compareHashes } = require('./lib/compareHashes')
const items = require('../data/_rendered.json')

;(async () => {
  console.time('Comparing')

  // Compare every rendered icon against every other -- "similar" is purely a
  // function of rendered shape, independent of whether an icon is a canonical
  // representative or a style variant (see scripts/lib/variants.js, which is
  // only about known-related siblings, not perceptual similarity).
  // compareHashes bounds the scan with a sorted sliding window (see its header
  // comment), so this isn't a naive O(n^2) pass.
  const mapped = await compareHashes({ hashes: items })

  // Tie-break by index too (not just delta) so exact-duplicate groups resolve
  // deterministically in bundle.js's link-chain walk, matching the original
  // all-pairs iteration order.
  mapped.sort((a, b) => a[2] - b[2] || a[0] - b[0] || a[1] - b[1])

  console.timeEnd('Comparing')
  console.log(`Compared ${items.length} icons, found ${mapped.length} similar pairs`)

  writeFileSync('data/_similar.json', JSON.stringify(mapped))
})()
