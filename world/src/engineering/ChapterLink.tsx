import { FileCode2 } from 'lucide-react'
import { casePath, engineeringPath } from './bridge'
import './ChapterLink.css'

export function ChapterLink({ en, id }: { en: boolean; id: string }) {
  const source = history.state?.bw?.source as string | undefined
  const filter = new URLSearchParams(source?.split('?')[1])
  const related = source?.startsWith(engineeringPath(en)) &&
    (source === casePath(en, id) || filter.get('project') === id || filter.get('case') === id)
  const href = related ? source : casePath(en, id) ?? engineeringPath(en, 'technical', id)
  const label = related
    ? (en ? 'Back to Engineering' : 'Wróć do Engineering')
    : (en ? 'Engineering · Project details' : 'Engineering · Szczegóły projektu')
  return <a className="kb-chapter-link" aria-label={label} title={label} href={href}>
    <FileCode2 size={18} aria-hidden/><span>Engineering</span>
  </a>
}
