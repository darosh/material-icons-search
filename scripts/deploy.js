const fs = require('fs')
const path = require('path')
const os = require('os')
const ghpages = require('gh-pages')

const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'gh-pages-'))

fs.mkdirSync(path.join(stage, 'data'))
// gh-pages branch previously committed a .gitignore excluding data/*.json;
// ship an empty one so `git add -A` in the cached checkout stops skipping it.
fs.writeFileSync(path.join(stage, '.gitignore'), '')
fs.copyFileSync('index.html', path.join(stage, 'index.html'))
fs.copyFileSync('data/meta.json', path.join(stage, 'data/meta.json'))
fs.copyFileSync('data/similar.json', path.join(stage, 'data/similar.json'))

ghpages.publish(stage, { dotfiles: true }, err => {
  fs.rmSync(stage, { recursive: true, force: true })

  if (err) {
    console.error(err)
    process.exitCode = 1
    return
  }

  console.log('Published to gh-pages')
})
