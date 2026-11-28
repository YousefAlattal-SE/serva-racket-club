/*
  The public site's header, footer and phone action bar, shared by Home and ClubPage.
  Markup follows the design kit (public/assets/system.css): header.nav, footer.closing,
  nav.actionbar. Links only; no data or auth logic.
*/
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { SERVA_CONTENT as C } from '../content'
import servaLogo from '../assets/serva-logo-mark.png'

export const MAP_URL = 'https://www.google.com/maps/search/?api=1&query=SERVA+Racket+Club+Othman+Naseef+Street+Dahyet+Al-Nakheel+Amman+Jordan'

export const SITE_NAV = [
  { id: 'courts', en: 'Courts', ar: 'الملاعب' },
  { id: 'rates', en: 'Prices', ar: 'الأسعار' },
  { id: 'matchmaking', en: 'Matches', ar: 'المباريات' },
  { id: 'visit', en: 'Visit', ar: 'الزيارة' },
  { id: 'questions', en: 'Contact', ar: 'تواصل' },
]

const say = (locale, value) => value?.[locale] ?? value?.en ?? value

export function Arrow() {
  return (
    <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
      <path className="m-arrow__stem" d="M1 6h8" />
      <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
    </svg>
  )
}

function ThemeGlyph({ dark }) {
  return dark ? (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z" /></svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="M20 14.7A8 8 0 0 1 9.3 4 8 8 0 1 0 20 14.7z" /></svg>
  )
}

function scrollHome() {
  // A Link to the current route does not reset scroll automatically.
  // Scroll to the top when the logo is clicked, including on the homepage itself.
  window.scrollTo({ top: 0, left: 0, behavior: 'smooth' })
}

export function Logo() {
  return (
    <Link className="nav__logo" to="/" onClick={scrollHome} aria-label="SERVA Racket Club home">
      <span className="logo-tile"><img src={servaLogo} alt="" /></span>SERVA
    </Link>
  )
}

/* base: '' on the home page (in-page anchors), '/' on the club pages (anchors on the home page) */
export function SiteHeader({ locale = 'en', base = '', theme, onLocale, onTheme }) {
  const en = locale === 'en'
  return (
    <header className="nav nav--split">
      <div className="wrap nav__bar">
        <a className="skip-link" href="#top">{en ? 'Skip to content' : 'انتقل إلى المحتوى'}</a>
        <nav className="nav__links" aria-label={en ? 'Main' : 'القائمة الرئيسية'}>
          {SITE_NAV.map((item) => <div className="nav__item" key={item.id}><a className="nav__link" href={`${base}#${item.id}`}>{say(locale, item)}</a></div>)}
        </nav>
        <Logo />
        <div className="nav__actions">
          {onLocale && <button type="button" className="btn btn--secondary nav__tool" onClick={onLocale} aria-label={en ? 'Switch to Arabic' : 'التبديل إلى الإنجليزية'}>{en ? 'AR' : 'EN'}</button>}
          {onTheme && <button type="button" className="btn btn--secondary nav__tool" onClick={onTheme} aria-label={en ? 'Switch colour scheme' : 'تبديل الألوان'}><ThemeGlyph dark={theme === 'dark'} /></button>}
          <Link className="btn btn--primary" to="/book">{en ? 'Book a court' : 'احجز ملعبًا'}</Link>
        </div>
        <button className="nav__toggle" type="button" aria-expanded="false" aria-label={en ? 'Menu' : 'القائمة'}>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
        </button>
      </div>
    </header>
  )
}

export function SiteFooter({ locale = 'en', base = '' }) {
  const en = locale === 'en'
  const bookLabel = en ? 'Book a court' : 'احجز ملعبًا'
  return (
    <footer className="footer closing" id="contact" aria-labelledby="close-h">
      <div className="wrap">
        <div className="closing__cta close--type ground-brand">
          <div className="section-head">
            <h2 id="close-h">{bookLabel}</h2>
            <p>{en ? 'Open every day until 2 AM.' : 'مفتوح يوميًا حتى 2 صباحًا.'}</p>
          </div>
          <Link className="btn btn--primary btn--xl btn--wide" to="/book">{bookLabel}<Arrow /></Link>
        </div>
        <div className="closing__links">
          <div className="grid">
            <div className="span-4 stack-4">
              <Logo />
              <p className="footer__lede">{en ? 'Padel, tennis and pickleball courts in Amman.' : 'ملاعب بادل وتنس وبيكلبول في عمّان.'}</p>
            </div>
            <div className="span-2 footer__col"><h3>{en ? 'Club' : 'النادي'}</h3><ul>{SITE_NAV.slice(0, 3).map((item) => <li key={item.id}><a href={`${base}#${item.id}`}>{say(locale, item)}</a></li>)}</ul></div>
            <div className="span-3 footer__col"><h3>{en ? 'Visit' : 'الزيارة'}</h3><ul><li><a href={MAP_URL} target="_blank" rel="noreferrer">{en ? 'Othman Naseef Street' : 'شارع عثمان نصيف'}</a></li><li><a href="tel:+962799086077">{C.contact.phone}</a></li></ul></div>
            <div className="span-3 footer__col"><h3>{en ? 'Account' : 'الحساب'}</h3><ul><li><Link to="/bookings">{en ? 'My bookings' : 'حجوزاتي'}</Link></li><li><Link to="/login">{en ? 'Log in' : 'تسجيل الدخول'}</Link></li></ul></div>
          </div>
          <div className="footer__legal">
            <span>&copy; {new Date().getFullYear()} SERVA Racket Club</span>
            <a href="https://servaclub.com" target="_blank" rel="noreferrer">{C.contact.website}</a>
          </div>
        </div>
      </div>
    </footer>
  )
}

export function ActionBar({ locale = 'en' }) {
  const en = locale === 'en'
  return createPortal(
    <nav className="actionbar" aria-label={en ? 'Quick actions' : 'إجراءات سريعة'}>
      <Link className="btn btn--primary" to="/book">{en ? 'Book a court' : 'احجز ملعبًا'}</Link>
    </nav>,
    document.body,
  )
}
