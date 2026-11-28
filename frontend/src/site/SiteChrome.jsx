/*
  The one header, mobile menu sheet and footer for every public and member screen.
  Links and preferences only: auth state is read (to show "My bookings" or "Log in") and
  logout calls the existing AuthContext function; nothing else about auth changes here.
*/
import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { SERVA_CONTENT as C } from '../content'
import { useAuth } from '../auth'
import { pick, usePreferences } from './preferences'
import Icon from '../ui/Icon'
import servaLogo from '../assets/serva-logo-mark.png'
import './site.css'

export const MAP_URL = 'https://www.google.com/maps/search/?api=1&query=SERVA+Racket+Club+Othman+Naseef+Street+Dahyet+Al-Nakheel+Amman+Jordan'
export const PHONE_HREF = 'tel:+962799086077'
export const WHATSAPP_HREF = `https://wa.me/962${C.contact.whatsapp.slice(1)}`

export const SITE_NAV = [
  { to: '/courts', en: 'Courts', ar: 'الملاعب' },
  { to: '/pricing', en: 'Pricing', ar: 'الأسعار' },
  { to: '/matchmaking', en: 'Matches', ar: 'المباريات' },
  { to: '/membership', en: 'Membership', ar: 'العضوية' },
  { to: '/contact', en: 'Visit', ar: 'الزيارة' },
]

const COPY = {
  skip: { en: 'Skip to content', ar: 'انتقل إلى المحتوى' },
  main: { en: 'Main', ar: 'القائمة الرئيسية' },
  home: { en: 'SERVA Racket Club, home', ar: 'نادي سيرفا، الصفحة الرئيسية' },
  book: { en: 'Book a court', ar: 'احجز ملعبًا' },
  menu: { en: 'Open menu', ar: 'فتح القائمة' },
  close: { en: 'Close menu', ar: 'إغلاق القائمة' },
  lang: { en: 'العربية', ar: 'English' },
  langLabel: { en: 'Switch to Arabic', ar: 'Switch to English' },
  themeToNight: { en: 'Switch to night colours', ar: 'التبديل إلى الألوان الليلية' },
  themeToDay: { en: 'Switch to day colours', ar: 'التبديل إلى الألوان النهارية' },
  myBookings: { en: 'My bookings', ar: 'حجوزاتي' },
  myMatches: { en: 'My matches', ar: 'مبارياتي' },
  login: { en: 'Log in', ar: 'تسجيل الدخول' },
  register: { en: 'Create an account', ar: 'إنشاء حساب' },
  logout: { en: 'Log out', ar: 'تسجيل الخروج' },
}

/* Mirrored in RTL by Icon's .flip-rtl. Kept as a named export for older imports. */
export function Arrow() {
  return <Icon name="arrow" className="btn__arrow" />
}

export function Logo({ onNavigate }) {
  const { locale } = usePreferences()
  return (
    <Link
      className="logo"
      to="/"
      aria-label={pick(locale, COPY.home)}
      onClick={() => { window.scrollTo({ top: 0 }); onNavigate?.() }}
    >
      <img className="logo__mark" src={servaLogo} alt="" width="36" height="36" />
      <span className="logo__word">SERVA</span>
    </Link>
  )
}

function Preferences({ compact = false }) {
  const { locale, theme, toggleLocale, toggleTheme } = usePreferences()
  return (
    <div className={`prefs${compact ? ' prefs--compact' : ''}`}>
      <button type="button" className="btn btn--ghost btn--sm prefs__lang" onClick={toggleLocale} aria-label={pick(locale, COPY.langLabel)} lang={locale === 'en' ? 'ar' : 'en'}>
        {pick(locale, COPY.lang)}
      </button>
      <button type="button" className="btn btn--ghost btn--sm btn--icon" onClick={toggleTheme} aria-label={pick(locale, theme === 'dark' ? COPY.themeToDay : COPY.themeToNight)}>
        <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
      </button>
    </div>
  )
}

