import { allProjects, contactInfo } from './content'
import { experienceDetails } from './experienceDetails'
import { cities } from './personal'
import { journalPath } from './photoJournal'

export const siteOrigin = 'https://www.mahirpuri.com'

type PageMetadata = { title: string; description: string }

const home: PageMetadata = {
  title: 'Life, so far. | Mahir Puri',
  description: 'I’m Mahir Puri, a software engineering student at the University of Victoria. Here’s what I’ve worked on and a little of life outside work.',
}

export const pages: Record<string, PageMetadata> = {
  '/': home,
  '/about': { title: 'About | Mahir Puri', description: 'Get to know Mahir Puri, a software engineering student at the University of Victoria.' },
  '/privacy': { title: 'Privacy | Mahir Puri', description: 'How this portfolio measures visits and how to reach Mahir with a privacy question.' },
  '/life': { title: 'My story | Mahir Puri', description: 'Growing up in Delhi, finding a home in Victoria, and starting my working life in Toronto.' },
  [journalPath]: { title: 'Little moments | Mahir Puri', description: 'My photo journal of places, people, and little things I wanted to remember.' },
  '/experience': { title: 'Experience | Mahir Puri', description: 'My software engineering co-ops at the Royal Bank of Canada, my education and recognition.' },
  '/projects': { title: 'Projects and open source | Mahir Puri', description: 'Case studies in payments, search, bidding, and other projects, plus my open-source contributions.' },
  ...Object.fromEntries(cities.map(({ slug, name, preview }) => [
    `/life/${slug}`, { title: `${name} | Mahir Puri`, description: preview },
  ])),
  ...Object.fromEntries(Object.entries(experienceDetails).map(([slug, { title, intro }]) => [
    `/experience/${slug}`, { title: `${title} | Mahir Puri`, description: intro },
  ])),
  ...Object.fromEntries(allProjects.map(({ slug, title, oneLiner }) => [
    `/project/${slug}`, { title: `${title} | Mahir Puri`, description: oneLiner },
  ])),
}

export const aliases: Record<string, string> = {
  '/open-source': '/projects#open-source',
  '/education': '/experience#education',
  '/recognition': '/experience#recognition',
  ...Object.fromEntries(allProjects.map(({ slug }) => [`/hackathon/${slug}`, `/project/${slug}`])),
}

const notFound = { title: 'Page not found | Mahir Puri', description: 'Find your way back to Mahir Puri’s portfolio.' }
const portrait = `${siteOrigin}/life/photos/mahir.jpg`
const portraitAlt = 'Mahir Puri wearing a light blazer and tie outdoors'

function escape(value: string) {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

// Use the same tags for direct responses and navigation inside the app.
export function renderPageMetadata(pathname: string, production: boolean) {
  const path = pathname.replace(/\/+$/, '') || '/'
  const alias = aliases[path]
  const canonicalPath = alias?.split('#')[0] ?? path
  const page = pages[canonicalPath]
  const { title, description } = page ?? notFound
  const meta = (key: string, value: string) =>
    `<meta data-page-meta ${key.startsWith('og:') ? 'property' : 'name'}="${key}" content="${escape(value)}">`

  const common = [
    `<title data-page-meta>${escape(title)}</title>`,
    meta('description', description),
  ]
  if (!production || !pages[path]) common.push(meta('robots', 'noindex'))
  if (!page) return common.join('\n    ')

  const url = `${siteOrigin}${canonicalPath}`
  common.push(
    `<link data-page-meta rel="canonical" href="${url}">`,
    meta('og:type', 'website'), meta('og:site_name', 'Life, so far.'),
    meta('og:title', title), meta('og:description', description), meta('og:url', url),
    meta('og:image', portrait), meta('og:image:alt', portraitAlt),
    meta('og:image:width', '800'), meta('og:image:height', '800'),
    meta('twitter:card', 'summary'), meta('twitter:title', title), meta('twitter:description', description),
    meta('twitter:image', portrait), meta('twitter:image:alt', portraitAlt),
  )

  if (path === '/') {
    const data = {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Life, so far.',
      url,
      publisher: {
        '@type': 'Person',
        name: 'Mahir Puri',
        url,
        image: portrait,
        sameAs: [contactInfo.github, contactInfo.linkedin],
      },
    }
    common.push(`<script data-page-meta type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`)
  }
  return common.join('\n    ')
}
