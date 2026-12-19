import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { allProjects, experiences, contactInfo } from '../data/content'
import { GitHubIcon, LinkedInIcon, MailIcon, DownloadIcon } from './icons'

type Item = {
  id: string
  label: string
  hint: string
  group: string
  action: (navigate: ReturnType<typeof useNavigate>) => void
  icon?: React.ReactNode
}

const SECTION_ITEMS: Item[] = [
  { id: 'sec-experience', label: 'Professional experience', hint: 'Section', group: 'Sections', action: (nav) => nav('/experience') },
  { id: 'sec-open-source', label: 'Open source', hint: 'Section', group: 'Sections', action: (nav) => nav('/projects#open-source') },
  { id: 'sec-projects', label: 'Projects', hint: 'Section', group: 'Sections', action: (nav) => nav('/projects') },
  { id: 'sec-skills', label: 'Technical skills', hint: 'Section', group: 'Sections', action: (nav) => nav('/#skills') },
  { id: 'sec-education', label: 'Education and recognition', hint: 'Section', group: 'Sections', action: (nav) => nav('/experience#education') },
  { id: 'sec-community', label: 'Community and leadership', hint: 'Section', group: 'Sections', action: (nav) => nav('/#community') },
  { id: 'sec-about', label: 'About me', hint: 'Section', group: 'Sections', action: (nav) => nav('/about') },
  { id: 'sec-life', label: 'My story', hint: 'Delhi, Victoria, Toronto', group: 'Sections', action: (nav) => nav('/life') },
  { id: 'sec-journal', label: 'Little moments', hint: 'Photo journal', group: 'Sections', action: (nav) => nav('/life/little-moments') },
  { id: 'sec-contact', label: 'Contact', hint: 'Section', group: 'Sections', action: (nav) => nav('/#contact') },
]

const EXPERIENCE_ITEMS: Item[] = experiences.map((exp) => ({
  id: `exp-${exp.slug}`,
  label: exp.title,
  hint: exp.org,
  group: 'Experience',
  action: (nav) => nav(`/experience/${exp.slug}`),
}))

const PROJECT_ITEMS: Item[] = allProjects.map((p) => ({
  id: `proj-${p.slug}`,
  label: p.title,
  hint: p.category,
  group: 'Projects',
  action: (nav) => nav(`/project/${p.slug}`),
}))

function triggerDownload() {
  const a = document.createElement('a')
  a.href = '/resume.pdf'
  a.download = 'Mahir_Puri_Resume.pdf'
  a.click()
}

const ACTION_ITEMS: Item[] = [
  { id: 'act-resume', label: 'Download résumé', hint: 'PDF', group: 'Actions', action: () => triggerDownload(), icon: <DownloadIcon className="h-3.5 w-3.5" /> },
  { id: 'act-github', label: 'Open GitHub', hint: contactInfo.github.replace('https://', ''), group: 'Actions', action: () => window.open(contactInfo.github, '_blank', 'noopener,noreferrer'), icon: <GitHubIcon className="h-3.5 w-3.5" /> },
  { id: 'act-linkedin', label: 'Open LinkedIn', hint: 'linkedin.com/in/mahir-puri', group: 'Actions', action: () => window.open(contactInfo.linkedin, '_blank', 'noopener,noreferrer'), icon: <LinkedInIcon className="h-3.5 w-3.5" /> },
  { id: 'act-email', label: 'Send email', hint: contactInfo.email, group: 'Actions', action: () => window.location.assign(`mailto:${contactInfo.email}`), icon: <MailIcon className="h-3.5 w-3.5" /> },
]

const ALL_ITEMS: Item[] = [...SECTION_ITEMS, ...EXPERIENCE_ITEMS, ...PROJECT_ITEMS, ...ACTION_ITEMS]

export default function CommandPalette() {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const activeRow = useRef<HTMLButtonElement>(null)
  const navigate = useNavigate()

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return ALL_ITEMS
    return ALL_ITEMS.filter((it) => it.label.toLowerCase().includes(q) || it.hint.toLowerCase().includes(q))
  }, [query])

  const grouped = useMemo(() => {
    const groups: { title: string; items: Item[] }[] = []
    for (const item of filtered) {
      let g = groups.find((g) => g.title === item.group)
      if (!g) {
        g = { title: item.group, items: [] }
        groups.push(g)
      }
      g.items.push(item)
    }
    return groups
  }, [filtered])

  const resetPalette = () => {
    setQuery('')
    setActiveIndex(0)
  }

  const activate = (item: Item) => {
    dialogRef.current?.close()
    item.action(navigate)
  }

  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      const isMeta = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k'
      const target = e.target as HTMLElement | null
      const inField = target && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
      const isSlash = e.key === '/' && !inField && !e.metaKey && !e.ctrlKey

      const dialog = dialogRef.current
      if (e.defaultPrevented || e.repeat || !dialog || (!isMeta && !isSlash)) return
      if (!dialog.open && document.querySelector('dialog[open]')) return
      e.preventDefault()
      if (dialog.open) dialog.close()
      else dialog.showModal()
    }
    window.addEventListener('keydown', onGlobalKey)
    return () => window.removeEventListener('keydown', onGlobalKey)
  }, [])

  useEffect(() => {
    if (dialogRef.current?.open) activeRow.current?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex])

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' && filtered.length) {
      e.preventDefault()
      setActiveIndex((i) => Math.min(i + 1, filtered.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const item = filtered[activeIndex]
      if (item) activate(item)
    }
  }

  let flatIndex = -1

  return (
    <>
      <button
        type="button"
        className="work-search-trigger"
        aria-haspopup="dialog"
        aria-controls="site-search"
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true })
          dialogRef.current?.showModal()
        }}
      >
        Search
      </button>
      <dialog
        ref={dialogRef}
        id="site-search"
        className="work-search"
        aria-label="Site search"
        onClose={resetPalette}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}
      >
        <div className="work-search-panel">
          <input
            enterKeyHint="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActiveIndex(0)
            }}
            onKeyDown={onKeyDown}
            placeholder="Find a page or project"
            aria-label="Search the portfolio"
          />
          <p className="sr-only" aria-live="polite">{filtered[activeIndex]?.label ?? 'No matches'}</p>

          <div className="work-search-results">
            {grouped.length === 0 && <div className="work-search-group">No matches</div>}
            {grouped.map((group) => (
              <div key={group.title}>
                <div className="work-search-group">{group.title}</div>
                {group.items.map((item) => {
                  const index = ++flatIndex
                  const isActive = index === activeIndex
                  return (
                    <button
                      type="button"
                      key={item.id}
                      ref={isActive ? activeRow : undefined}
                      onClick={() => activate(item)}
                      onMouseEnter={() => setActiveIndex(index)}
                      className={isActive ? 'work-search-row active' : 'work-search-row'}
                    >
                      <span>
                        {item.icon}
                        {item.label}
                      </span>
                      <span className="work-search-hint">{item.hint}</span>
                    </button>
                  )
                })}
              </div>
            ))}
          </div>

          <div className="work-search-group work-search-help">
            <span aria-hidden="true">↑↓ navigate</span>
            <span aria-hidden="true">↵ select</span>
            <button type="button" onClick={() => dialogRef.current?.close()}>Close search</button>
          </div>
        </div>
      </dialog>
    </>
  )
}