function MenuSheet({ open, onClose, returnFocusRef }) {
  const { locale, isArabic } = usePreferences()
  const { user, logout } = useAuth()
  const reduce = useReducedMotion()
  const closeRef = useRef(null)
  const panelRef = useRef(null)
  const titleId = useId()

  useEffect(() => {
    if (!open) return undefined
    const returnTo = returnFocusRef.current
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    const raf = requestAnimationFrame(() => closeRef.current?.focus())
    const onKey = (event) => {
      if (event.key === 'Escape') { onClose(); return }
      if (event.key !== 'Tab' || !panelRef.current) return
      const focusable = panelRef.current.querySelectorAll('a[href], button:not([disabled])')
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      cancelAnimationFrame(raf)
      document.body.style.overflow = overflow
      document.removeEventListener('keydown', onKey)
      returnTo?.focus()
    }
  }, [open, onClose, returnFocusRef])

  // The sheet enters from the side the menu button sits on: inline-end.
  const off = isArabic ? '-100%' : '100%'
  const panelMotion = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.18 } }
    : {
        initial: { transform: `translateX(${off})` },
        animate: { transform: 'translateX(0%)', transition: { duration: 0.42, ease: [0.32, 0.72, 0, 1] } },
        exit: { transform: `translateX(${off})`, transition: { duration: 0.26, ease: [0.32, 0.72, 0, 1] } },
      }

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="sheet-root" key="menu">
          <motion.div
            className="sheet-backdrop"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.24, ease: [0.23, 1, 0.32, 1] } }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
          />
          <motion.div ref={panelRef} className="sheet" role="dialog" aria-modal="true" aria-labelledby={titleId} {...panelMotion}>
            <div className="sheet__head">
              <h2 id={titleId} className="sr-only">{pick(locale, COPY.main)}</h2>
              <Logo onNavigate={onClose} />
              <button ref={closeRef} type="button" className="btn btn--ghost btn--icon" onClick={onClose} aria-label={pick(locale, COPY.close)}>
                <Icon name="close" />
              </button>
            </div>
            <nav className="sheet__nav" aria-label={pick(locale, COPY.main)}>
              <ul role="list">
                {SITE_NAV.map((item) => (
                  <li key={item.to}><NavLink to={item.to} onClick={onClose} className="sheet__link">{pick(locale, item)}</NavLink></li>
                ))}
              </ul>
            </nav>
            <div className="sheet__account">
              {user ? (
                <>
                  <NavLink to="/bookings" onClick={onClose} className="sheet__minor">{pick(locale, COPY.myBookings)}</NavLink>
                  <NavLink to="/my-matchmaking" onClick={onClose} className="sheet__minor">{pick(locale, COPY.myMatches)}</NavLink>
                  <button type="button" className="sheet__minor sheet__logout" onClick={() => { logout(); onClose() }}>
                    {pick(locale, COPY.logout)} <Icon name="logout" />
                  </button>
                </>
              ) : (
                <>
                  <NavLink to="/login" onClick={onClose} className="sheet__minor">{pick(locale, COPY.login)}</NavLink>
                  <NavLink to="/register" onClick={onClose} className="sheet__minor">{pick(locale, COPY.register)}</NavLink>
                </>
              )}
            </div>
            <div className="sheet__foot">
              <Link className="btn btn--primary btn--lg btn--block" to="/book" onClick={onClose}>{pick(locale, COPY.book)}<Arrow /></Link>
              <Preferences />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

