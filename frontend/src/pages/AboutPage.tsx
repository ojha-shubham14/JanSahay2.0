import { BackButton } from '../components/BackButton'
import { Link } from '../components/Link'

/** About JanSahay, limited to facts verified in the project. */
export function AboutPage() {
  return (
    <div className="info-page">
      <BackButton />
      <article className="info-page__article card-3d" lang="en">
        <header className="info-page__header">
          <p className="info-page__eyebrow">JanSahay</p>
          <h1>About JanSahay</h1>
          <p className="info-page__lead">
            A need-first way to explore recorded government financial
            assistance schemes.
          </p>
          <p className="info-page__disclaimer">
            Independent student project. Not a government website.
          </p>
        </header>

        <section className="info-page__section">
          <h2>What this project is</h2>
          <p>
            JanSahay helps people explore government financial assistance
            schemes by need, using recorded scheme information and a short set
            of optional questions.
          </p>
        </section>

        <section className="info-page__section">
          <h2>How matching works</h2>
          <p>
            Scheme information is recorded from official sources as a draft
            dataset. The comparison is made only by a pure-Python rule engine
            that checks recorded rules against the answers you choose to give.
            It does not use an AI model or language model to decide a match.
          </p>
          <p>
            When a missing answer leaves a rule unclear, the result shows
            &quot;More information needed&quot; instead of a match. All
            recorded schemes are marked draft, so always check the official
            source on the scheme page.
          </p>
        </section>

        <section className="info-page__section">
          <h2>What JanSahay does not do</h2>
          <p>
            JanSahay does not approve benefits, guarantee outcomes or submit
            scheme forms. It does not create accounts, save your match answers
            or provide a contact form. It does not replace official scheme
            pages or government offices.
          </p>
        </section>

        <section className="info-page__section">
          <h2>Nearby bank finder</h2>
          <p>
            On scheme pages, an optional bank finder can look for nearby
            branches of banks on the recorded scheme list using OpenStreetMap
            Overpass data. It asks your browser for location only when you
            start a search, and JanSahay does not save or log your coordinates.
          </p>
        </section>

        <section className="info-page__section">
          <h2>Languages and themes</h2>
          <p>
            The interface is available in English, Hindi, Kannada, Tamil and
            Telugu. Scheme names, rules and sources stay in English as
            recorded. You can choose Light, Evening or Dark in Settings.
          </p>
        </section>

        <section className="info-page__section">
          <h2>Current scope</h2>
          <p>
            This is an early student project focused on government financial
            assistance schemes. Recycling and civic-issue features are not
            available yet. Match results are only as reliable as the draft data
            and rules recorded.
          </p>
        </section>

        <section className="info-page__section">
          <h2>Contact and feedback</h2>
          <p>
            Read the <Link to="/#faqs">FAQs</Link> for common questions, or
            visit <Link to="/contact">Contact us</Link> to send corrections or
            feedback.
          </p>
        </section>
      </article>
    </div>
  )
}
