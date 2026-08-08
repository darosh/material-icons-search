const fs = require('fs')
const stringify = require('json-stringify-pretty-compact')

Promise.all([
  require('./lib/loadGoogleIcons')(),
  require('./lib/loadSymbols')(),
  require('./lib/loadMdi')(),
  require('./lib/loadMdiLight')()
]).then(sets => {
  const loaded = sets.reduce((r, s) => r.concat(s), [])
  fs.writeFileSync('./data/_loaded.json', stringify(loaded, { maxLength: 2048 }))
  console.log(`Loaded ${loaded.length} icons`)
}).catch(err => {
  console.error(err)
  process.exit(1)
})
