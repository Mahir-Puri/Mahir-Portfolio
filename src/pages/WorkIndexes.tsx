import { Link } from 'react-router-dom'
import { ExternalWorkLink, WorkArticle, WorkLink } from '../components/ProfessionalPage'
import { education, experiences, openSource, orderedProjects, recognitions } from '../data/content'
import { experienceDetails } from '../data/experienceDetails'

// Give the completed roles, education and recognition a shared starting point.
export function ExperienceIndex() {
  return (
    <WorkArticle kicker="Professional experience" title="My time at RBC" intro="I completed two software engineering co-ops at the Royal Bank of Canada (RBC) in Toronto. I worked in Global Security first, then in Real-Time Payments Cloud." next={<WorkLink to="/projects">Explore my projects</WorkLink>}>
      <nav className="work-contents" aria-label="On this page">
        <WorkLink to="#completed-co-ops">Completed co-ops</WorkLink>
        <WorkLink to="#recognition">Recognition</WorkLink>
        <WorkLink to="#education">Education</WorkLink>
      </nav>
      <section id="completed-co-ops" tabIndex={-1}>
        <h2>Completed co-ops</h2>
        <div className="work-list">
          {experiences.map((role) => {
            const details = experienceDetails[role.slug as keyof typeof experienceDetails]
            return <article className="work-entry" key={role.slug}>
              <p className="work-meta">{role.dates} · {role.status}</p>
              <h3><Link className="work-title-link" to={`/experience/${role.slug}`}>{details.title}<span aria-hidden="true"> →</span></Link></h3>
              <p>{details.intro}</p>
            </article>
          })}
        </div>
        <p className="work-return">I’ve accepted an offer to return to RBC in Winter 2027, starting in January.</p>
      </section>
      <section className="result-panel" id="recognition" tabIndex={-1}>
        <h2>Recognition</h2>
        <p><strong>2026 winner, RBC Global Security Student Innovation Challenge.</strong> I presented my work to RBC’s Chief Security Officer and senior security leaders.</p>
        <ul className="work-list-notes">{recognitions.slice(1).map((item) => <li key={item.title}><strong>{item.year}</strong> · {item.title}, {item.org}</li>)}</ul>
      </section>
      <section id="education" tabIndex={-1}>
        <h2>Education</h2><h3>{education.school}</h3>
        <p>{education.degree} · Expected December 2028</p>
        <p>Selected coursework includes {education.coursework.join(', ')}. My résumé lists my GPA as {education.gpa}.</p>
      </section>
    </WorkArticle>
  )
}

// Keep every existing project and public contribution discoverable by link.
export function ProjectsIndex() {
  return (
    <WorkArticle kicker="Projects and open source" title="Things I’ve built" intro="Some of my projects started with a question I wanted to answer for myself. Here’s what I built and what I found when I tested it." next={<WorkLink to="/experience">Experience and education</WorkLink>}>
      <nav className="work-contents" aria-label="On this page">
        <WorkLink to="#case-studies">Project case studies</WorkLink>
        <WorkLink to="#open-source">Open source</WorkLink>
      </nav>
      <section id="case-studies" tabIndex={-1} aria-labelledby="projects-index-heading">
        <h2 id="projects-index-heading">Project case studies</h2>
        <div className="work-list">
          {orderedProjects.map((project) => (
            <article className="work-entry" key={project.slug}>
              <h3><Link className="work-title-link" to={`/project/${project.slug}`}>{project.title}<span aria-hidden="true"> →</span></Link></h3>
              <p>{project.oneLiner}</p>
              <p className="work-meta">{project.tech.join(' · ')}</p>
            </article>
          ))}
        </div>
      </section>
      <section id="open-source" tabIndex={-1} aria-labelledby="contributions-heading">
        <h2 id="contributions-heading">Open-source contributions</h2>
        <p>I submitted two cache fixes to Google Guava and one permissions fix to ClusterFuzz. The tests below show how I checked them.</p>
        <div className="work-list">
          {openSource.map((item) => <article className="work-entry" key={item.number}>
            <p className="work-meta">{item.project} · #{item.number}</p>
            <h3>{item.title}</h3><p>{item.summary}</p>
            <ExternalWorkLink href={item.url}>Read {item.project} PR #{item.number}</ExternalWorkLink>
          </article>)}
        </div>
      </section>
    </WorkArticle>
  )
}
