import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useAppMode } from '../context/AppMode'
import { contactInfo } from '../data/content'
import { GitHubIcon, LinkedInIcon, MailIcon, DownloadIcon, MenuIcon, CloseIcon, SearchIcon } from './icons'

function openCommandPalette() {
  window.dispatchEvent(new Event('open-command-palette'))
}

const NAV_LINKS = [
  { href: '#experience', label: 'Experience' },
  { href: '#projects', label: 'Projects' },
  { href: '#skills', label: 'Skills' },
  { href: '#education', label: 'Education' },
  { href: '#about', label: 'About' },
  { href: '#community', label: 'Community' },
  { href: '#contact', label: 'Contact' },
]

export default function Navbar() {
  const { recruiterMode, toggleRecruiterMode, reduceMotion } = useAppMode()
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  return (
    <header className="print:hidden sticky top-0 z-50 bg-gradient-to-b from-black/80 to-transparent backdrop-blur-md">
      <nav className="flex items-center justify-between px-4 md:px-8 py-4">
        <motion.a
          href="#"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : undefined }}
          className="flex items-center gap-3 focus:outline-none"
        >
          <div className="hidden h-8 w-8 rounded bg-[var(--accent)] min-[400px]:block" />
          <span className="text-xl font-extrabold tracking-widest">MAHIRFLIX</span>
        </motion.a>

        <ul className="hidden lg:flex items-center gap-6 text-sm">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="hover:text-[var(--accent)] transition-colors">
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <button
            onClick={openCommandPalette}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs text-white/50 border border-white/10 hover:border-white/30 hover:text-white/80 transition-colors"
            aria-label="Open search (Cmd K)"
          >
            <SearchIcon className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Jump to...</span>
            <kbd className="text-[10px] text-white/30 border border-white/15 rounded px-1">⌘K</kbd>
          </button>

          <div className="hidden md:flex items-center gap-1.5">
            <a
              href={contactInfo.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              className="p-2 rounded-full border border-white/10 hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
            >
              <GitHubIcon />
            </a>
            <a
              href={contactInfo.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
              className="p-2 rounded-full border border-white/10 hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
            >
              <LinkedInIcon />
            </a>
            <a
              href={`mailto:${contactInfo.email}`}
              aria-label="Send email"
              className="p-2 rounded-full border border-white/10 hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
            >
              <MailIcon />
            </a>
          </div>

          <a
            href="/resume.pdf"
            download="Mahir_Puri_Resume.pdf"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border border-white/15 bg-white/5 hover:border-[var(--accent)] hover:shadow-glow transition-colors"
          >
            <DownloadIcon className="h-3.5 w-3.5" />
            Resume
          </a>

          <button
            onClick={toggleRecruiterMode}
            className="flex shrink-0 items-center gap-2 rounded-lg border border-white/15 bg-black/40 px-2 py-1.5 text-left hover:border-white/40"
            role="switch"
            aria-checked={recruiterMode}
            aria-labelledby="recruiter-mode-label"
            aria-describedby="recruiter-mode-note"
          >
            <span className="leading-tight">
              <span id="recruiter-mode-label" className="block text-xs font-semibold">Recruiter view</span>
              <span id="recruiter-mode-note" className="block text-[11px] text-white/65">Résumé &amp; highlights</span>
            </span>
            <span aria-hidden="true" className={`flex h-3.5 w-6 items-center rounded-full px-0.5 ${recruiterMode ? 'justify-end bg-cyan-600' : 'justify-start bg-white/25'}`}>
              <span className="h-2.5 w-2.5 rounded-full bg-white" />
            </span>
          </button>

          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="lg:hidden p-2 rounded-full border border-white/10 hover:border-white/30"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="lg:hidden px-4 pb-4 bg-black/90 backdrop-blur-md border-t border-white/10">
          <ul className="flex flex-col gap-1 pt-2 text-sm">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="block py-2.5 hover:text-[var(--accent)] transition-colors"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <button
            onClick={() => {
              setMenuOpen(false)
              openCommandPalette()
            }}
            className="w-full flex items-center gap-2 py-2.5 text-white/60 hover:text-[var(--accent)] transition-colors"
          >
            <SearchIcon className="h-4 w-4" /> Search
          </button>

          <div className="flex items-center gap-2 pt-3 border-t border-white/10 mt-2">
            <a href={contactInfo.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile" className="p-2 rounded-full border border-white/10">
              <GitHubIcon />
            </a>
            <a href={contactInfo.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile" className="p-2 rounded-full border border-white/10">
              <LinkedInIcon />
            </a>
            <a href={`mailto:${contactInfo.email}`} aria-label="Send email" className="p-2 rounded-full border border-white/10">
              <MailIcon />
            </a>
            <a href="/resume.pdf" download="Mahir_Puri_Resume.pdf" className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border border-white/15 bg-white/5">
              <DownloadIcon className="h-3.5 w-3.5" />
              Resume
            </a>
          </div>
        </div>
      )}
    </header>
  )
}
