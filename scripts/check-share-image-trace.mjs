// A directory-valued read can put the entire site, including every movie,
// in a single social image function. Check both routes after Next builds.
import { readFile } from 'node:fs/promises'
import nft from 'next/dist/compiled/@vercel/nft/index.js'
import ts from 'typescript'
import { dirname, relative, resolve, sep } from 'node:path'

// Next can reuse an already rendered PNG without tracing its inputs on
// warm builds. In that case run Next's file tracer against the renderer
// itself. A dynamic read would still include the whole public directory.
async function portfolioInputs() {
  const renderer = resolve('src/lib/portfolio-hero-image.tsx')
  const { outputText } = ts.transpileModule(await readFile(renderer, 'utf8'), {
    compilerOptions: { jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext },
  })
  const { fileList } = await nft.nodeFileTrace([renderer], {
    ignore: ['node_modules/**'],
    readFile: path => path === renderer ? outputText : readFile(path, 'utf8').catch(() => null),
  })
  return [...fileList].map(file => file.split(sep).join('/'))
    .filter(file => file.startsWith('public/')).map(file => file.slice('public/'.length))
}

async function verifyPublicAssets(route, required) {
  const manifest = resolve('.next/server/app', route, 'route.js.nft.json')
  const { files } = JSON.parse(await readFile(manifest, 'utf8'))
  let assets = files.map(file => relative(resolve('public'), resolve(dirname(manifest), file)))
    .filter(file => !file.startsWith('..' + sep))
    .map(file => file.split(sep).join('/'))
  if (route === 'opengraph-image' && !assets.length) {
    const png = await readFile('.next/server/app/opengraph-image.body')
    if (png.toString('ascii', 1, 4) !== 'PNG' || png.readUInt32BE(16) !== 1200 || png.readUInt32BE(20) !== 630) {
      throw new Error('Missing 1200×630 portfolio preview.')
    }
    assets = await portfolioInputs()
  }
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
