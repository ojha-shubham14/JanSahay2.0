import { BackButton } from '../components/BackButton'
import { Link } from '../components/Link'

/** Terms and Conditions for the independent student mini-project. */
export function TermsPage() {
  return (
    <div className="info-page">
      <BackButton />
      <article className="info-page__article card-3d" lang="en">
        <header className="info-page__header">
          <p className="info-page__eyebrow">JanSahay</p>
          <h1>Terms and Conditions</h1>
          <p className="info-page__lead">
            The rules for using the JanSahay web app and API.
          </p>
          <p className="info-page__disclaimer">
            Independent student project. Not a government website.
          </p>
        </header>

        <section className="info-page__section">
          <h2>Using JanSahay</h2>
          <p>
            By using the site, you agree to these terms. If you do not agree,
            do not use the site.
          </p>
        </section>

        <section className="info-page__section">
          <h2>Informational purpose only</h2>
          <p>
            JanSahay helps you explore recorded information about government
            financial assistance schemes. It is informational only and is not
            legal, financial or professional advice.
          </p>
        </section>

        <section className="info-page__section">
          <h2>Draft scheme information</h2>
          <p>
            All recorded schemes are marked draft. Scheme details, rules,
            amounts, documents and links can be incomplete, out of date or
            incorrect. Always check the official source linked on the scheme
            page before relying on any information.
          </p>
          <p>
            JanSahay does not approve or guarantee any benefit. A match only
            means your answers fit the recorded draft rules for that scheme.
            Final decisions rest with the implementing authority.
          </p>
        </section>

        <section className="info-page__section">
          <h2>Bank finder</h2>
          <p>
            Nearby branch results use OpenStreetMap data together with bank
            lists recorded in this project. Results may be incomplete,
            inaccurate or out of date. Check branch details with the bank
            before travelling. Directions links open third-party map services.
          </p>
        </section>

        <section className="info-page__section">
          <h2>External links and services</h2>
          <p>
            JanSahay links to official scheme sources and third-party services,
            and loads web fonts from Google Fonts. The project does not control
            third-party sites or services and is not responsible for their
            content, availability or privacy practices.
          </p>
        </section>

        <section className="info-page__section">
          <h2>Acceptable use</h2>
          <p>
            Do not misuse the site or API, attempt to disrupt or overload it,
            or send another person&apos;s sensitive identifiers. Do not send
            Aadhaar, PAN, bank details or OTPs through JanSahay&apos;s email
            address. Access may be limited to protect the service.
          </p>
        </section>

        <section className="info-page__section">
          <h2>Intellectual property</h2>
          <p>
            The JanSahay interface and project code are part of an independent
            student mini-project. Scheme names, documents, logos and external
            source materials belong to their respective owners and are
            referenced for information only.
          </p>
        </section>

        <section className="info-page__section">
          <h2>Disclaimer and limitation of liability</h2>
          <p>
            JanSahay is provided on an &quot;as is&quot; and &quot;as
            available&quot; basis without warranties of any kind, to the extent
            permitted by law. The project is not liable for any loss or damage
            arising from use of, or reliance on, the site or its information,
            to the extent permitted by law.
          </p>
        </section>

        <section className="info-page__section">
          <h2>Changes to these terms</h2>
          <p>
            These terms may be updated as the project changes. The current
            version will be posted on this page.
          </p>
        </section>

        <section className="info-page__section">
          <h2>Contact</h2>
          <p>
            Questions about these terms can be sent through the{' '}
            <Link to="/contact">Contact us</Link> page.
          </p>
        </section>
      </article>
    </div>
  )
}
