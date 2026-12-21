import React, { useEffect, useRef } from 'react'
import ReactDOM from 'react-dom/client'
import { createBrowserRouter, RouterProvider, Outlet, ScrollRestoration, replace, useLocation, useNavigationType } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import '@fontsource-variable/anek-latin/standard.css'
import '@fontsource-variable/anek-devanagari/standard.css'
import './styles.css'
import './pages/frame.css'
import './pages/home.css'
import './pages/toys.css'
import './pages/professional.css'
import './pages/personal.css'
import Home from './pages/Home'
import SiteFrame from './components/SiteFrame'
import { PageNotFound } from './components/ProfessionalPage'
import { useDocumentMeta } from './hooks/useDocumentMeta'
import { aliases } from './data/pageMetadata'
import { createPageViewFilter, referrerOrigin } from './data/analyticsPrivacy'

const productionHost = location.hostname === 'mahirpuri.com' || location.hostname === 'www.mahirpuri.com'
const analyticsEnabled = import.meta.env.PROD && __VERCEL_PRODUCTION__ && productionHost

const umamiPage = createPageViewFilter()
const vercelPage = createPageViewFilter()

// Load one Umami tracker on the live site and filter its automatic page views.
if (analyticsEnabled) {
  Object.assign(window, {
    filterPortfolioPageView(type: string, payload: Record<string, unknown>) {
      if (type !== 'event' || payload.name || payload.data || typeof payload.url !== 'string') return false
      const path = umamiPage(payload.url)
      return path ? { ...payload, url: path, referrer: referrerOrigin(payload.referrer) } : false
    },
  })
  const tracker = document.createElement('script')
  tracker.src = 'https://cloud.umami.is/script.js'
  tracker.async = true
  tracker.dataset.websiteId = 'd66828cb-d415-4e0d-91a9-3b2f01991d0a'
  tracker.dataset.domains = 'mahirpuri.com,www.mahirpuri.com'
  tracker.dataset.excludeHash = 'true'
  tracker.dataset.excludeSearch = 'true'
  tracker.dataset.beforeSend = 'filterPortfolioPageView'
  document.head.append(tracker)
}

// Share the editorial shell while retaining scroll restoration, search and analytics.
function RootLayout() {
  const { pathname, hash } = useLocation()
  useDocumentMeta(pathname)
  const navigationType = useNavigationType()
  const previousPath = useRef(pathname)

  useEffect(() => {
    if (previousPath.current !== pathname && navigationType === 'PUSH' && !hash) {
      document.getElementById('main')?.focus({ preventScroll: true })
    }
    previousPath.current = pathname
  }, [pathname, hash, navigationType])

  return (
    <SiteFrame>
      <Outlet />
      <ScrollRestoration />
      {analyticsEnabled && (
        <Analytics beforeSend={(event) => {
          if (event.type !== 'pageview') return null
          const path = vercelPage(event.url)
          return path ? { ...event, url: new URL(path, location.origin).href } : null
        }} />
      )}
    </SiteFrame>
  )
}

const personalPages = () => import('./pages/Personal')
const workIndexes = () => import('./pages/WorkIndexes')

const router = createBrowserRouter([
  {
    element: <RootLayout />,
    HydrateFallback: () => null,
    children: [
      { path: '/', element: <Home /> },
      { path: '/about', lazy: async () => ({ Component: (await personalPages()).About }) },
      { path: '/privacy', lazy: async () => ({ Component: (await import('./pages/Privacy')).default }) },
      { path: '/life', lazy: async () => ({ Component: (await personalPages()).Life }) },
      { path: '/life/little-moments', lazy: async () => ({ Component: (await personalPages()).LittleMoments }) },
      { path: '/life/:city', lazy: async () => ({ Component: (await personalPages()).CityChapter }) },
      { path: '/projects', lazy: async () => ({ Component: (await workIndexes()).ProjectsIndex }) },
      { path: '/experience', lazy: async () => ({ Component: (await workIndexes()).ExperienceIndex }) },
      // Resolve old URLs before mounting trackers on their canonical page.
      ...Object.entries(aliases).map(([path, target]) => ({ path, loader: () => replace(target) })),
      { path: '/project/:slug', lazy: async () => ({ Component: (await import('./pages/ProjectDetail')).default }) },
      { path: '/experience/:slug', lazy: async () => ({ Component: (await import('./pages/ExperienceDetail')).default }) },
      { path: '*', element: <PageNotFound /> },
    ],
  },
])

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
)
