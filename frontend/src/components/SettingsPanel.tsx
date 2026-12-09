import { useLanguageOrDefault } from '../i18n/languageContext'
import { LANGUAGE_NAMES } from '../i18n/dictionary'
import { isLanguageCode, LANGUAGE_CODES } from '../i18n/types'

import { ThemeSwitcher } from './ThemeSwitcher'
import { CloseIcon } from './icons'

interface SettingsPanelProps {
  id: string
  onClose: () => void
}

/**
 * Settings disclosure: the existing theme control plus a language select.
 * Changing the language calls the same setLanguage the gate uses, so
 * sessionStorage still holds only "jansahay.lang".
 */
export function SettingsPanel({ id, onClose }: SettingsPanelProps) {
  const { dict, language, setLanguage } = useLanguageOrDefault()

  return (
    <div
      id={id}
      className="popup header__panel header__panel--settings"
      aria-labelledby="settings-heading"
    >
      <h2 className="header__panel-title" id="settings-heading">
        {dict.menu.settings}
      </h2>

      <div className="header__settings-group">
        <ThemeSwitcher />
      </div>

      <div className="header__settings-group">
        <label className="header__label" htmlFor={`${id}-language`}>
          {dict.menu.language}
        </label>
        <select
          id={`${id}-language`}
          className="header__select"
          value={language}
          onChange={(event) => {
            const value = event.target.value
            if (isLanguageCode(value)) {
              setLanguage(value)
            }
          }}
        >
          {LANGUAGE_CODES.map((code) => (
            <option key={code} value={code} lang={code}>
              {LANGUAGE_NAMES[code]}
            </option>
          ))}
        </select>
      </div>

      <button type="button" className="header__close" onClick={onClose}>
        <CloseIcon />
        <span>{dict.menu.close}</span>
      </button>
    </div>
  )
}
