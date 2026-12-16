import { CodeXml, Globe2, Mail, UserRound, Zap } from 'lucide-react'
import { engineeringPath, worldPath, type EngineeringMode } from './bridge'
import { experiencePath } from '../routes'
import './bridge.css'
import { PerspectiveMenu } from '../perspective/PerspectiveMenu'

type Props = {
  mode: EngineeringMode
  en: boolean
  project?: string
  onLanguage?: (en: boolean) => void
}

export function EngineeringModes({ mode, en, project }: Props) {
  const items = [
    ['profile', UserRound, en ? 'Profile' : 'Profil'],
    ['express', Zap, en ? 'Recruiter Express' : 'W skrócie'],
    ['technical', CodeXml, en ? 'Projects & code' : 'Projekty i kod'],
  ] as const
  return <nav className="kb-modes" aria-label={en ? 'Engineering views' : 'Widoki Engineering'}>
    {items.map(([id, Icon, text]) =>
      <a key={id} href={engineeringPath(en, id, id === mode ? undefined : project)}
        aria-current={mode === id ? 'page' : undefined}
        title={id === 'technical' ? 'Technical Overview' : id === 'express' ? 'Recruiter Express' : undefined}>
        <Icon size={16} aria-hidden />{text}
      </a>
    )}
  </nav>
}

export function EngineeringHeader({ mode, en, project, onLanguage }: Props) {
  const language = mode === 'express' ? 'rx-locale' : 'tm-lang'
  const toggle = en ? 'PL' : 'EN'
  const label = en ? 'Zmień język na polski' : 'Switch to English'
  return <header className="kb-head">
    <div className="kb-main">
      <a className="kb-sign" href={engineeringPath(en)} aria-label="Kacper Bernecki"><span>KB</span><b>Kacper Bernecki</b></a>
      <nav className="kb-perspectives" aria-label={en ? 'Perspective' : 'Perspektywa'}>
        <a href={en ? '/en/' : '/'}>Business</a>
        <a href={engineeringPath(en)} aria-current="true">Engineering</a>
        <a href={project ? worldPath(project) : experiencePath}><Globe2 size={16} aria-hidden/>World</a>
      </nav>
      <div className="kb-tools">
        {onLanguage
          ? <button className={language} aria-label={label} onClick={() => onLanguage(!en)}>{toggle}</button>
          : <a className={language} aria-label={label} href={engineeringPath(!en, mode) + location.search}>{toggle}</a>}
        <a className="kb-mail" href={en ? '/en/contact' : '/kontakt'}><Mail size={16} aria-hidden/>{en ? 'Contact' : 'Kontakt'}</a>
        <PerspectiveMenu en={en} current="engineering" world={project ? worldPath(project) : experiencePath} />
      </div>
    </div>
    <EngineeringModes mode={mode} en={en} project={project}/>
  </header>
}
