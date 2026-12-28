import { BackButton } from '../components/BackButton'
import { Link } from '../components/Link'

/**
 * Privacy Policy. Facts here mirror the code: no accounts, no analytics, no
 * tracking cookies, only the theme and language preferences in browser
 * storage, answers kept in tab memory and sent in request bodies, and
 * coordinates used only for an explicit bank search.
 */
export function PrivacyPage() {
  return (
    <div className="info-page">
      <BackButton />
      <article className="info-page__article card-3d" lang="en">
        <header className="info-page__header">
          <p className="info-page__eyebrow">JanSahay</p>
          <h1>Privacy Policy</h1>
          <p className="info-page__lead">
            How this independent student mini-project handles information when
            you use the JanSahay web app and API.
          </p>
          <p className="info-page__disclaimer">
            Independent student project. Not a government website.
          </p>
        </header>

        <section className="info-page__section">
          <h2>Overview</h2>
          <p>
            JanSahay does not sell personal data, does not create user
            accounts, and does not include advertising or analytics tools.
          </p>
        </section>

        <section className="info-page__section">
          <h2>Answers you enter</h2>
          <p>
            Answers you type or select for the scheme comparison stay in the
            browser tab&apos;s memory while you use the page. When you run a
            comparison, those answers are sent in the request body to the
            JanSahay API so the recorded draft rules can be compared with them.
          </p>
          <p>
            JanSahay does not save your answers in an account, profile or
            database. The API does not log request bodies, so answers are not
            written to application logs.
          </p>
        </section>

        <section className="info-page__section">
          <h2>Browser storage</h2>
          <p>
            JanSahay stores two preferences in your browser:{' '}
            <code>jansahay.theme</code> in localStorage for the Light, Evening
            or Dark theme you choose, and <code>jansahay.lang</code> in
            sessionStorage for the interface language you choose. The theme
            stays until you clear site data; the language stays for the browser
            session.
          </p>
          <p>
            The app does not set cookies of its own for accounts, analytics or
            tracking.
          </p>
        </section>

        <section className="info-page__section">
          <h2>Location and nearby bank search</h2>
          <p>
            The bank finder asks your browser for location only when you choose
            the bank search button. If you allow it, your browser shares
            coordinates with the page, and the page sends them in the request
            body to the JanSahay API for that search.
          </p>
          <p>
            The API uses the coordinates to query OpenStreetMap Overpass
            services for nearby branches of banks on the recorded scheme list.
            Those third-party services receive the search query and handle it
            under their own policies. Coordinates are not saved or logged by
            JanSahay.
          </p>
        </section>

        <section className="info-page__section">
          <h2>Google Fonts and external links</h2>
          <p>
            To display its typefaces, this site requests stylesheets and font
            files from Google Fonts (fonts.googleapis.com and
            fonts.gstatic.com). Those requests send standard browser
            information, such as your IP address and user agent, to Google.
            JanSahay does not control how Google handles that information.
          </p>
          <p>
            Links to official scheme sources and map or directions services
            open third-party websites. Their own policies apply.
          </p>
        </section>

        <section className="info-page__section">
          <h2>Request logs</h2>
          <p>
            When the site or API is running, the hosting platform and web server
            may record standard technical logs such as IP address, time,
            requested path, response status and browser request headers.
            JanSahay application code does not log answers, coordinates or
            request bodies.
          </p>
        </section>

        <section className="info-page__section">
          <h2>Your choices</h2>
          <p>
            Because there are no accounts, there is no profile to delete. You
            can clear saved preferences by clearing site data in your browser
            or closing the browser tab. You can decline or revoke location
            permission in your browser at any time; the bank finder will not
            work without location.
          </p>
        </section>

        <section className="info-page__section">
          <h2>Contact</h2>
          <p>
            Questions about this policy can be sent through the{' '}
            <Link to="/contact">Contact us</Link> page.
          </p>
        </section>
      </article>
    </div>
  )
}
