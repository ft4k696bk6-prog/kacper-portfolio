"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cvDownload } from "@/lib/cv-download";

export function SiteFooter() {
  const path = usePathname() ?? "/"
  const en = /^\/en(\/|$)/.test(path)
  const engineering = /^\/(en\/)?engineering(\/|$)/.test(path)
  const links = engineering ? [
    [en ? '/en/engineering/#technical-projects' : '/engineering/#technical-projects', en ? 'Projects' : 'Projekty'],
  ] : [
    [en ? '/en/blog' : '/blog', 'Blog'],
    [en ? '/en/guides' : '/poradniki', en ? 'Guides' : 'Poradniki'],
    [en ? '/en/tools' : '/narzedzia', en ? 'Tools' : 'Narzędzia'],
  ]
  return <footer className="compact-footer">
    <a className="footer-mail" href="mailto:kacper@bernecki.dev">kacper@bernecki.dev</a>
    {(path === '/' || path === '/en' || path === '/en/') && <Link className="footer-uk" href="/uk" hrefLang="uk" lang="uk">Українською</Link>}
    <nav aria-label={en ? 'Footer' : 'Stopka'}>
      {links.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
      {engineering && <a {...cvDownload(en)}>CV</a>}
      <a href={en ? '/en/privacy' : '/polityka-prywatnosci'}>{en ? 'Privacy' : 'Prywatność'}</a>
      <button type="button" onClick={() => window.dispatchEvent(new Event('portfolio-open-cookie-settings'))}>Cookies</button>
    </nav>
  </footer>
}
