import { useParams } from 'react-router-dom'
import { allProjects, orderedProjects } from '../data/content'
import { ExternalWorkLink, WorkArticle, WorkLink, WorkNotFound } from '../components/ProfessionalPage'
import { ArchitectureFigure, BenchmarkFigure, getProjectEvidence } from '../components/ProjectEvidence'

// Show the simulator’s ordinary message flow with native text and reading order.
function PaymentFlow() {
  return (
    <figure className="payment-flow">
      <figcaption>How a simulated transfer reaches the ledger</figcaption>
      <ol>
        <li><strong>Kafka</strong><span>Receives transfer messages from the simulated banks.</span></li>
        <li><strong>Spring Boot</strong><span>Checks for repeat transfers. Persistent failures go to a separate queue.</span></li>
        <li><strong>PostgreSQL</strong><span>Records both sides of each accepted transfer.</span></li>
      </ol>
    </figure>
  )
}

// Render the existing project’s verified notes in a readable case-study layout.
export default function ProjectDetail() {
  const { slug } = useParams()
  const project = allProjects.find((item) => item.slug === slug)

  if (!project) return <WorkNotFound title="Project not found" to="/projects" label="All projects" />

  const { detail } = project
  const orderIndex = orderedProjects.findIndex((item) => item.slug === project.slug)
  const next = orderedProjects[(orderIndex + 1) % orderedProjects.length]
  const evidence = getProjectEvidence(project.slug)

  return (
    <WorkArticle
      kicker={<WorkLink to="/projects">All projects</WorkLink>}
      title={project.title}
      intro={project.oneLiner}
      rail={<>
        <p className="fact-label">{evidence ? 'Local benchmark' : 'Project details'}</p>
        {evidence && <p className="work-result">{evidence.headline}</p>}
        <p className="work-meta">{project.year} · {project.status}</p><p>{project.tech.join(' · ')}</p>
        <div className="case-links">
          {project.github && <ExternalWorkLink href={project.github}>GitHub repository</ExternalWorkLink>}
          {project.demo && <ExternalWorkLink href={project.demo}>Live demo</ExternalWorkLink>}
          {evidence && <WorkLink to="#test-conditions">Test conditions</WorkLink>}
        </div>
      </>}
      next={<WorkLink to={`/project/${next.slug}`}>Next project: {next.title.split(':')[0]}</WorkLink>}
    >
      {(detail.problem || detail.why) && (
        <section className="case-explanation">
          <h2>The problem</h2>
          {detail.problem && <p>{detail.problem}</p>}
          {detail.why && <p>{detail.why}</p>}
        </section>
      )}
      {(detail.architecture || detail.decision || detail.reliability) && (
        <section className="case-explanation">
          <h2>How it works</h2>
          {evidence && <ArchitectureFigure flow={evidence.flow} />}
          {detail.architecture && <p>{detail.architecture}</p>}
          {project.slug === 'rtpn-payments-network' && <PaymentFlow />}
          {detail.decision && <p>{detail.decision}</p>}
          {detail.reliability && <p>{detail.reliability}</p>}
        </section>
      )}
      {(detail.testing || detail.outcome) && (
        <section id="test-conditions" tabIndex={-1} className="case-explanation">
          <h2>How I tested it</h2>
          {detail.testing && <p>{detail.testing}</p>}
          {evidence && <BenchmarkFigure benchmark={evidence.benchmark} />}
          {detail.outcome && <div className="result-panel case-result"><h3>What I found</h3><p>{detail.outcome}</p></div>}
        </section>
      )}
      {detail.learned && <section><h2>What I learned</h2><p>{detail.learned}</p></section>}
    </WorkArticle>
  )
}
