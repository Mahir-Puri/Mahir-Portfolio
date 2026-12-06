import { education, contactInfo } from '../data/content'
import { useGithubStats, formatRelativeTime } from '../hooks/useGithubStats'
import { GitHubIcon, LinkedInIcon, MailIcon, DownloadIcon } from './icons'

export default function RecruiterSnapshot() {
  const { publicRepos, lastCommitDate, topLanguage } = useGithubStats()
  const hasActivity = publicRepos !== null && lastCommitDate !== null

  return (
    <section className="px-4 md:px-8 mt-6">
      <div className="rounded-2xl border border-cyan-400/30 bg-cyan-400/5 p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-widest text-cyan-300 uppercase">Recruiter view</p>
            <h1 className="mt-2 text-3xl font-extrabold md:text-4xl">Mahir Puri</h1>
            <p className="text-cyan-100/70 text-sm mt-0.5">
              Software engineering student · Real-time payments co-op at Royal Bank of Canada (RBC)
            </p>
          </div>
          <a
            href="/resume.pdf"
            download="Mahir_Puri_Resume.pdf"
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-cyan-500/20 text-cyan-200 border border-cyan-400/30 hover:bg-cyan-500/30 font-semibold text-sm shrink-0"
          >
            <DownloadIcon className="h-4 w-4" /> Download Resume
          </a>
        </div>

        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-cyan-100/90">
          <span>{education.school}</span>
          <span>GPA {education.gpa}</span>
          <span>Graduating Dec. 2028</span>
        </div>

        {hasActivity && (
          <div className="mt-2 text-sm text-cyan-100/70">
            {publicRepos} public repositories · last commit {formatRelativeTime(lastCommitDate!)}
            {topLanguage && <> · most active in {topLanguage}</>}
          </div>
        )}

        <nav aria-label="Recruiter highlights" className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-cyan-200">
          <a href="#experience" className="underline underline-offset-4">Co-op highlights</a>
          <a href="#projects" className="underline underline-offset-4">Selected projects</a>
        </nav>

        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
          <a href={contactInfo.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-cyan-200/80 hover:text-cyan-200">
            <GitHubIcon /> GitHub
          </a>
          <a href={contactInfo.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-cyan-200/80 hover:text-cyan-200">
            <LinkedInIcon /> LinkedIn
          </a>
          <a href={`mailto:${contactInfo.email}`} className="inline-flex items-center gap-1.5 text-cyan-200/80 hover:text-cyan-200">
            <MailIcon /> {contactInfo.email}
          </a>
        </div>
      </div>
    </section>
  )
}
