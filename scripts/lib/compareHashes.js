// Perceptual-hash matching between canonical icons.
//
// The upstream `similar-icons` package (node_modules/similar-icons/index.js)
// builds a full candidate-pair array before comparing -- an O(n^2) all-pairs
// scan. At ~88k icons that blows both the heap (~4GB default) and V8's hard
// array-length limit (2^32-1 elements).
//
// A pair is only ever kept when their `pixels` density differs by no more than
// `limit = min(pixelLimit, min(pixels_x, pixels_y))`. Sorting by `pixels` first
// makes that gap monotonic across the sorted order, so for a fixed x we can walk
// forward and stop the moment the gap exceeds the limit -- everything after is
// out of range too. That turns the scan into a bounded sliding window instead of
// a full O(n^2) pass, and only real matches are ever collected.

const DEFAULT_ICON_SIZE = 24
const DEFAULT_PIXEL_LIMIT = (DEFAULT_ICON_SIZE ** 2) / 8

exports.compareHashes = compareHashes

function compareHashes({ hashes, pixelLimit = DEFAULT_PIXEL_LIMIT }) {
  // Precompute each hex hash into 32-bit words once, up front, instead of
  // re-slicing/re-parsing the hex string on every one of the ~10^8-10^9
  // candidate pairs -- string allocation was the hot-loop cost here.
  const words = hashes.map(h => toWords(h.hash))
  const wordsPerHash = words[0].length

  const order = hashes.map((_, i) => i).sort((a, b) => hashes[a].pixels - hashes[b].pixels)
  const similar = []

  for (let i = 0; i < order.length; i++) {
    const x = order[i]
    const px = hashes[x].pixels
    const limit = Math.min(pixelLimit, px)
    const wx = words[x]

    for (let j = i + 1; j < order.length; j++) {
      const y = order[j]
      const diff = hashes[y].pixels - px

      if (diff > limit) {
        break
      }

      // Exact hash matches are always kept, even when limit is 0 (both icons
      // fully blank) -- delta < limit would otherwise be false and silently
      // drop them, unlike the upstream package's unconditional push here.
      if (hashes[x].hash === hashes[y].hash) {
        similar.push(pair(x, y, 0))
        continue
      }

      const delta = getDelta(wx, words[y], wordsPerHash, limit)

      if (delta < limit) {
        similar.push(pair(x, y, delta))
      }
    }
  }

  return similar
}

function pair(x, y, d) {
  return x < y ? [x, y, d] : [y, x, d]
}

function toWords(hash) {
  const words = new Uint32Array(hash.length / 8)

  for (let i = 0; i < words.length; i++) {
    words[i] = Number.parseInt(hash.slice(i * 8, i * 8 + 8), 16)
  }

  return words
}

function getDelta(wa, wb, wordsPerHash, limit) {
  let d = 0

  for (let i = 0; i < wordsPerHash; i++) {
    d += countBits(wa[i] ^ wb[i])

    if (d >= limit) {
      return d
    }
  }

  return d
}

function countBits(x) {
  let v = x - ((x >> 1) & 0x55555555)
  v = (v & 0x33333333) + ((v >> 2) & 0x33333333)
  return ((v + (v >> 4) & 0xF0F0F0F) * 0x1010101) >> 24
}
