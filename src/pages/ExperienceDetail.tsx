import { useParams } from 'react-router-dom'
import { experiences } from '../data/content'
import { experienceDetails } from '../data/experienceDetails'
import { WorkArticle, WorkLink, WorkNotFound } from '../components/ProfessionalPage'

// Render each existing RBC route from the verified role and editorial details.
export default function ExperienceDetail() {
  const { slug } = useParams()
  const role = experiences.find((experience) => experience.slug === slug)
  const detail = experienceDetails[slug as keyof typeof experienceDetails]

  if (!role || !detail) return <WorkNotFound title="Experience not found" to="/experience" label="All experience" />

  return (
    <WorkArticle
      kicker={<WorkLink to="/experience">All experience</WorkLink>}
      title={detail.title}
      intro={detail.intro}
      rail={<><p className="fact-label">{role.org}</p><p>{role.title}</p><p>{role.dates} · {role.location}</p><p className="work-meta">Completed</p></>}
      next={<WorkLink to={`/experience/${detail.related.slug}`}>{detail.related.label}</WorkLink>}
    >
      <section className="result-panel" aria-labelledby="outcomes-heading">
        <h2 id="outcomes-heading">What improved</h2>
        <dl className="work-metrics">{detail.metrics.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      </section>
      {detail.sections.map(([title, body]) => <section key={title}><h2>{title}</h2><p>{body}</p></section>)}
      <section><h2>Technologies</h2><p>{role.tech.join(' · ')}</p></section>
      {role.slug === 'rbc-global-security-cyber-tech' && (
        <section><h2>Recognition</h2><p>I won the 2026 RBC Global Security Student Innovation Challenge and presented my work to the Chief Security Officer and senior security leaders.</p><WorkLink to="/experience#recognition">Recognition and education</WorkLink></section>
      )}
    </WorkArticle>
  )
}
