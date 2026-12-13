'use client'

import { useTranslation } from '@payloadcms/ui'

const languages = [
  { code: 'fa', label: 'فارسی', short: 'فا' },
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'ar', label: 'العربية', short: 'عر' },
] as const

export function AdminLanguageSwitcher() {
  const { i18n, switchLanguage } = useTranslation()
  const active = i18n.language

  return (
    <div className="tbm-admin-language" aria-label="Admin interface language">
      <span className="tbm-admin-language__caption">
        {active === 'fa' ? 'زبان پنل' : active === 'ar' ? 'لغة اللوحة' : 'Admin language'}
      </span>
      <div className="tbm-admin-language__options">
        {languages.map((language) => {
          const selected = active === language.code
          return (
            <button
              key={language.code}
              type="button"
              aria-pressed={selected}
              className={selected ? 'tbm-admin-language__option is-active' : 'tbm-admin-language__option'}
              onClick={() => void switchLanguage?.(language.code)}
              title={language.label}
            >
              {language.short}
            </button>
          )
        })}
      </div>
    </div>
  )
}

// Payload's import map loads this component through its default export when it
// is registered in `admin.components` (for example `beforeNavLinks`).
export default AdminLanguageSwitcher
