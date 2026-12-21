import { useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Expand, Images } from 'lucide-react'
import { topics, type Topic, type Reference } from '@/lib/bai/references'
import { Dialog } from './Dialog'
import collection from '@/lib/bai/photos.json'
import './references.css'

// Only first-party files and pre-reviewed attribution links. There is no
// image/URL parsing of assistant replies, nor a third-party image request.
export default function References({ topic, en, articlePhoto }: { topic: Topic; en: boolean; articlePhoto?: number }) {
  const [index, select] = useState(-1)
  const [start, touch] = useState<number>()
  const album: Reference[] = collection[topic]
  const featured = typeof articlePhoto === 'number' && Number.isInteger(articlePhoto)
    && album[articlePhoto]?.url.startsWith('https://commons.wikimedia.org/') ? album[articlePhoto] : undefined
  const items = featured ? [featured, ...album.filter(photo => photo !== featured)] : album
  const source = en ? 'Photo from the article' : 'Zdjęcie z artykułu'
  const title = topics[topic][en ? 2 : 1]
  const item = items[index]
  const partner = topic === 'loyalty'
  const move = (offset: number) => select((index + offset + items.length) % items.length)
  return <div className="ba-references" data-passes={partner}>
    <div className="ba-photo-strip">
      {items.slice(0, 3).map((photo, i) => <button key={photo.image} type="button" onClick={() => select(i)}
        aria-label={(en ? 'Enlarge image' : 'Powiększ zdjęcie') + ' · ' + title + ' · ' + (i + 1)
          + (photo === featured ? ' · ' + source : '') + (i === 2 && items.length > 3 ? ' +' + (items.length - 3) : '')}>
        <img src={photo.image} loading="lazy" decoding="async" alt=""/>
        {photo === featured && <span className="ba-from-article" title={source}><BookOpen aria-hidden="true"/></span>}
        {i === 2 && items.length > 3 && <span className="ba-photo-more">+{items.length - 3}</span>}
        <Expand aria-hidden="true"/>
      </button>)}
    </div>
    <div className="ba-reference-caption">
      <span>{partner ? 'Cardevo' : title}</span>
      <button onClick={() => select(0)}><Images/>{en ? 'Photos and credits' : 'Zdjęcia i autorzy'}</button>
    </div>
    {item && <Dialog en={en} title={partner ? 'Cardevo' : title} close={() => select(-1)} type="ba-viewer">
      <div className="ba-lightbox" onKeyDown={e => {
        if (e.key === 'ArrowLeft') move(-1)
        if (e.key === 'ArrowRight') move(1)
      }}>
        <div className="ba-photograph" onPointerDown={e => {
          touch(e.clientX)
          e.currentTarget.setPointerCapture(e.pointerId)
        }} onPointerUp={e => {
          if (start !== undefined && Math.abs(start - e.clientX) > 40) move(start < e.clientX ? 1 : -1)
          touch(undefined)
        }}>
          <img src={item.image} alt={title + ' · ' + item.creator} draggable="false"/>
        </div>
        <div className="ba-credits">
          <div aria-live="polite">
            <a href={partner && en ? '/en/case-studies/cardevo' : item.url} target="_blank" rel="noopener noreferrer">
              {partner ? 'Cardevo' : item.creator} <ArrowUpRight/>
            </a>
            {partner ? <span>Apple Wallet · Google Wallet</span>
              : <a className="ba-credit-terms" href={item.terms} target="_blank" rel="noopener noreferrer">
                {item.licence === 'Pexels' ? en ? 'Pexels licence' : 'Licencja Pexels' : 'Wikimedia Commons · ' + item.licence}
              </a>}
          </div>
          <div className="ba-photo-controls">
            <button type="button" className="ba-icon" onClick={() => move(-1)} aria-label={en ? 'Previous photo' : 'Poprzednie zdjęcie'}><ArrowLeft/></button>
            <span>{index + 1} / {items.length}</span>
            <button type="button" className="ba-icon" onClick={() => move(1)} aria-label={en ? 'Next photo' : 'Następne zdjęcie'}><ArrowRight/></button>
          </div>
        </div>
        {!partner && <a className="ba-image-title" href={item.url} target="_blank" rel="noopener noreferrer">
          {item === featured && source + ' · '}{item.title}
        </a>}
      </div>
    </Dialog>}
  </div>
}
