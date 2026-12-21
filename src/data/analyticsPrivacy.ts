import { allProjects, experiences } from './content'
import { cities } from './personal'
import { journalPath } from './photoJournal'

const pages = new Set([
  '/', '/about', '/experience', '/projects', '/life', journalPath,
  ...cities.map(({ slug }) => `/life/${slug}`),
  ...experiences.map(({ slug }) => `/experience/${slug}`),
  ...allProjects.map(({ slug }) => `/project/${slug}`),
])

// Admit only canonical public paths. Each provider gets its own consecutive
// page filter so query and fragment changes cannot produce extra page views.
export function createPageViewFilter() {
  let previous: string | undefined

  return (value: string) => {
    let url: URL
    try {
      url = new URL(value, location.origin)
    } catch {
      return undefined
    }

    const path = url.pathname.replace(/\/+$/, '') || '/'
    if (url.origin !== location.origin || !pages.has(path) || path === previous) return undefined

    previous = path
    return path
  }
}

// Keep Umami's traffic-source breakdown while dropping referrer paths and queries.
export function referrerOrigin(value: unknown) {
  if (typeof value !== 'string' || !value) return ''
  try {
    const url = new URL(value, location.origin)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.origin : ''
  } catch {
    return ''
  }
}
