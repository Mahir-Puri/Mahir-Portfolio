import { contactInfo, openSource } from '../data/content'
import { GitHubIcon, LinkedInIcon, MailIcon } from './icons'

export default function Hero() {
  return (
    <section className="intro">
      <div className="intro-copy">
        <h1>Hi, I’m Mahir.</h1>
        <p>I’m a software engineering student at the University of Victoria. On co-op at Royal Bank of Canada (RBC), I write Java services for real-time payments and build tools to help the team figure out why a payment failed.</p>
        <p>I like bugs that only show up when the timing is just right. In Google’s Guava library, I found that clearing a cache while a refresh was still running could leave its count wrong. My pull request shows the test that caught it.</p>
        <div className="intro-links">
          <a href={openSource.find((pr) => pr.project === 'Google Guava' && pr.number === 8753)?.url}>Read my Guava fix ↗</a>
          <a href="#projects">My projects ↓</a>
          <a href="/resume.pdf" download="Mahir_Puri_Resume.pdf">Download my résumé</a>
        </div>

        <div className="flex items-center gap-3 pt-1">
          <a
            href={contactInfo.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm text-white/60 hover:text-[var(--accent)] transition-colors"
          >
            <GitHubIcon /> GitHub
          </a>
          <a
            href={contactInfo.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm text-white/60 hover:text-[var(--accent)] transition-colors"
          >
            <LinkedInIcon /> LinkedIn
          </a>
          <a
            href={`mailto:${contactInfo.email}`}
            className="inline-flex items-center gap-1.5 text-sm text-white/60 hover:text-[var(--accent)] transition-colors"
          >
            <MailIcon /> Email
          </a>
        </div>
      </div>

      <figure className="intro-photo">
        <img src="/headshot.jpg" alt="Mahir Puri" loading="eager" />
      </figure>
    </section>
  )
}
