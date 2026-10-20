import { openSource, openSourceIntro } from '../data/content'
import { ExternalLinkIcon } from './icons'

export default function OpenSourceSection() {
  return (
    <section id="open-source" className="px-4 md:px-8 mt-10">
      <h2 className="text-xl md:text-2xl font-bold">Open Source</h2>
      <p className="text-white/60 text-sm max-w-2xl">{openSourceIntro}</p>

      <ul className="mt-4 grid md:grid-cols-3 gap-4">
        {openSource.map((pr) => (
          <li key={pr.url}>
            <a
              href={pr.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group h-full flex flex-col rounded-xl border border-white/10 bg-black/30 p-4 hover:border-[var(--accent)]/60 transition-colors"
            >
              <div className="flex items-center justify-between text-[11px] text-white/40">
                <span className="uppercase tracking-[0.15em]">{pr.project}</span>
                <span className="font-mono">#{pr.number}</span>
              </div>
              <p className="mt-2 text-sm font-semibold leading-snug group-hover:text-[var(--accent)] transition-colors">
                {pr.title}
              </p>
              <p className="mt-2 text-xs text-white/60 flex-1">{pr.summary}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs text-white/50">
                View pull request <ExternalLinkIcon />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
