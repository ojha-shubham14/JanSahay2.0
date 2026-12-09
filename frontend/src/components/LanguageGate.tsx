import { LANGUAGE_NAMES } from '../i18n/dictionary'
import { useLanguage } from '../i18n/languageContext'
import { LANGUAGE_CODES } from '../i18n/types'

/**
 * Shown once per browser session, only on the landing route. Choosing a
 * language stores that code and nothing else.
 */
export function LanguageGate() {
  const { dict, setLanguage } = useLanguage()

  return (
    <div className="gate-wrap">
      <section
        className="gate card-3d"
        aria-labelledby="gate-heading"
      >
        <h2 className="gate__title" id="gate-heading">
          {dict.gate.title}
        </h2>
        <p className="gate__hint">{dict.gate.hint}</p>
        <div className="gate__options" role="group" aria-labelledby="gate-heading">
          {LANGUAGE_CODES.map((code) => (
            <button
              key={code}
              type="button"
              className="gate__option"
              lang={code}
              onClick={() => setLanguage(code)}
            >
              {LANGUAGE_NAMES[code]}
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}
