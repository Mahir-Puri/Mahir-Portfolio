import type { CSSProperties } from 'react'

const bidForge = {
  headline: '97% less matching time',
  flow: {
    title: 'From auction to budget settlement',
    steps: [
      ['Go exchange simulator', 'Sends an auction to the bidder over HTTP.'],
      ['C++ bidder', 'Matches and ranks campaigns before locking. It checks the budget and reserves the bid under the same lock.'],
      ['Win or loss', 'The simulator reports the outcome. A win commits the reserved funds. A loss releases them.'],
    ],
  },
  benchmark: {
    title: 'Median time per campaign match',
    caption: 'I tested matching locally with 1,000 campaigns across 100 categories. Each value is the median of five runs. I timed matching separately from budget accounting and HTTP.',
    unit: 'µs',
    source: 'https://github.com/Mahir-Puri/BidForge/blob/4ccccd2f019f90f7cd3598d1404b943e30b7b175/docs/benchmarks.md#matching-only',
    rows: [
      { label: 'Full scan', value: 23.420, digits: 3 },
      { label: 'Category index', value: 0.601, digits: 3, highlight: true },
    ],
  },
}

const slowSearch = {
  headline: 'About 105 ms to 6.9 ms at p99',
  flow: {
    title: 'When the gateway sends a backup',
    steps: [
      ['Go gateway', 'Starts the search on the primary C++ replica.'],
      ['After 5 ms, or on a primary error', 'Sends the same search to the backup. Both replicas hold the same index.'],
      ['First successful reply', 'Returns it and cancels any outstanding request from the gateway. Work already running in C++ can continue.'],
    ],
  },
  benchmark: {
    title: 'p99 search latency with a slow primary',
    caption: 'I ran this test locally with a slow primary and a healthy backup. Each value is the median of five p99 measurements for that policy.',
    unit: 'ms',
    source: 'https://github.com/Mahir-Puri/SlowSearch/blob/aa0a66732489b4d9dcebfb2bfc132abeaae7b07c/README.md#results',
    rows: [
      { label: 'Primary only', value: 105.5, digits: 1, note: '1.00 upstream requests per search' },
      { label: 'Backup after 5 ms', value: 6.9, digits: 1, note: '1.05 upstream requests per search', highlight: true },
      { label: 'Immediate backup', value: 3.0, digits: 1, note: '2.00 upstream requests per search' },
    ],
  },
}

type Flow = {
  title: string
  steps: string[][]
}

type Benchmark = {
  title: string
  caption: string
  unit: string
  source: string
  rows: { label: string; value: number; digits: number; note?: string; highlight?: boolean }[]
}

// Restrict the additional figures to the two projects with reviewed source data.
export function getProjectEvidence(slug: string) {
  if (slug === 'bidforge-ad-bidding-simulator') return bidForge
  if (slug === 'slowsearch') return slowSearch
  return undefined
}

// Put the real request flow in reading order, with text that remains useful without CSS.
export function ArchitectureFigure({ flow }: { flow: Flow }) {
  return (
    <figure className="case-evidence architecture-figure">
      <figcaption>{flow.title}</figcaption>
      <ol role="list">
        {flow.steps.map(([title, description], index) => (
          <li key={title}>
            <span className="architecture-step" aria-hidden="true">{index + 1}</span>
            <div><strong>{title}</strong><p>{description}</p></div>
          </li>
        ))}
      </ol>
    </figure>
  )
}

// Use labeled values and zero-based bars on one common scale for each experiment.
export function BenchmarkFigure({ benchmark }: { benchmark: Benchmark }) {
  const maximum = Math.max(...benchmark.rows.map(({ value }) => value))
  return (
    <figure className="case-evidence benchmark-figure">
      <figcaption>{benchmark.title}</figcaption>
      <ul role="list">
        {benchmark.rows.map(({ label, value, digits, note, highlight }) => (
          <li className={highlight ? 'benchmark-highlight' : undefined} key={label}>
            <p className="benchmark-reading"><strong>{label}</strong><span className="benchmark-number">{value.toFixed(digits)} {benchmark.unit}</span></p>
            <span className="benchmark-scale" aria-hidden="true">
              <span className="benchmark-bar" style={{ '--bar-length': `${100 * value / maximum}%` } as CSSProperties} />
            </span>
            {note && <span className="benchmark-note">{note}</span>}
          </li>
        ))}
      </ul>
      <p className="evidence-caption">{benchmark.caption}</p>
      <a className="work-link" href={benchmark.source} target="_blank" rel="noopener noreferrer">Benchmark source <span aria-hidden="true">↗</span></a>
    </figure>
  )
}
