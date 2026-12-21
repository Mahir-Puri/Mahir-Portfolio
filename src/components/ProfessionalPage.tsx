import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

// Give internal navigation a consistent, visible action treatment.
export function WorkLink({ to, children }: { to: string; children: ReactNode }) {
  return <Link className="work-link" to={to}>{children} <span aria-hidden="true">→</span></Link>
}

// Reserve the diagonal arrow for a destination outside the portfolio.
export function ExternalWorkLink({ href, children }: { href: string; children: ReactNode }) {
  return <a className="work-link" href={href} target="_blank" rel="noopener noreferrer">{children} <span aria-hidden="true">↗</span></a>
}

// Lay out a readable professional article with an optional facts rail.
export function WorkArticle({ kicker, title, intro, rail, children, next }: {
  kicker: ReactNode
  title: string
  intro: string
  rail?: ReactNode
  children?: ReactNode
  next: ReactNode
}) {
  return (
    <main className="professional work-article" id="main" tabIndex={-1}>
      <article aria-labelledby="work-title">
        <div className="wrap">
          <header className="work-hero">
            <div className="work-title-block">
              <div className="work-kicker editorial-label">{kicker}</div>
              <h1 id="work-title">{title}</h1><p className="work-intro">{intro}</p>
            </div>
            {rail && <aside className="work-facts" aria-label="At a glance">{rail}</aside>}
          </header>
        </div>
        <div className="sheet">
          <div className="wrap">
            {children && <div className="work-prose">{children}</div>}
            <nav className="work-next" aria-label="Continue reading">{next}<WorkLink to="/">Homepage</WorkLink></nav>
          </div>
        </div>
      </article>
    </main>
  )
}

// Make an unknown deep link recoverable within the same editorial shell.
export function WorkNotFound({ title, to, label }: { title: string; to: string; label: string }) {
  return <WorkArticle kicker="Life, so far." title={title} intro="This address doesn’t lead to a page on my site. You can try the links below." next={<WorkLink to={to}>{label}</WorkLink>} />
}

// Give an unmatched address its own title and a way back to the portfolio.
export function PageNotFound() {
  return <WorkNotFound title="Page not found" to="/projects" label="All projects" />
}
