import postcss from 'postcss'
import tailwind from '@tailwindcss/postcss'
import { readFile,writeFile } from 'node:fs/promises'
import {resolve} from 'node:path'
const from=resolve('business/src/app/globals.css')
const styles=await postcss([tailwind({optimize:false})]).process(await readFile(from,'utf8'),{from})
const root=postcss.parse(styles.css+'\n'+await readFile('business/src/app/design-system.css','utf8'))
root.walkRules(rule=>{
  if(rule.parent.type==='rule' || rule.parent.name?.endsWith('keyframes') || rule.selector.startsWith('&'))return
  rule.selectors=rule.selectors.map(s=> /^(html|body|:root|:host)\b/.test(s)?
      s.replace(/^(html|body|:root|:host)/,'$1:where([data-scene=portfolio])').replace('body:where([data-scene=portfolio])',':where([data-scene=portfolio]) body') :
      ':where([data-scene="portfolio"] .restored) '+s)
})
await writeFile('business/styles.css',root.toString())
