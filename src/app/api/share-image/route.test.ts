import sharp from 'sharp'
import { expect, test } from 'vitest'
import { GET } from './route'

// Check the rendered pixels, since valid JSX and metadata can still produce overlapping titles.
for (const view of ['business', 'engineering']) {
  for (const lang of ['pl', 'en']) {
    test(`${view} (${lang}) has separate headline lines clear of the portrait`, async () => {
      const response = await GET(new Request(`https://bernecki.dev/api/share-image?view=${view}&lang=${lang}`))
      expect(response.headers.get('content-type')).toBe('image/jpeg')
      const image = sharp(await response.arrayBuffer())
      expect(await image.metadata()).toMatchObject({ format: 'jpeg', width: 1200, height: 630 })

      const title = await image.extract({ left: 0, top: 145, width: 700, height: 305 })
        .greyscale().raw().toBuffer()
      let lines = 0
      let gap = 0
      let right = 0
      for (let y = 0; y < 305; y++) {
        const row = title.subarray(y * 700, (y + 1) * 700)
        const edge = row.findLastIndex(value => value > 120)
        if (edge < 0) {
          gap++
          continue
        }
        if (gap >= 5) lines++
        gap = 0
        right = Math.max(right, edge)
      }
      expect(lines).toBe(view === 'engineering' ? 3 : 2)
      expect(right).toBeLessThan(660)
    })
  }
}

for (const lang of ['pl', 'en']) {
  test(`world (${lang}) renders the public cover and font as a 1200×630 PNG`, async () => {
    const response = await GET(new Request(`https://bernecki.dev/api/share-image?view=world&lang=${lang}`))
    expect(response.headers.get('content-type')).toBe('image/png')
    const image = sharp(await response.arrayBuffer())
    expect(await image.metadata()).toMatchObject({ format: 'png', width: 1200, height: 630 })
  })
}
