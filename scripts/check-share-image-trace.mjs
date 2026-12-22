// A directory-valued path can cause Next to bundle the entire public site
// into the dynamic social image function, including all of the videos.
import { readFile } from 'node:fs/promises'
import { dirname, relative, resolve, sep } from 'node:path'

const manifest = resolve('.next/server/app/api/share-image/route.js.nft.json')
const { files } = JSON.parse(await readFile(manifest, 'utf8'))
const assets = files.map(file => relative(resolve('public'), resolve(dirname(manifest), file)))
  .filter(file => !file.startsWith('..' + sep))
  .map(file => file.split(sep).join('/'))
const required = ['fonts/OpenSans-Regular.ttf', 'images/projects/final-core.jpg', 'images/profile-3-cutout.png']
const missing = required.filter(file => !assets.includes(file))
const unexpected = assets.filter(file => !required.includes(file))

if (missing.length || unexpected.length) {
  throw new Error(`Check the public assets traced by /api/share-image. Missing ${missing.length} [${missing.join(', ')}]. Unexpected ${unexpected.length} [${unexpected.slice(0, 5).join(', ')}].`)
}
console.log('Verified the three public assets for /api/share-image.')
