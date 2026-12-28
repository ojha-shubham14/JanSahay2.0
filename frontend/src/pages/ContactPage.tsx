import { BackButton } from '../components/BackButton'
import { CONTACT } from '../data/contact'

/**
 * Public contact page. Email is the only working contact method; the phone
 * number is a plain-text placeholder and there is no contact form or backend
 * submission endpoint.
 */
export function ContactPage() {
  return (
    <div className="info-page">
      <BackButton />
      <article className="info-page__article card-3d" lang="en">
        <header className="info-page__header">
          <p className="info-page__eyebrow">JanSahay</p>
          <h1>Contact us</h1>
          <p className="info-page__lead">
            Questions, corrections or feedback about this independent student
            mini-project? Email is the contact method available now.
          </p>
          <p className="info-page__disclaimer">
            Independent student project. Not a government website.
          </p>
        </header>

        <section className="info-page__section">
          <h2>Email</h2>
          <p className="contact-details__value">
            <a
              className="contact-details__email"
              href={`mailto:${CONTACT.email}`}
            >
              {CONTACT.email}
            </a>
          </p>
        </section>

        <section className="info-page__section">
          <h2>Phone</h2>
          <p className="contact-details__value">{CONTACT.phone}</p>
          <p className="info-page__note">
            No phone number has been added yet. This placeholder is plain text
            and is not an active phone link.
          </p>
        </section>

        <section className="info-page__section">
          <h2>Before you write</h2>
          <p className="info-warning">{CONTACT.warning}</p>
          <p>
            Please do not include Aadhaar, PAN, bank details or OTPs in an
            email to JanSahay.
          </p>
        </section>

        <section className="info-page__section">
          <h2>What this page does not offer</h2>
          <p>
            JanSahay has no contact form and no scheme submission endpoint. It
            does not process benefits or decide outcomes. For questions about a
            specific scheme, use the official source linked on that scheme
            page.
          </p>
        </section>
      </article>
    </div>
  )
}
