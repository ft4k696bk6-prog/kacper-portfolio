import { faFacebookF, faGithub, faInstagram, faLinkedinIn } from '@fortawesome/free-brands-svg-icons'
import { CalendarDays } from 'lucide-react'

const profiles = [
  { label: 'GitHub', logo: faGithub, href: 'https://github.com/ft4k696bk6-prog' },
  { label: 'LinkedIn', logo: faLinkedinIn, href: 'https://www.linkedin.com/in/kacper-bernecki/' },
  { label: 'Facebook', logo: faFacebookF, href: 'https://www.facebook.com/Bernecki.dev' },
  { label: 'Instagram', logo: faInstagram, href: 'https://www.instagram.com/bernecki.dev/' },
]

export const profileURLs = profiles.map(({href}) => href)

export function SocialLinks({ en, githubOnly, inline }: { en: boolean; githubOnly?: string; inline?: boolean }) {
  const links = githubOnly ? [{ ...profiles[0], href: githubOnly, label: en ? 'Source on GitHub' : 'Kod na GitHubie' }] : profiles
  const icons = links.map(({ label, logo, href }) => {
      const [width, height, , , d] = logo.icon
      return <a className="profile-icon" key={href} href={href} title={label} aria-label={label} target="_blank" rel="noopener noreferrer">
        <svg aria-hidden="true" focusable="false" width={Math.round(21 * width / height)} height="21" viewBox={`0 0 ${width} ${height}`} fill="currentColor">
          <path d={Array.isArray(d) ? d.join(' ') : d}/>
        </svg>
      </a>
    })
  if (inline) return <>{icons}</>
  return <span className="brand-links" role="group" aria-label={githubOnly ? 'GitHub' : en ? 'Social profiles' : 'Profile społecznościowe'}>
    {icons}
  </span>
}

export function BookingCTA({ en, href }: { en: boolean; href?: string }) {
  return <a className="book-call" href={href || (en ? '/en/contact#booking' : '/kontakt#kalendarz')} aria-haspopup="dialog">
    <CalendarDays size={20} aria-hidden />
    {en ? 'Book a call' : 'Umów rozmowę'}
    <span>30 min</span>
  </a>
}
