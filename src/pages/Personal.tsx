import { Link, NavLink, useParams } from 'react-router-dom'
import Photo, { type PhotoName } from '../components/Photo'
import PhotoAlbum from '../components/PhotoAlbum'
import { WorkLink, WorkNotFound } from '../components/ProfessionalPage'
import { cities, joyIntro, type City, type CitySlug } from '../data/personal'

type Picture = {
  name: PhotoName
  alt: string
  caption?: string
}

// Keep the captions with their photographs and reserve space before loading.
function StoryFigure({ name, alt, caption, className, sizes, eager }: Picture & {
  className?: string; sizes: string; eager?: boolean
}) {
  return (
    <figure className={className}>
      <Photo name={name} alt={alt} sizes={sizes} eager={eager} />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}

// Let readers move directly between chapters and the photo journal.
function StoryNav() {
  return (
    <nav className="story-nav" aria-label="Life chapters">
      <div className="story-nav-overview">
        <NavLink to="/life" end>My story</NavLink>
        <NavLink to="/life/little-moments">Little moments</NavLink>
      </div>
      <div className="story-nav-chapters">
        {cities.map(({ slug, name }) => <NavLink key={slug} to={`/life/${slug}`}>{name}</NavLink>)}
      </div>
    </nav>
  )
}

// Introduce Mahir with the casual portrait and a short route into the full story.
export function About() {
  return (
    <main className="story-page" id="main" tabIndex={-1}>
      <article>
        <header className="story-title wrap">
          <p className="eyebrow editorial-label">Life, so far.</p>
          <h1>About me.</h1>
          <p className="story-lead">My idea of a good weekend starts with no alarm. Give me something nice to eat, some music, and time for a walk. Sometimes I’ll work on a small project out of curiosity. Sometimes I’m happy doing absolutely nothing productive.</p>
        </header>
        <div className="sheet"><div className="wrap story-split about-layout">
        <StoryFigure className="about-photo" name="uvic-hoodie" alt="Mahir in a UVic Engineering hoodie, with computer monitors in the background" caption="My everyday student side." sizes="(max-width: 699px) min(84vw, 330px), 390px" eager />
        <div className="story-copy">
          <p>I’m Mahir Puri, a software engineering student at the University of Victoria. I loved mathematics growing up because I wanted to understand why the answers worked. I still like figuring things out, and there’s plenty left for me to learn.</p>
          <p>Cricket still feels like a piece of home. I write poetry about people, memories, and the little things we tend to miss. Guitar feels calm and expressive, and drums let me enjoy the rhythm. I like being able to enjoy music without having to be especially good at it.</p>
          <nav className="story-actions" aria-label="More about me">
            <WorkLink to="/life">Read my story</WorkLink>
            <WorkLink to="/experience#education">My education</WorkLink>
            <WorkLink to="/projects">My projects</WorkLink>
          </nav>
        </div>
        </div></div>
      </article>
    </main>
  )
}

// Give the main interests their own lines, alongside one brief introduction to Joy.
export function Life() {
  return (
    <main className="story-page" id="main" tabIndex={-1}>
      <header className="story-title wrap">
        <p className="eyebrow editorial-label">Life, so far.</p>
        <h1>My story.</h1>
        <p className="story-lead">Delhi, Victoria, and Toronto are three very different places, but each holds a little piece of who I am today.</p>
      </header>
      <div className="sheet"><div className="wrap">
      <div className="story-city-list">
        {cities.map(({ slug, name, subtitle, preview }) => (
          <section key={slug}>
            <h2><Link to={`/life/${slug}`}>{name} <span aria-hidden="true">→</span></Link></h2>
            <div><h3>{subtitle}</h3><p>{preview}</p></div>
          </section>
        ))}
      </div>
      <div className="story-split story-interlude">
        <section className="story-copy" id="outside-engineering">
          <h2>A few things that make me, me.</h2>
          <dl className="interests-list">
            <div><dt>Cricket</dt><dd>Cricket will always be a little piece of home for me. Growing up in India, it was something that brought people together. Even with university and work keeping me busy, my love for the game hasn’t changed.</dd></div>
            <div><dt>Poetry</dt><dd>I like writing about people, memories, and the little things we often overlook. Sometimes a few simple words can capture a feeling that a whole conversation couldn’t.</dd></div>
            <div><dt>Guitar and drums</dt><dd>I love the contrast between the two. Guitar feels calm and expressive. With drums, I get to enjoy the energy and rhythm. I like having something I don’t need to be especially good at to enjoy.</dd></div>
          </dl>
          <p>I also enjoy playing chess and squash, swimming, and running.</p>
        </section>
        <aside className="story-aside" id="meet-joy" aria-labelledby="story-joy">
          <h2 id="story-joy">Meet Joy.</h2>
          <p>{joyIntro}</p>
          <WorkLink to="/life/little-moments#joy">See Joy in Little moments</WorkLink>
        </aside>
      </div>
      <section className="story-copy story-close">
        <h2>What I’m looking forward to</h2>
        <p>I want to travel more, spend time with my family, and make new friends. I’d like to get better at guitar, write more poetry, and play more cricket. I’m especially grateful to my parents for the opportunities they’ve given me, and I hope I always stay curious and kind.</p>
      </section>
      <nav className="story-actions story-end" aria-label="Explore the portfolio">
        <WorkLink to="/life/delhi">Start with Delhi</WorkLink>
        <WorkLink to="/life/little-moments">Little moments</WorkLink>
        <WorkLink to="/experience">Professional experience</WorkLink>
      </nav>
      </div></div>
    </main>
  )
}

const mediumPhoto = '(max-width: 699px) calc(100vw - 36px), 450px'
const widePhoto = '(max-width: 700px) calc(100vw - 36px), (max-width: 1024px) 90vw, 1040px'

// Pair the childhood story with the cleared portrait and Delhi photographs.
function Delhi() {
  return (
    <>
      <div className="story-split">
        <section className="story-copy">
          <h2>After school</h2>
          <p>Growing up in Delhi, happiness was in the smallest things. I’d come home from school, throw my bag aside, and go play cricket. There was time to spend with my family and very little to worry about tomorrow.</p>
          <p>I was a curious kid. I loved mathematics and wanted to know why things worked. There wasn’t one particular moment that decided what I’d do. I just remember how happy I felt when I finally understood something that had seemed difficult at first.</p>
          <p>When I look at this photo, I smile. That little kid had no idea he’d move to another country, study engineering, or meet so many wonderful people.</p>
        </section>
        <StoryFigure className="childhood-figure" name="delhi" alt="Mahir smiling as a baby in an old photograph" caption="Before the résumés, the lines of code, and the big dreams, there was just a little kid from Delhi." sizes="(max-width: 699px) min(84vw, 320px), 325px" eager />
      </div>
      <section className="story-copy story-block">
        <h2>What I miss</h2>
        <p>I think what I miss most is how ordinary everything felt back then. I’m thousands of kilometres away now. I miss the food, the language, familiar streets, and being around family.</p>
      </section>
      <div className="delhi-spread">
        <StoryFigure name="delhi-arch" alt="A stone arch against an orange sky" sizes={mediumPhoto} />
        <StoryFigure name="delhi-train" alt="A train beneath an arched platform roof at sunset" sizes={mediumPhoto} />
        <StoryFigure name="delhi-tower" alt="A tall, lit stone tower against the night sky" sizes="(max-width: 699px) 57vw, 260px" />
      </div>
    </>
  )
}

// Use the campus and laptop images as distinct parts of the Victoria chapter.
function Victoria() {
  return (
    <>
      <div className="story-split victoria-opening">
        <section className="story-copy">
          <h2>Starting over in Canada</h2>
          <p>I wanted to experience a world beyond the one I’d grown up in. Leaving family, friends, and everything familiar was scary, but I was excited too. I chose UVic for its engineering program, co-op opportunities, and beautiful surroundings.</p>
          <p>After Delhi, Victoria felt so quiet. Those first few days were a strange mix of excitement and homesickness. I was beginning to figure out life on my own, and even the smallest decisions felt big.</p>
        </section>
        <StoryFigure className="campus-figure" name="victoria" alt="Deer on the campus lawn beneath a broad tree" caption="Seeing deer around campus felt so unusual after growing up in Delhi." sizes={mediumPhoto} eager />
        <section className="story-copy">
          <h2>When it started feeling like home</h2>
          <p>There wasn’t one particular day. Unfamiliar faces became familiar, conversations became friendships, and I got a routine of my own. I’ve learnt to trust myself a little more, and I’m grateful to the people who made being so far from family easier.</p>
        </section>
      </div>
      <section className="story-split story-block story-engineering">
        <div className="story-copy">
          <h2>Figuring things out</h2>
          <p>I liked that programming let me start with nothing but an idea. Behind every project are hours of learning, experimenting, making mistakes, and trying again. Sometimes it’s just me sitting with my laptop, trying to figure something out.</p>
          <WorkLink to="/projects">Things I’ve built</WorkLink>
        </div>
        <StoryFigure name="laptop" alt="Mahir sitting at a laptop in a UVic Engineering hoodie" sizes="(max-width: 699px) min(88vw, 380px), 400px" />
      </section>
    </>
  )
}

// Give the sunset room and connect the first co-op reflection to the work pages.
function Toronto() {
  return (
    <>
      <div className="story-copy toronto-opening">
        <p>After the quiet of Victoria, being surrounded by busy streets and people reminded me a little of Delhi. I liked meeting people from different backgrounds. I was also finding my feet at work.</p>
      </div>
      <StoryFigure className="toronto-panorama" name="toronto" alt="The Toronto skyline across the water at sunset" caption="A little reminder to appreciate where I am right now." sizes={widePhoto} eager />
      <section className="story-copy story-block">
        <h2>My first internship</h2>
        <p>Getting my first internship at the Royal Bank of Canada (RBC) meant a lot more to me than getting a job. As an international student still finding my feet, I was excited, nervous, and grateful someone was willing to take a chance on me.</p>
        <p>University taught me how to solve problems. RBC taught me how important it is to understand whose problems I’m solving. Seeing the reports I worked on make someone’s day a little easier stayed with me. Later, in payments, I saw how much small engineering decisions can matter.</p>
        <WorkLink to="/experience">Read about my co-ops</WorkLink>
      </section>
      <section className="story-copy story-block">
        <h2>The quieter moments</h2>
        <p>I’m often thinking about the next project or goal. Watching the skyline as the sun goes down makes me stop for a bit and enjoy things I once wished for. I want to remember these ordinary days too.</p>
      </section>
    </>
  )
}

const chapterContent: Record<CitySlug, () => JSX.Element> = { delhi: Delhi, victoria: Victoria, toronto: Toronto }

// Wrap each chapter in the same reading order and personal navigation.
function ChapterArticle({ city }: { city: City }) {
  const Chapter = chapterContent[city.slug]
  const next = cities[cities.findIndex(({ slug }) => slug === city.slug) + 1]
  return (
    <main className="story-page" id="main" tabIndex={-1}>
      <article>
        <header className="story-title wrap">
          <p className="eyebrow editorial-label">Life, so far.</p>
          <h1>{city.name}.</h1>
          <p className="story-lead">{city.subtitle}</p>
        </header>
        <div className="sheet"><div className="wrap">
        <StoryNav />
        <Chapter />
      <nav className="story-actions story-end" aria-label="Continue reading">
        <WorkLink to="/life">All chapters</WorkLink>
        <WorkLink to={next ? `/life/${next.slug}` : '/life/little-moments'}>{next?.name ?? 'Little moments'}</WorkLink>
      </nav>
      </div></div>
      </article>
    </main>
  )
}

// Keep invalid chapter URLs recoverable and supply chapter-specific page metadata.
export function CityChapter() {
  const { city: slug } = useParams()
  const city = cities.find((entry) => entry.slug === slug)
  return city ? <ChapterArticle city={city} /> : <WorkNotFound title="Chapter not found" to="/life" label="My story" />
}

// Display photographs in staggered spreads with only a few short captions.
export function LittleMoments() {
  return (
    <main className="story-page" id="main" tabIndex={-1}>
      <header className="story-title wrap">
        <p className="eyebrow editorial-label">Photo journal</p>
        <h1>Little moments.</h1>
        <p className="story-lead">Things I found beautiful enough to photograph, and a few ordinary things I wanted to remember.</p>
      </header>
      <div className="sheet"><div className="wrap">
      <StoryNav />
      <PhotoAlbum />
      <nav className="story-actions story-end" aria-label="Explore more">
        <WorkLink to="/life">My story</WorkLink>
        <WorkLink to="/">Homepage</WorkLink>
      </nav>
      </div></div>
    </main>
  )
}
