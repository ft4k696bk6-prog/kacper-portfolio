// A directory-valued read can put the entire site, including every movie,
// in a single social image function. Check both routes after Next builds.
import { readFile } from 'node:fs/promises'
import { dirname, relative, resolve, sep } from 'node:path'

async function verifyPublicAssets(route, required) {
  const manifest = resolve('.next/server/app', route, 'route.js.nft.json')
  const { files } = JSON.parse(await readFile(manifest, 'utf8'))
  const assets = files.map(file => relative(resolve('public'), resolve(dirname(manifest), file)))
    .filter(file => !file.startsWith('..' + sep))
    .map(file => file.split(sep).join('/'))
  const missing = required.filter(file => !assets.includes(file))
  const unexpected = assets.filter(file => !required.includes(file))

  if (missing.length || unexpected.length) {
    throw new Error(`Check the public assets traced by /${route}. Missing ${missing.length} [${missing.join(', ')}]. Unexpected ${unexpected.length} [${unexpected.slice(0, 5).join(', ')}].`)
  }
  console.log(`Verified ${required.length} public assets for /${route}.`)
}

const common = ['fonts/OpenSans-Regular.ttf', 'images/profile-3-cutout.png']
await verifyPublicAssets('api/share-image', [...common, 'images/projects/final-core.jpg'])
await verifyPublicAssets('opengraph-image', [
  ...common,
  'images/projects/starcars-live-current.jpg',
  'images/projects/isto-live-nov08.jpg',
  'images/projects/bcrm-admin-dashboard.jpg',
])
