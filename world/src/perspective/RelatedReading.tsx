import { readingFor } from './reading'
import './RelatedReading.css'

export function RelatedReading({ path }: { path: string }) {
  const links = readingFor(path)
  if (!links) return null
  return (
    <nav className="related-reading" aria-label={path.startsWith('/en/') ? 'Related resources' : 'Powiązane materiały'}>
      {links.map(({ href, kind, title }) => (
        <a key={href} href={href}>
          <small>{kind}</small>
          <span>{title}</span>
        </a>
      ))}
    </nav>
  )
}
