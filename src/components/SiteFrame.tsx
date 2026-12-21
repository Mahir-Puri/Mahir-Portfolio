import { useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation, useNavigationType } from 'react-router-dom'
import { GitHubIcon, LinkedInIcon, MailIcon } from './icons'
import { contactInfo } from '../data/content'
import WorldStage from '../world/WorldStage'
import { darkSky } from '../world/pilot'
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

  // Tuck the masthead away while reading and bring it back on the way up.
  const [bar, setBar] = useState<'top' | 'shown' | 'hidden'>('top')
  useEffect(() => {
    let previous = scrollY
    const update = () => {
      if (scrollY < 40) setBar('top')
      else if (Math.abs(scrollY - previous) > 6) setBar(scrollY < previous ? 'shown' : 'hidden')
      previous = scrollY
    }
    update()
    addEventListener('scroll', update, { passive: true })
    return () => removeEventListener('scroll', update)
  }, [pathname])

  const home = pathname === '/'

  return (
    <div className={`editorial-site ${home ? 'is-home' : 'is-inner'} ${darkSky(pathname) ? 'light-title' : ''}`}>
      <WorldStage />
      <Link className="skip" to="#main">Skip to content</Link>
      <header className="header" data-bar={bar}>
        <div className="wrap nav-shell">
          <Link className="brand" to="/" aria-label="Mahir Puri, home">
            <svg viewBox="0 0 164 60" width="123" height="45" aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
              <path strokeWidth="3.15" d="M8 48 C12 36 15 23 18 12 C24 18 27 30 30 40 C34 30 40 18 47 12 C48 24 44 38 46 45 C47 50 51 48 56 44" />
              <path strokeWidth="2.85" d="M76 32 C70 25 59 31 57 41 C55 49 61 51 67 46 C72 42 74 36 76 32 C74 39 74 46 77 47 C81 48 86 43 89 38 C92 31 97 17 100 10 C99 21 94 36 91 47 C96 38 103 28 109 30 C115 31 105 44 110 46 C114 49 120 43 123 37" />
              <path strokeWidth="2.6" d="M124 32 C122 37 119 47 124 47 C130 46 135 41 138 37 M126 24 L127 23 M138 33 C137 38 135 43 134 47 C139 36 146 29 151 32 C153 34 153 36 157 35" />
            </svg>
          </Link>
          <nav className="nav-links" aria-label="Main navigation">
            <NavLink to="/about">About</NavLink>
            <NavLink to="/experience">Experience</NavLink>
            <Link to="/projects" aria-current={projectsCurrent}>Projects</Link>
            <NavLink to="/life">Life</NavLink>
          </nav>
          <a className="nav-resume" href="/resume.pdf">Résumé<span className="sr-only"> PDF</span></a>
        </div>
      </header>
      {children}
      {!home && (
        <footer className="footer" id="contact">
          <div className="wrap footer-inner">
            <div>
              <p className="closing-line">Thanks for stopping by.</p><p>I’d love to hear from you.</p>
            </div>
            <ContactLinks />
          </div>
        </footer>
      )}
    </div>
  )
}