/* overlay: the header sits on the hero photo until the page scrolls (Home). */
export function SiteHeader({ overlay = false }) {
  const { locale } = usePreferences()
  const { user, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const toggleRef = useRef(null)
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close the sheet when the route changes (back/forward included).
  useEffect(() => { setMenuOpen(false) }, [location.pathname])

  const onPhoto = overlay && !scrolled
  return (
    <>
      <a className="skip-link" href="#main">{pick(locale, COPY.skip)}</a>
      <header className={`site-header${overlay ? ' site-header--overlay' : ''}${onPhoto ? ' site-header--on-photo' : ''}${scrolled ? ' is-scrolled' : ''}`}>
        <div className="container site-header__bar">
          <Logo />
          <nav className="site-header__nav" aria-label={pick(locale, COPY.main)}>
            <ul role="list">
              {SITE_NAV.map((item) => (
                <li key={item.to}><NavLink to={item.to} className="site-header__link">{pick(locale, item)}</NavLink></li>
              ))}
            </ul>
          </nav>
          <div className="site-header__actions">
            <Preferences compact />
            {user ? (
              <>
                <NavLink to="/bookings" className="site-header__link site-header__account">{pick(locale, COPY.myBookings)}</NavLink>
                <button type="button" className="btn btn--ghost btn--sm btn--icon site-header__account" onClick={logout} aria-label={pick(locale, COPY.logout)}>
                  <Icon name="logout" />
                </button>
              </>
            ) : (
              <NavLink to="/login" className="site-header__link site-header__account">{pick(locale, COPY.login)}</NavLink>
            )}
            <Link className="btn btn--primary site-header__book" to="/book">{pick(locale, COPY.book)}</Link>
            <button
              ref={toggleRef}
              type="button"
              className="btn btn--ghost btn--icon site-header__toggle"
              aria-label={pick(locale, COPY.menu)}
              aria-expanded={menuOpen}
              aria-haspopup="dialog"
              onClick={() => setMenuOpen(true)}
            >
              <Icon name="menu" />
            </button>
          </div>
        </div>
      </header>
      <MenuSheet open={menuOpen} onClose={() => setMenuOpen(false)} returnFocusRef={toggleRef} />
    </>
  )
}

const FOOTER = {
  title: { en: 'Play tonight.', ar: 'العب الليلة.' },
  body: { en: 'Book any of seven courts by the hour, up to a week ahead. Open daily until 2 AM.', ar: 'احجز أيًّا من الملاعب السبعة بالساعة، حتى أسبوع مسبقًا. مفتوح يوميًا حتى 2 صباحًا.' },
  club: { en: 'Club', ar: 'النادي' },
  visit: { en: 'Visit', ar: 'الزيارة' },
  account: { en: 'Account', ar: 'الحساب' },
  street: { en: 'Othman Naseef Street, Dahyet Al-Nakheel', ar: 'شارع عثمان نصيف، ضاحية النخيل' },
  hours: { en: 'Every day, 8 AM to 2 AM', ar: 'يوميًا، 8 صباحًا حتى 2 صباحًا' },
  lede: { en: 'Padel, tennis and pickleball in Amman.', ar: 'بادل وتنس وبيكلبول في عمّان.' },
}

export function SiteFooter() {
  const { locale } = usePreferences()
  const { user } = useAuth()
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__cta">
          <div>
            <h2 className="t-h1">{pick(locale, FOOTER.title)}</h2>
            <p className="t-lead">{pick(locale, FOOTER.body)}</p>
          </div>
          <Link className="btn btn--primary btn--lg" to="/book">{pick(locale, COPY.book)}<Arrow /></Link>
        </div>
        <div className="site-footer__grid">
          <div className="site-footer__brand">
            <Logo />
            <p className="t-small">{pick(locale, FOOTER.lede)}</p>
          </div>
          <div>
            <h3 className="t-label">{pick(locale, FOOTER.club)}</h3>
            <ul role="list">{SITE_NAV.slice(0, 4).map((item) => <li key={item.to}><Link to={item.to}>{pick(locale, item)}</Link></li>)}</ul>
          </div>
          <div>
            <h3 className="t-label">{pick(locale, FOOTER.visit)}</h3>
            <ul role="list">
              <li><a href={MAP_URL} target="_blank" rel="noreferrer">{pick(locale, FOOTER.street)}</a></li>
              <li><a href={PHONE_HREF}><bdi dir="ltr">{C.contact.phone}</bdi></a> · <a href={WHATSAPP_HREF} target="_blank" rel="noreferrer">WhatsApp</a></li>
              <li className="t-small">{pick(locale, FOOTER.hours)}</li>
            </ul>
          </div>
          <div>
            <h3 className="t-label">{pick(locale, FOOTER.account)}</h3>
            <ul role="list">
              {user ? (
                <>
                  <li><Link to="/bookings">{pick(locale, COPY.myBookings)}</Link></li>
                  <li><Link to="/my-matchmaking">{pick(locale, COPY.myMatches)}</Link></li>
                </>
              ) : (
                <>
                  <li><Link to="/login">{pick(locale, COPY.login)}</Link></li>
                  <li><Link to="/register">{pick(locale, COPY.register)}</Link></li>
                </>
              )}
            </ul>
          </div>
        </div>
        <div className="site-footer__legal t-small">
          <span>&copy; {new Date().getFullYear()} SERVA Racket Club</span>
          <a href="https://servaclub.com" target="_blank" rel="noreferrer">{C.contact.website}</a>
        </div>
      </div>
    </footer>
  )
}

/* Phone-only booking bar; the page decides when it shows (after the hero). */
export function ActionBar({ visible }) {
  const { locale } = usePreferences()
  return createPortal(
    <div className={`actionbar${visible ? ' is-visible' : ''}`} aria-hidden={!visible}>
      <Link className="btn btn--primary btn--lg btn--block" to="/book" tabIndex={visible ? undefined : -1}>{pick(locale, COPY.book)}<Arrow /></Link>
    </div>,
    document.body,
  )
}
