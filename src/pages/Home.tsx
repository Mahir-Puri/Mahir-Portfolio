import { Link, useLocation } from 'react-router-dom'
import Photo from '../components/Photo'
import { journalPath, journalPreviews } from '../data/photoJournal'
import { cities, joyIntro } from '../data/personal'
import { ContactLinks } from '../components/SiteFrame'
import { community, openSource, skillGroups } from '../data/content'

// Introduce the portfolio with the approved editorial composition and preserve
// direct access to the existing experience, project and résumé destinations.
export default function Home() {
  const { hash } = useLocation()
  return (
    <main id="main" tabIndex={-1}>
      <section className="wrap hero" id="about" aria-labelledby="hero-title">
        <div className="hero-heading">
          <p className="eyebrow hero-kicker editorial-label">Life, so far. <span aria-hidden="true">·</span> <span className="full-name">Mahir Puri</span></p>
          <h1 id="hero-title">Hey, I’m <em>Mahir.</em></h1>
        </div>
        <figure className="hero-photo"><Photo name="mahir" alt="Mahir Puri wearing a light blazer and tie outdoors" eager priority /></figure>
        <div className="hero-facts">
          <p><strong>University of Victoria</strong><br />Software engineering</p>
          <p><strong>Royal Bank of Canada (RBC)</strong><br />Two co-ops in Toronto</p>
        </div>
        <div className="hero-intro">
          <p className="desktop-intro">I grew up in Delhi, study software engineering at the University of Victoria, and spent two co-op terms at the Royal Bank of Canada (RBC) in Toronto.</p>
          <p className="desktop-intro desktop-intro-reflection">I’m particularly interested in backend engineering, distributed systems, and figuring out how to make software more reliable. I still get excited when an idea in my head turns into something that actually works.</p>
          <p className="mobile-intro">I grew up in Delhi. I like learning how to make backend and distributed systems more reliable. I still get excited when an idea in my head turns into something that actually works.</p>
        </div>
        <div className="hero-actions">
          <div className="hero-links">
            <a className="solid-link" href="/resume.pdf" download="Mahir_Puri_Resume.pdf" aria-label="Download résumé PDF">Download résumé <span aria-hidden="true">→</span></a>
            <Link to="#experience">Experience</Link><Link to="#projects">Projects</Link>
          </div>
          <ContactLinks hero />
        </div>
      </section>

      <section className="experience" id="experience" tabIndex={-1} aria-labelledby="work-heading">
        <div className="wrap experience-layout">
          <div className="experience-lead">
            <p className="eyebrow editorial-label">Toronto · 2026</p>
            <h2 id="work-heading">My time at RBC</h2>
            <blockquote>“RBC taught me how important it is to understand whose problems you’re solving in the first place.”</blockquote>
          </div>
          <div className="roles">
            <article className="role">
              <p className="meta">September to December 2026</p><h3>Real-Time Payments Cloud</h3>
              <p className="role-label">Software Engineering Co-op</p>
              <p>I worked on payment validation and built a dashboard that cut failed-payment investigations from <strong>30 minutes to 9</strong>.</p>
              <Link className="detail-label" to="/experience/rbc-real-time-payments-cloud">Payments experience <span aria-hidden="true">→</span></Link>
            </article>
            <article className="role">
              <p className="meta">January to April 2026</p><h3>Global Security</h3>
              <p className="role-label">Software Engineer Co-op</p>
              <p>I helped bring together data from four security tools across <strong>500+ applications</strong>, contributing to <strong>$1.5M CAD</strong> in reduced pentesting vendor costs.</p>
              <Link className="detail-label" to="/experience/rbc-global-security-cyber-tech">Security experience <span aria-hidden="true">→</span></Link>
            </article>
            <p className="return">I’ve accepted an offer to return to RBC in <strong>Winter 2027</strong>, starting in January.</p>
          </div>
          <p className="rbc-recognition"><strong>2026 winner</strong><br />RBC Global Security Student Innovation Challenge<br /><Link className="detail-label" to="/experience#recognition">Recognition <span aria-hidden="true">→</span></Link></p>
        </div>
      </section>

      <section id="projects" tabIndex={-1} className="wrap section projects" aria-labelledby="projects-heading">
        <div className="section-head">
          <h2 id="projects-heading">Things I’ve built</h2>
          <div className="section-intro">
            <p>Some of my projects started with a question I wanted to answer for myself.</p>
            <div className="project-index-links">
              <Link className="detail-label" to="/projects">All projects <span aria-hidden="true">→</span></Link>
              <Link className="detail-label" to="/projects#open-source">Open source <span aria-hidden="true">→</span></Link>
            </div>
          </div>
        </div>
        <article className="project lead-project">
          <div><h3>BidForge</h3><p className="project-question">Can two bids spend the same last dollar?</p></div>
          <div className="project-answer">
            <p>I built an auction simulator in C++ and Go to see how simultaneous bids affect a shared budget.</p>
            <p className="result"><strong>97% less time</strong> matching campaigns in a local benchmark with 1,000 campaigns across 100 categories.</p>
            <Link className="detail-label case-link" to="/project/bidforge-ad-bidding-simulator">BidForge case study <span aria-hidden="true">→</span></Link>
          </div>
        </article>
        <article className="project lead-project second-project">
          <div><h3>SlowSearch</h3><p className="project-question">When is it worth asking a second server?</p></div>
          <div className="project-answer">
            <p>I used a Go gateway and C++ replicas to test when a backup request helps.</p>
            <p className="result"><strong>About 105 ms to 6.9 ms</strong> at p99 in a local test with a healthy backup and about 5% more upstream requests.</p>
            <Link className="detail-label case-link" to="/project/slowsearch">SlowSearch case study <span aria-hidden="true">→</span></Link>
          </div>
        </article>
        <div className="smaller-projects">
          <article className="project">
            <h3>RTPN</h3><p>Can a payment arrive twice and move the money only once? I built a simulator to find out.</p>
            <Link className="detail-label case-link" to="/project/rtpn-payments-network">RTPN case study <span aria-hidden="true">→</span></Link>
          </article>
          <article className="project">
            <h3>CartProof</h3><p>A tool I built to see why two ways of applying a discount can produce two different receipts.</p>
            <Link className="detail-label case-link" to="/project/cartproof">CartProof case study <span aria-hidden="true">→</span></Link>
          </article>
        </div>
        <div className="work-notes">
          <div id="open-source">
            <h3>Open source</h3>
            <p>I submitted fixes to <a href={openSource[0].url}>Guava #8753</a>, <a href={openSource[1].url}>Guava #8756</a>, and <a href={openSource[2].url}>ClusterFuzz #5544</a>.</p>
            <Link className="detail-label" to="/projects#open-source">Open-source contributions <span aria-hidden="true">→</span></Link>
          </div>
          <div id="education"><h3>Education</h3><p>University of Victoria<br />Bachelor of Software Engineering<br />Expected December 2028</p>
            <Link className="detail-label" to="/experience#education">Education and recognition <span aria-hidden="true">→</span></Link>
          </div>
        </div>
        {hash === '#skills' && <section className="legacy-notes" id="skills"><h3>Technical skills</h3>{skillGroups.map(({ title, items }) => <p key={title}><strong>{title}</strong> · {items.join(', ')}</p>)}</section>}
      </section>

      <section className="wrap section life" id="life" aria-labelledby="life-heading">
        <div className="section-head">
          <h2 id="life-heading">Delhi, Victoria, Toronto.</h2>
          <div className="section-intro">
            <p>Three different places, and each holds a little piece of who I am today.</p>
            <Link className="detail-label" to="/life">Read my story <span aria-hidden="true">→</span></Link>
          </div>
        </div>
        <div className="places">
          {cities.map(({ slug, name, photo, alt, preview }) => (
            <figure className={slug} key={slug}>
              <Link className="place-link" to={`/life/${slug}`}>
                <Photo name={photo} alt="" />
                <span className="place-name">{name}<span aria-hidden="true">→</span></span>
              </Link>
              <figcaption>{preview}<span className="sr-only"> {alt}.</span></figcaption>
            </figure>
          ))}
        </div>
        {hash === '#community' && <section className="legacy-notes" id="community"><h3>Community</h3>{community.map(({ title, description }) => <p key={title}><strong>{title}</strong> · {description}</p>)}</section>}
      </section>

      <section className="wrap section personal" aria-labelledby="personal-heading">
        <div className="interests">
          <h2 id="personal-heading">A few things that make me, me.</h2>
          <p>Cricket still feels like a little piece of home. I write poetry about people, memories, and things we tend to overlook.</p>
          <p>I play guitar for something calm and drums for the rhythm. I also enjoy chess, squash, swimming, and running.</p>
          <Link className="detail-label" to="/life#outside-engineering">Life outside engineering <span aria-hidden="true">→</span></Link>
        </div>
        <figure className="joy" id="meet-joy">
          <Photo name="joy" alt="Joy lying on the floor, tongue out" />
          <figcaption><h3>Meet Joy.</h3><p>{joyIntro}</p></figcaption>
        </figure>
      </section>

      <section className="wrap section journal" id="little-moments" aria-labelledby="journal-heading">
        <div className="journal-intro">
          <h2 id="journal-heading">Little moments.</h2>
          <p>Things I found beautiful enough to photograph.</p>
          <Link className="text-link" to={journalPath}>Explore my photo journal <span aria-hidden="true">→</span></Link>
        </div>
        <div className="journal-pair" id="journal-photos" tabIndex={-1}>
          <figure className="sunset"><Link to={`${journalPath}#waterfront`} aria-label="Waterfront sunset in Little moments"><Photo {...journalPreviews.waterfront} /></Link></figure>
          <figure className="night"><Link to={`${journalPath}#night`} aria-label="Night sky in Little moments"><Photo {...journalPreviews.night} /></Link></figure>
        </div>
      </section>
    </main>
  )
}
