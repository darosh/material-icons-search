module.exports = function assertViewBox (svg, source, name) {
  const m = /viewBox="([^"]+)"/.exec(svg)

  if (!m || m[1] !== '0 0 24 24') {
    throw new Error(`Unexpected viewBox "${m ? m[1] : undefined}" for ${source} icon "${name}" (expected "0 0 24 24")`)
  }
}
