import { useEffect, type ReactNode } from 'react'
import { Link, NavLink, useLocation, useNavigationType } from 'react-router-dom'
import { GitHubIcon, LinkedInIcon, MailIcon } from './icons'
import { contactInfo } from '../data/content'
import CommandPalette from './CommandPalette'

// Keep all visible contact destinations consistent across the portfolio.
export function ContactLinks({ hero = false }: { hero?: boolean }) {
  return (
    <nav className={hero ? 'hero-contact contact-links' : 'contact-links'} aria-label={hero ? 'Profiles and email' : 'Contact and privacy'}>
      <a href={contactInfo.github} target="_blank" rel="noopener noreferrer"><GitHubIcon />GitHub</a>
      <a href={contactInfo.linkedin} target="_blank" rel="noopener noreferrer"><LinkedInIcon />LinkedIn</a>
      <a href={`mailto:${contactInfo.email}`}><MailIcon />Email</a>
      {!hero && <NavLink to="/privacy">Privacy</NavLink>}
      {!hero && <CommandPalette />}
    </nav>
  )
}

// Share the approved masthead and closing across the home and work pages.
export default function SiteFrame({ children }: { children: ReactNode }) {
  const { pathname, hash } = useLocation()
  const navigationType = useNavigationType()
  const projectsCurrent = pathname === '/projects' ? 'page' : pathname.startsWith('/project/') ? 'location' : undefined

  useEffect(() => {
    if (hash && navigationType === 'PUSH') {
      const target = document.getElementById(hash.slice(1))
      if (target?.hasAttribute('tabindex')) target.focus({ preventScroll: true })
    }
  }, [pathname, hash, navigationType])

  // A cold deep link can reach the browser before its lazy route has rendered.
  useEffect(() => {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
    if (!location.hash || navigation?.type !== 'navigate') return

    const url = location.href
    let frame = 0
    let id: string
    try {
      id = decodeURIComponent(location.hash.slice(1))
    } catch {
      return
    }

    const scrollToAnchor = () => {
      frame = requestAnimationFrame(() => {
        if (location.href === url) document.getElementById(id)?.scrollIntoView()
      })
    }

    if (document.readyState === 'complete') scrollToAnchor()
    else window.addEventListener('load', scrollToAnchor, { once: true })

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('load', scrollToAnchor)
    }
  }, [])

  return (
    <div className="editorial-site">
      <Link className="skip" to="#main">Skip to content</Link>
      <header className="header">
        <div className="wrap nav-shell">
          <Link className="brand" to="/" aria-label="Mahir Puri, home"><img src="/life/mahir-wordmark.svg" width="164" height="60" alt="" /></Link>
          <nav className="nav-links" aria-label="Main navigation">
            <NavLink to="/about">About</NavLink>
            <NavLink to="/experience">Experience</NavLink>
            <Link to="/projects" aria-current={projectsCurrent}>Projects</Link>
            <NavLink to="/life">Life</NavLink>
          </nav>
          <a className="nav-resume" href="/resume.pdf" aria-label="Résumé PDF">Résumé <span aria-hidden="true">→</span></a>
        </div>
      </header>
      {children}
      <footer className="footer" id="contact">
        <div className="wrap footer-inner">
          <div>
            <p className="closing">Thanks for stopping by.</p><p>I’d love to hear from you.</p>
            <Link className="footer-brand" to="/"><img src="/life/mahir-wordmark.svg" width="164" height="60" alt="" />Mahir Puri</Link>
          </div>
          <ContactLinks />
        </div>
      </footer>
    </div>
  )
}
