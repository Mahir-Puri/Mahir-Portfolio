import { contactInfo } from '../data/content'

export default function Privacy() {

  return (
    <main className="story-page wrap" id="main" tabIndex={-1}>
      <header className="story-title">
        <h1>Privacy</h1>
        <p className="story-lead">I use Umami Cloud and Vercel Web Analytics to see which pages people visit.</p>
      </header>
      <div className="story-copy story-close">
        <p>A page view can include the page path, browser and device details, approximate location, and where you came from. The providers use request information to estimate visits. I strip query strings and fragments from the page address before sending it and send no custom analytics events for email or social links.</p>
        <p>For details on how the providers handle data, see the <a href="https://umami.is/privacy">Umami privacy policy</a> and <a href="https://vercel.com/docs/analytics/privacy-policy">Vercel’s Web Analytics privacy notice</a>.</p>
        <p>If you have a privacy question or request, you can <a href={`mailto:${contactInfo.email}`}>email me</a>.</p>
      </div>
    </main>
  )
}
