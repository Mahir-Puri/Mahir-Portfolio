import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import Band from '../components/Band'
import Photo, { type PhotoName } from '../components/Photo'
import { ContactLinks } from '../components/SiteFrame'
import { BackupLine, LastDollar, PacketPicture, PayOnce, TwoReceipts } from '../components/toys'
import { allProjects, community, education, openSource, recognitions, skillGroups } from '../data/content'
import { joyIntro } from '../data/personal'
import { journalPath } from '../data/photoJournal'
import { steerHome } from '../world/pilot'

// One stop on the flight. The photo is drawn by the particle world, or shown as an
// ordinary picture when the world is switched off.
function Chapter({ photo, alt, id, className = '', loud, length = 210, children }: {
  photo: PhotoName; alt: string; id?: string; className?: string; loud?: true | 'desktop'; length?: number; children: ReactNode
}) {
  return (
    <section className={`chapter ${className}`} data-photo={photo} id={id} tabIndex={id ? -1 : undefined} style={{ '--length': `${length}vh` } as React.CSSProperties}>
      <div className="chapter-view">
        <figure className="chapter-still"><Photo name={photo} alt={alt} sizes="(max-width: 700px) 90vw, 45vw" /></figure>
        <div className="words" data-loud={loud}>{children}</div>
      </div>
    </section>
  )
}

function Toy({ slug, name, question, tone, result, children, text }: {
  slug: string; name: string; question: string; tone: string; text: string; result: ReactNode; children: ReactNode
}) {
  return (
    <article className={`toy ${tone}`} id={slug} aria-labelledby={`${slug}-title`}>
      <div className="toy-inner">
        <div className="toy-words">
          <p className="toy-name">{name}</p>
          <h3 id={`${slug}-title`}>{question}</h3>
          <p>{text}</p>
          <p className="toy-result">{result}</p>
          <Link className="go" to={`/project/${slug}`}>Read the {name} case study</Link>
        </div>
        {children}
      </div>
    </article>
  )
}

const moments: { photo: PhotoName; alt: string }[] = [
  { photo: 'snow', alt: 'A small figure in a red jacket on a bright snowy slope' },
  { photo: 'plane', alt: 'A small plane above the skyline and water at dusk' },
  { photo: 'delhi-tower', alt: 'A tall, lit stone tower against the night sky' },
  { photo: 'mirror', alt: 'Mahir taking a mirror selfie in a dark coat' },
]

function Moments() {
  const [index, setIndex] = useState(0)
  return (
    <Chapter {...moments[index]} id="little-moments" className={`moments moment-${moments[index].photo}`} length={170}>
      <h2>Little moments.</h2>
      <p>Things I found beautiful enough to photograph.</p>
      <p className="actions">
        <button type="button" className="press" onClick={() => setIndex((index + 1) % moments.length)}>Next photo</button>
        <Link className="go" to={journalPath}>Open the photo journal</Link>
      </p>
      <p className="sr-only" aria-live="polite">{moments[index].alt}</p>
    </Chapter>
  )
}

const shownAsToys = ['bidforge-ad-bidding-simulator', 'slowsearch', 'rtpn-payments-network', 'cartproof', 'marmotsat-ground-station-backend']

