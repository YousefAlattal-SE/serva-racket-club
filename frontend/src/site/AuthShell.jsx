import { Link } from 'react-router-dom'
import { SERVA_CONTENT as C } from '../content'
import { Logo } from './SiteChrome'
import { pick, usePreferences } from './preferences'
import Icon from '../ui/Icon'
import './auth.css'

/*
  Shared frame for Log in and Create account: the courts under lights on one side, the
  form on the other, with a way back to the site and the language/scheme switches.
  Layout only; each page keeps its own form and submit logic.
*/
const COPY = {
  back: { en: 'Back to the site', ar: 'العودة إلى الموقع' },
  lang: { en: 'العربية', ar: 'English' },
  langLabel: { en: 'Switch to Arabic', ar: 'Switch to English' },
  night: { en: 'Switch to night colours', ar: 'التبديل إلى الألوان الليلية' },
  day: { en: 'Switch to day colours', ar: 'التبديل إلى الألوان النهارية' },
  caption: { en: 'Seven floodlit courts, open daily until 2 AM.', ar: 'سبعة ملاعب مضاءة، مفتوحة يوميًا حتى 2 صباحًا.' },
  alt: { en: 'Padel courts three and four at SERVA', ar: 'ملعبا البادل 3 و4 في سيرفا' },
}

export default function AuthShell({ children }) {
  const { locale, theme, toggleLocale, toggleTheme } = usePreferences()
  return (
    <div className="auth-shell">
      <aside className="auth-shell__photo">
        <img src={C.courts[0].image} alt={pick(locale, COPY.alt)} width="1179" height="1570" />
        <p className="auth-shell__caption">{pick(locale, COPY.caption)}</p>
      </aside>
      <div className="auth-shell__side">
        <div className="auth-shell__top">
          <Logo />
          <div className="auth-shell__prefs">
            <button type="button" className="btn btn--ghost btn--sm" onClick={toggleLocale} aria-label={pick(locale, COPY.langLabel)} lang={locale === 'en' ? 'ar' : 'en'}>{pick(locale, COPY.lang)}</button>
            <button type="button" className="btn btn--ghost btn--sm btn--icon" onClick={toggleTheme} aria-label={pick(locale, theme === 'dark' ? COPY.day : COPY.night)}><Icon name={theme === 'dark' ? 'sun' : 'moon'} /></button>
          </div>
        </div>
        <main id="main" className="auth-shell__main">{children}</main>
        <Link className="auth-shell__back link" to="/"><Icon name="arrow" className="auth-shell__back-icon" />{pick(locale, COPY.back)}</Link>
      </div>
    </div>
  )
}