// Fly through Mahir's photos from today back to Delhi, and forward again to Toronto.
export default function Home() {
  const page = useRef<HTMLDivElement>(null)
  useEffect(() => steerHome(page.current!), [])

  return (
    <div className="home" ref={page}>
      <p className="giant giant-name" aria-hidden="true"><span>Mahir</span><span>Puri</span></p>
      <p className="giant giant-close" aria-hidden="true"><span>Life,</span><span>so far.</span></p>
      <main id="main" tabIndex={-1}>
        <Chapter photo="mahir" alt="Mahir Puri wearing a light blazer and tie outdoors" id="about" className="opening" loud="desktop" length={190}>
          <h1 className="sr-only">Mahir Puri</h1>
          <div className="opening-side">
            <p className="opening-intro">I grew up in Delhi, study software engineering at the University of Victoria, and spent two co-op terms at the Royal Bank of Canada (RBC) in Toronto.</p>
            <p className="actions">
              <a className="press" href="/resume.pdf" download="Mahir_Puri_Resume.pdf">Download résumé</a>
              <Link className="go" to="#projects">Skip to the projects</Link>
            </p>
          </div>
          <p className="opening-rewind">Scroll to rewind my life.<span aria-hidden="true" /></p>
        </Chapter>

        <Chapter photo="delhi" alt="Mahir smiling as a baby in an old photograph" className="dark-ink">
          <h2 className="quote">Before the résumés, the lines of code, and the big dreams, there was just a little kid from Delhi.</h2>
        </Chapter>

        <Chapter photo="delhi-arch" alt="A stone arch against an orange sky" id="life" className="dark-ink" length={300}>
          <h2 className="place">Delhi <span lang="hi">दिल्ली</span></h2>
          <p>I’d come home from school, throw my bag aside, and go play cricket. There was time to spend with my family and very little to worry about tomorrow.</p>
          <Link className="go" to="/life/delhi">Growing up in Delhi</Link>
        </Chapter>

        <Chapter photo="delhi-train" alt="A train beneath an arched platform roof at sunset" className="low" length={300}>
          <h2 className="quote">I wanted to experience a world beyond the one I’d grown up in.</h2>
        </Chapter>

        <Chapter photo="night" alt="A dark, starry sky with a warm glow above the horizon" className="middle" length={260}>
          <h2 className="quote">Leaving family, friends, and everything familiar was scary, but I was excited too.</h2>
        </Chapter>

        <Chapter photo="victoria" alt="Deer on the campus lawn beneath a broad tree" className="dark-ink" length={240}>
          <h2 className="place">Victoria</h2>
          <p>After Delhi, Victoria felt so quiet. Then unfamiliar faces became familiar, conversations became friendships, and I got a routine of my own.</p>
          <Link className="go" to="/life/victoria">Finding a home at UVic</Link>
        </Chapter>

        <Chapter photo="laptop" alt="Mahir sitting at a laptop in a UVic Engineering hoodie" className="dark-ink">
          <h2 className="quote">I liked that programming let me start with nothing but an idea.</h2>
        </Chapter>

        <div className="solid" data-solid id="projects" tabIndex={-1}>
          <header className="work-open">
            <h2>Things I’ve built</h2>
            <p>Most of them started with a question I wanted to answer for myself. So here are the questions. Each one has a small working model you can play with, and the measured numbers come from the real project.</p>
          </header>

          <Toy slug="bidforge-ad-bidding-simulator" name="BidForge" tone="toy-gold" question="Can two ads spend the same last dollar?"
            text="Two bids come in at once. Each one fits the remaining budget on its own. Together they cost too much. I built an auction in C++ and Go to find out."
            result={<><strong>97% less time</strong> matching campaigns with a category index, in a local test with 1,000 campaigns across 100 categories.</>}>
            <LastDollar />
          </Toy>
          <Toy slug="slowsearch" name="SlowSearch" tone="toy-navy" question="When is it worth asking a second server?"
            text="One search in twenty hits a slow server. Drag the line to choose how long to wait before asking another one."
            result={<><strong>105 ms to 6.9 ms</strong> for the slowest 1% in my real test, for about 5% more requests.</>}>
            <BackupLine />
          </Toy>
          <Toy slug="rtpn-payments-network" name="RTPN" tone="toy-sky" question="A payment can arrive twice. Can the money move once?"
            text="Banks retry transfers while the first one is still going through. I built a payments network in Java and Kafka where every payment carries its own key."
            result={<><strong>Every test run balanced</strong>, with several simulated banks sending transfers at once.</>}>
            <PayOnce />
          </Toy>
          <Toy slug="cartproof" name="CartProof" tone="toy-coral" question="Same hoodie, same beanie. Why is one receipt $20 higher?"
            text="25% off hoodies, plus $20 off orders of $100. The answer depends on when the store checks the $100. CartProof finds the smallest cart where it matters."
            result={<><strong>27 tests, 367 checks</strong> for rounding, minimum spend and interrupted searches.</>}>
            <TwoReceipts />
          </Toy>
          <Toy slug="marmotsat-ground-station-backend" name="MARMOTSat" tone="toy-night" question="How do you read a photo that arrives in the wrong order?"
            text="A satellite picture comes down in pieces, late, doubled or out of order. I wrote the ground station software that puts them back for the UVic satellite team. This demo uses one of my own photos."
            result={<><strong>50% fewer regressions</strong> after I expanded the packet tests.</>}>
            <PacketPicture />
          </Toy>

          <div className="also">
            <section aria-labelledby="also-projects">
              <h2 id="also-projects">Also on the bench</h2>
              <ul className="rows">
                {allProjects.filter(({ slug }) => !shownAsToys.includes(slug)).map(({ slug, title, oneLiner }) => (
                  <li key={slug}><Link to={`/project/${slug}`}><strong>{title.split(':')[0]}</strong><span>{oneLiner}</span></Link></li>
                ))}
              </ul>
              <Link className="go" to="/projects">All projects</Link>
            </section>
            <section id="open-source" tabIndex={-1} aria-labelledby="open-heading">
              <h2 id="open-heading">Fixes for other people’s code</h2>
              <ul className="rows">
                {openSource.map(({ number, project, title, url }) => (
                  <li key={number}><a href={url} target="_blank" rel="noopener noreferrer"><strong>{project} #{number}</strong><span>{title}</span></a></li>
                ))}
              </ul>
            </section>
            <section className="facts" aria-label="Skills, education and community">
              <div id="skills" tabIndex={-1}>
                <h3>Skills</h3>
                {skillGroups.map(({ title, items }) => <p key={title}><strong>{title}</strong><br />{items.join(', ')}</p>)}
              </div>
              <div id="education" tabIndex={-1}>
                <h3>Education</h3>
                <p><strong>{education.school}</strong><br />{education.degree}<br />Expected December 2028</p>
                {recognitions.slice(1).map(({ title, org, year }) => <p key={title}><strong>{title}</strong><br />{org}, {year}</p>)}
              </div>
              <div id="community" tabIndex={-1}>
                <h3>Community</h3>
                {community.map(({ title, description }) => <p key={title}><strong>{title}</strong><br />{description}</p>)}
              </div>
            </section>
          </div>
        </div>

        <Chapter photo="toronto" alt="The Toronto waterfront skyline at sunset" className="high" length={240}>
          <h2 className="place">Toronto</h2>
          <p>After the quiet of Victoria, being surrounded by busy streets and people reminded me a little of Delhi.</p>
          <Link className="go" to="/life/toronto">My first co-ops</Link>
        </Chapter>

        <Chapter photo="fog" alt="A tower disappearing into fog" id="experience" className="dark-ink rbc" length={200}>
          <h2>Two co-ops at RBC</h2>
          <p className="rbc-lead">RBC taught me how important it is to understand whose problems I’m solving.</p>
          <div className="roles">
            <article>
              <p className="number">30 → 9 min</p>
              <h3>Real-Time Payments Cloud</h3>
              <p className="when">September to December 2026</p>
              <p>I built the dashboard the payments team uses to investigate failed transfers. Each investigation went from 30 minutes to 9.</p>
              <Link className="go" to="/experience/rbc-real-time-payments-cloud">Payments co-op</Link>
            </article>
            <article>
              <p className="number">$1.5M CAD</p>
              <h3>Global Security</h3>
              <p className="when">January to April 2026</p>
              <p>I brought security data for 500+ apps into one dataset, which helped RBC save on external testing. I also won its 2026 student innovation challenge.</p>
              <Link className="go" to="/experience/rbc-global-security-cyber-tech">Security co-op</Link>
            </article>
          </div>
          <p className="return">I’m going back in January for Winter 2027.</p>
        </Chapter>

        <Chapter photo="joy" alt="Joy lying on the floor, tongue out" id="meet-joy" className="dark-ink" length={190}>
          <h2 className="place">Meet Joy.</h2>
          <p>{joyIntro}</p>
          <p className="hint">Go on, ruffle Joy’s fur.</p>
        </Chapter>

        <Chapter photo="waterfront" alt="A tree beside a waterfront path at sunset" id="music" className="music" loud length={190}>
          <h2><span>Guitar for something calm.</span> <span>Drums for the rhythm.</span></h2>
          <p>I like having something I don’t need to be especially good at to enjoy. Neither do you: strum the strings, hit the drums, watch the water.</p>
          <Band />
        </Chapter>

        <Moments />

        <Chapter photo="mahir" alt="Mahir Puri wearing a light blazer and tie outdoors" id="contact" className="closing" loud="desktop" length={130}>
          <div className="closing-words">
            <h2>Thanks for stopping by.</h2>
            <p>I’d love to hear from you.</p>
          </div>
          <ContactLinks />
        </Chapter>
      </main>
    </div>
  )
}
