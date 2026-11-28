import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { SERVA_CONTENT as C } from '../content'
import servaLogo from '../assets/serva-logo-mark.png'
import api from '../api'
import TennisBallBackground from '../TennisBallBackground'
import '../landing.css'
import '../tennis-ball-bg.css'

const T = (locale, value) => value?.[locale] ?? value?.en ?? value

const iconPaths = {
  arrow: 'M5 12h14M13 6l6 6-6 6',
  chevron: 'M6 9l6 6 6-6',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6L6 18',
  sun: 'M12 3v2M12 19v2M3 12h2M19 12h2M5.64 5.64l1.42 1.42M16.94 16.94l1.42 1.42M18.36 5.64l-1.42 1.42M6.64 17.36l-1.42 1.42M12 7a5 5 0 100 10 5 5 0 000-10z',
  moon: 'M20 14.7A8 8 0 019.3 4 8 8 0 1020 14.7z',
  clock: 'M12 7v5l3 2M21 12a9 9 0 11-18 0 9 9 0 0118 0',
  calendar: 'M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z',
  spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z',
  car: 'M5 17h14M6 14l1-5h10l1 5M7 17a1.5 1.5 0 103 0M14 17a1.5 1.5 0 103 0',
  cup: 'M6 7h10v5a5 5 0 01-5 5 5 5 0 01-5-5V7zM16 9h2a2 2 0 010 4h-2M9 21h6M12 17v4',
  racket: 'M7 15c-2-2-2-5 0-7l1-1c2-2 5-2 7 0l1 1c2 2 2 5 0 7l-4 4-3-3 4-4M8 14l-3 3',
  pin: 'M12 21s7-6.1 7-12a7 7 0 10-14 0c0 5.9 7 12 7 12zM12 11a2 2 0 100-4 2 2 0 000 4z',
  check: 'M5 12l4 4L19 6',
  phone: 'M6 3h3l2 5-2 1a13 13 0 005 5l1-2 5 2v3c0 1-1 2-2 2C10.8 19 5 13.2 5 6c0-1 1-2 1-3z',
  instagram: 'M7 3h10a4 4 0 014 4v10a4 4 0 01-4 4H7a4 4 0 01-4-4V7a4 4 0 014-4zM12 8a4 4 0 100 8 4 4 0 000-8zM17.5 6.5h.01',
  whatsapp: 'M20 11.5a8 8 0 01-11.8 7L4 20l1.5-4.1A8 8 0 1120 11.5zM9 9.2c.2 1.7 1.8 3.4 3.4 4.1.5.2.9.1 1.2-.2l.8-.8',
}

function Icon({ name, size = 20, stroke = 1.7 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={iconPaths[name] || iconPaths.spark} /></svg>
}

function Brand() {
  const handleBrandClick = () => {
    // A Link to the current route does not reset scroll automatically.
    // Scroll to the top when the logo is clicked, including on the homepage itself.
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' })
  }

  return (
      <Link
          className="video-logo"
          to="/"
          onClick={handleBrandClick}
          aria-label="SERVA Racket Club home"
      >
        <span className="video-logo-frame"><img src={servaLogo} alt="SERVA Racket Club" /></span>
      </Link>
  )
}

function Reveal({ children, className = '', delay = 0 }) {
  return (
      <motion.div className={className} initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.16 }} transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}>
        {children}
      </motion.div>
  )
}

function SectionHeading({ eyebrow, title, body, locale, center = false }) {
  return (
      <div className={`section-heading ${center ? 'center' : ''}`}>
        {eyebrow && <div className="kicker">{T(locale, eyebrow)}</div>}
        <h2>{T(locale, title)}</h2>
        {body && <p>{T(locale, body)}</p>}
      </div>
  )
}

function ScrollTo({ id, children, className = '', onClick }) {
  return <a className={className} href={`#${id}`} onClick={onClick}>{children}</a>
}

export default function Home() {
  const [locale, setLocale] = useState(() => localStorage.getItem('serva-locale') || 'en')
  const [theme, setTheme] = useState(() => localStorage.getItem('serva-theme-v2') || 'light')
  const [menuOpen, setMenuOpen] = useState(false)
  const [pricingSport, setPricingSport] = useState('padel')
  const [livePricing, setLivePricing] = useState(null)
  const [faqOpen, setFaqOpen] = useState(0)
  const [galleryOpen, setGalleryOpen] = useState(null)
  const [testimonial, setTestimonial] = useState(0)
  const [submitted, setSubmitted] = useState(false)
  const [contactSubmitting, setContactSubmitting] = useState(false)
  const [contactError, setContactError] = useState('')
  const [scrolled, setScrolled] = useState(false)
  const [booking, setBooking] = useState({ sport: 'padel', date: '', time: '19:00' })
  const { scrollY } = useScroll()
  const heroY = useTransform(scrollY, [0, 900], ['0%', '14%'])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr'
    document.documentElement.lang = locale
    localStorage.setItem('serva-theme-v2', theme)
    localStorage.setItem('serva-locale', locale)
  }, [locale, theme])

  useEffect(() => {
    let live = true
    api.get('/pricing').then(({ data }) => {
      if (live) setLivePricing(Object.fromEntries(data.map((row) => [row.sport, { offPeak: Number(row.offPeakPrice), peak: Number(row.peakPrice) }])))
    }).catch(() => {})
    return () => { live = false }
  }, [])

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 50)
    handler()
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])

  useEffect(() => {
    const interval = window.setInterval(() => setTestimonial((n) => (n + 1) % C.testimonials.length), 5200)
    return () => window.clearInterval(interval)
  }, [])

  const openStatus = useMemo(() => {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Amman', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date())
    const hour = Number(parts.find((p) => p.type === 'hour')?.value || 0)
    return hour >= 8 || hour < 2
  }, [])

  function setLocaleState(next) {
    setLocale(next)
  }

  function handleBooking(e) {
    e.preventDefault()
    const params = new URLSearchParams({ sport: booking.sport, date: booking.date || new Date().toISOString().slice(0, 10), time: booking.time })
    window.location.href = `/book?${params.toString()}`
  }

  async function handleContact(e) {
    e.preventDefault()
    setContactSubmitting(true)
    setContactError('')
    setSubmitted(false)
    const form = e.currentTarget
    const fields = new FormData(form)
    const payload = {
      name: String(fields.get('name') || '').trim(),
      phone: String(fields.get('phone') || '').trim(),
      sport: String(fields.get('sport') || 'padel').trim().toLowerCase(),
      preferredTime: String(fields.get('preferredTime') || '').trim(),
      message: String(fields.get('message') || '').trim(),
    }
    try {
      await api.post('/contact-messages', payload)
      form.reset()
      setSubmitted(true)
    } catch (err) {
      setContactError(locale === 'ar'
          ? (err.response?.data?.detail || err.response?.data?.message || err.response?.data?.error || 'تعذر إرسال الرسالة. يرجى المحاولة مرة أخرى.')
          : (err.response?.data?.detail || err.response?.data?.message || err.response?.data?.error || 'We could not send your message. Please try again.'))
    } finally {
      setContactSubmitting(false)
    }
  }

  const price = livePricing?.[pricingSport] || C.pricing[pricingSport]
  const rating = C.testimonials[testimonial]

  return (
      <div className="serva-site min-h-screen" style={{ position: 'relative' }}>
        {/* Canvas is fixed behind the entire page so balls drift across every section */}
        <TennisBallBackground />
        <header className={`site-nav ${scrolled ? 'scrolled' : ''}`}>
          <div className="nav-shell">
            <Brand />
            <nav className="desktop-nav" aria-label="Primary navigation">
              {C.nav.map((item) => <ScrollTo key={item.id} id={item.id}>{T(locale, item)}</ScrollTo>)}
            </nav>
            <div className="nav-actions">
              <button className="lang-switch" onClick={() => setLocaleState(locale === 'en' ? 'ar' : 'en')} aria-label="Switch language">{locale === 'en' ? 'AR' : 'EN'}</button>
              <button className="icon-btn" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label="Toggle color theme"><Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} /></button>
              <Link className="nav-book" to="/book">{T(locale, C.hero.primary)} <Icon name="arrow" size={17} /></Link>
              <button className="mobile-menu-btn icon-btn" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Icon name="menu" size={20} /></button>
            </div>
          </div>
        </header>

        <AnimatePresence>
          {menuOpen && (
              <motion.div className="drawer-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMenuOpen(false)}>
                <motion.aside className="drawer" initial={{ x: locale === 'ar' ? -420 : 420 }} animate={{ x: 0 }} exit={{ x: locale === 'ar' ? -420 : 420 }} transition={{ type: 'spring', stiffness: 300, damping: 28 }} onClick={(e) => e.stopPropagation()}>
                  <div className="drawer-head"><Brand /><button className="icon-btn" onClick={() => setMenuOpen(false)} aria-label="Close menu"><Icon name="close" size={20} /></button></div>
                  <nav className="drawer-links">
                    {C.nav.map((item) => <ScrollTo key={item.id} id={item.id} onClick={() => setMenuOpen(false)}>{T(locale, item)}</ScrollTo>)}
                  </nav>
                  <Link className="drawer-book" to="/book" onClick={() => setMenuOpen(false)}>{T(locale, C.hero.primary)} <Icon name="arrow" size={18} /></Link>
                  <div className="drawer-meta"><span>{C.contact.phone}</span><span>{C.contact.hours}</span></div>
                </motion.aside>
              </motion.div>
          )}
        </AnimatePresence>

        <main>
          <section className="hero" id="top">
            <motion.div className="hero-media" style={{ y: heroY }} />
            <div className="hero-noise" />
            <div className="hero-vignette" />
            <div className="hero-content shell">
              <Reveal>
                <div className="hero-status"><span className={openStatus ? 'status-dot live' : 'status-dot'} />{openStatus ? (locale === 'en' ? 'Open now · until 2 AM' : 'مفتوح الآن · حتى 2 صباحًا') : (locale === 'en' ? 'Closed · opens at 8 AM' : 'مغلق · يفتح 8 صباحًا')}</div>
                <div className="hero-kicker">{T(locale, C.hero.eyebrow)}</div>
                <h1>{T(locale, C.hero.title).split('\n').map((line, i) => <span key={line} className={i === 2 ? 'hero-line accent-line' : 'hero-line'}>{line}</span>)}</h1>
                <p className="hero-copy">{T(locale, C.hero.body)}</p>
                <div className="hero-ctas"><Link className="btn btn-accent" to="/book">{T(locale, C.hero.primary)} <Icon name="arrow" size={18} /></Link><ScrollTo id="courts" className="btn btn-ghost">{T(locale, C.hero.secondary)}</ScrollTo></div>
                <div className="cancel-note"><span className="check-circle"><Icon name="check" size={12} /></span>{locale === 'en' ? 'Free cancellation up to 12 hours before your game' : 'إلغاء مجاني حتى 12 ساعة قبل موعد اللعب'}</div>
              </Reveal>
            </div>
            <div className="hero-scroll">{locale === 'en' ? 'Scroll to explore' : 'مرر للاستكشاف'} <span className="scroll-line" /></div>

            <form className="quick-book shell" onSubmit={handleBooking}>
              <div className="quick-item"><span className="field-label">{locale === 'en' ? 'Sport' : 'الرياضة'}</span><select value={booking.sport} onChange={(e) => setBooking((b) => ({ ...b, sport: e.target.value }))}><option value="padel">Padel</option><option value="tennis">Tennis</option><option value="pickleball">Pickleball</option></select></div>
              <div className="quick-item"><span className="field-label">{locale === 'en' ? 'Date' : 'التاريخ'}</span><input type="date" value={booking.date} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setBooking((b) => ({ ...b, date: e.target.value }))} /></div>
              <div className="quick-item"><span className="field-label">{locale === 'en' ? 'Time' : 'الوقت'}</span><select value={booking.time} onChange={(e) => setBooking((b) => ({ ...b, time: e.target.value }))}><option>17:00</option><option>19:00</option><option>21:00</option><option>23:00</option><option>00:00</option></select></div>
              <button className="quick-submit" type="submit">{locale === 'en' ? 'Check Availability' : 'تحقق من التوفر'} <Icon name="arrow" size={18} /></button>
            </form>
          </section>

          <section className="stats-strip">
            <div className="shell stat-grid">{C.stats.map((stat, i) => <Reveal key={stat.en} delay={i * 0.06}><div className="stat"><strong>{stat.value}<em>{stat.suffix}</em></strong><span>{T(locale, stat)}</span></div></Reveal>)}</div>
          </section>

          <section className="section shell" id="courts">
            <SectionHeading locale={locale} eyebrow={{ en: 'The club', ar: 'النادي' }} title={{ en: 'Three ways to play.\nOne place to belong.', ar: 'ثلاث طرق للعب.\nمكان واحد تنتمي إليه.' }} body={{ en: 'Purpose-built courts, premium surfaces, and night-ready lighting — all in one elevated destination.', ar: 'ملاعب مصممة بعناية، أسطح فاخرة، وإضاءة جاهزة للّيل — كلها في وجهة واحدة راقية.' }} />
            <div className="court-grid">{C.courts.map((court, i) => <Reveal key={court.key} delay={i * 0.08}><article className="court-card"><div className="court-image-wrap"><img src={court.image} alt={`${T(locale, court.label)} court at Serva`} loading="lazy" /><div className="court-image-overlay" /><span className="court-count">0{court.count} {locale === 'en' ? 'COURTS' : 'ملاعب'}</span></div><div className="court-body"><div className="eyebrow-line">{T(locale, court.label)}</div><h3>{T(locale, court.title).split('\n').map((l) => <span key={l}>{l}</span>)}</h3><p>{T(locale, court.description)}</p><div className="feature-list">{T(locale, court.features).map((f) => <span key={f}>{f}</span>)}</div><Link className="text-link" to={`/book?sport=${court.key}`}>{locale === 'en' ? 'Book now' : 'احجز الآن'} <Icon name="arrow" size={16} /></Link></div></article></Reveal>)}</div>
          </section>

          <section className="section matchmaking-section" id="matchmaking">
            <div className="shell matchmaking-layout">
              <Reveal className="matchmaking-intro">
                <div className="kicker">{locale === 'en' ? 'SERVA MATCHMAKING' : 'المباريات في سيرفا'}</div>
                <h2>{locale === 'en' ? <>Your next game.<br /><span>Your next team.</span></> : <>مباراتك القادمة.<br /><span>وفريقك الجديد.</span></>}</h2>
                <p>{locale === 'en'
                    ? 'Want to play but do not have a full group? Join an upcoming Padel, Tennis, or Pickleball match, reserve your spot, and meet players at your level.'
                    : 'حاب تلعب وما عندك مجموعة كاملة؟ انضم إلى مباراة بادل أو تنس أو بيكلبول، واحجز مكانك وتعرّف على لاعبين بمستواك.'}</p>
                <div className="matchmaking-benefits">
                  <span><i>01</i>{locale === 'en' ? 'Browse upcoming matches' : 'تصفّح المباريات القادمة'}</span>
                  <span><i>02</i>{locale === 'en' ? 'Reserve an individual spot' : 'احجز مكانك بشكل فردي'}</span>
                  <span><i>03</i>{locale === 'en' ? 'Pay in person at the club' : 'ادفع عند وصولك للنادي'}</span>
                </div>
                <Link className="btn btn-accent" to="/matchmaking">{locale === 'en' ? 'Find a Match' : 'ابحث عن مباراة'} <Icon name="arrow" size={17} /></Link>
              </Reveal>
              <div className="matchmaking-sport-grid">
                <Reveal delay={0.05}><article className="matchmaking-sport-card sport-padel-card"><span className="matchmaking-sport-symbol">P</span><div><small>{locale === 'en' ? 'RACKET SPORT' : 'رياضة راكيت'}</small><h3>Padel</h3><p>{locale === 'en' ? 'Find a doubles game and fill the open spots.' : 'اعثر على مباراة زوجية وأكمل الأماكن المتاحة.'}</p></div><Link to="/matchmaking" aria-label={locale === 'en' ? 'Find Padel matches' : 'ابحث عن مباريات بادل'}>↗</Link></article></Reveal>
                <Reveal delay={0.1}><article className="matchmaking-sport-card sport-tennis-card"><span className="matchmaking-sport-symbol">T</span><div><small>{locale === 'en' ? 'RACKET SPORT' : 'رياضة راكيت'}</small><h3>{locale === 'en' ? 'Tennis' : 'تنس'}</h3><p>{locale === 'en' ? 'Play a friendly set with a new partner.' : 'العب مجموعة ودية مع لاعب جديد.'}</p></div><Link to="/matchmaking" aria-label={locale === 'en' ? 'Find Tennis matches' : 'ابحث عن مباريات تنس'}>↗</Link></article></Reveal>
                <Reveal delay={0.15}><article className="matchmaking-sport-card sport-pickleball-card"><span className="matchmaking-sport-symbol">PB</span><div><small>{locale === 'en' ? 'RACKET SPORT' : 'رياضة راكيت'}</small><h3>Pickleball</h3><p>{locale === 'en' ? 'Join an easygoing game, whether you are new or experienced.' : 'انضم إلى مباراة ممتعة سواء كنت مبتدئًا أو محترفًا.'}</p></div><Link to="/matchmaking" aria-label={locale === 'en' ? 'Find Pickleball matches' : 'ابحث عن مباريات بيكلبول'}>↗</Link></article></Reveal>
                <div className="matchmaking-note"><Icon name="check" size={17} /><span>{locale === 'en' ? 'No need to organize a full team. See the available spots before you join.' : 'لا تحتاج إلى تنظيم فريق كامل؛ شاهد الأماكن المتاحة قبل الانضمام.'}</span></div>
              </div>
            </div>
          </section>

          <section className="section section-dark" id="booking">
            <div className="shell"><SectionHeading locale={locale} eyebrow={{ en: 'Simple by design', ar: 'بساطة في التصميم' }} title={{ en: 'Book it in\nfour simple steps.', ar: 'احجزها في\nأربع خطوات بسيطة.' }} body={{ en: 'Flexible durations from 1 hour to a full day. Book up to 7 days ahead or lock in a weekly recurring slot.', ar: 'مدد مرنة من ساعة واحدة وحتى يوم كامل. احجز حتى 7 أيام مسبقًا أو ثبّت موعدًا أسبوعيًا متكررًا.' }} /></div>
            <div className="shell steps-grid">{C.bookingSteps.map((step, i) => <Reveal key={step.number} delay={i * 0.06}><div className="step"><span className="step-no">{step.number}</span><div><h3>{locale === 'en' ? step.enTitle : step.arTitle}</h3><p>{T(locale, step)}</p></div><span className="step-arrow">↗</span></div></Reveal>)}</div>
          </section>

          <section className="section shell" id="pricing">
            <SectionHeading locale={locale} eyebrow={{ en: 'Rates', ar: 'الأسعار' }} title={{ en: 'Simple hourly rates.\nNo membership required.', ar: 'أسعار بسيطة بالساعة.\nلا تحتاج عضوية.' }} body={{ en: 'Rates are loaded from the club pricing settings and updated by the SERVA admin team.', ar: 'يتم تحميل الأسعار من إعدادات النادي ويقوم فريق إدارة سيرفا بتحديثها.' }} />
            <div className="pricing-head"><div className="sport-switch">{Object.keys(C.pricing).filter((key) => key !== 'hours').map((sport) => <button key={sport} className={pricingSport === sport ? 'active' : ''} onClick={() => setPricingSport(sport)}>{sport}</button>)}</div><span>{locale === 'en' ? 'Per hour · JD' : 'للساعة · دينار'}</span></div>
            <div className="price-grid">
              <article className="price-card">
                <span>{locale === 'en' ? 'OFF-PEAK' : 'خارج أوقات الذروة'}</span>
                <strong>{price.offPeak}<em>JD</em></strong>
                <div className="price-hours">{C.pricing.hours.offPeak[locale].map((slot) => <span key={slot}>{slot}</span>)}</div>
                <div className="price-rule" />
                <small>{locale === 'en' ? 'Discounted rates during off-peak hours.' : 'أسعار مخفضة خلال أوقات خارج الذروة.'}</small>
              </article>
              <article className="price-card featured">
                <div className="popular-badge">{locale === 'en' ? 'PRIME TIME' : 'وقت الذروة'}</div>
                <span>{locale === 'en' ? 'PEAK' : 'وقت الذروة'}</span>
                <strong>{price.peak}<em>JD</em></strong>
                <p>{C.pricing.hours.peak[locale]}</p>
                <div className="price-rule" />
                <small>{locale === 'en' ? 'Peak evening sessions.' : 'جلسات المساء خلال الذروة.'}</small>
                <Link to="/book" className="btn btn-accent compact">{T(locale, C.hero.primary)} <Icon name="arrow" size={16} /></Link>
              </article>
            </div>
          </section>

          <section className="section membership-section" id="membership">
            <div className="shell"><SectionHeading locale={locale} eyebrow={{ en: 'Belong here', ar: 'مكانك هنا' }} title={{ en: 'Play more.\nPay less per hour.', ar: 'العب أكثر.\nوادفع أقل للساعة.' }} body={{ en: 'Choose the level that matches how often you play. Upgrade whenever your game does.', ar: 'اختر المستوى الذي يناسب أسلوب لعبك. قم بالترقية كلما تطور مستواك.' }} /></div>
            <div className="shell membership-grid">{C.membership.map((tier, i) => <Reveal key={tier.key} delay={i * 0.06}><article className={`member-card ${tier.popular ? 'popular' : ''}`}>{tier.popular && <span className="member-badge">{locale === 'en' ? 'Most Popular' : 'الأكثر شعبية'}</span>}<div className="member-top"><div><div className="eyebrow-line">{locale === 'en' ? 'MEMBERSHIP' : 'عضوية'}</div><h3>{locale === 'en' ? tier.enTitle : tier.arTitle}</h3></div><strong>{tier.price}<em>JD<span>/mo</span></em></strong></div><p>{locale === 'en' ? tier.enBody : tier.arBody}</p><ul>{(locale === 'en' ? tier.enBenefits : tier.arBenefits).map((b) => <li key={b}><span>✓</span>{b}</li>)}</ul><button className={tier.popular ? 'member-btn accent' : 'member-btn'}>{locale === 'en' ? 'Join now' : 'انضم الآن'} <Icon name="arrow" size={16} /></button></article></Reveal>)}</div>
          </section>

          <section className="section shell" id="why">
            <SectionHeading locale={locale} eyebrow={{ en: 'Why Serva', ar: 'لماذا سيرفا' }} title={{ en: 'Built for people who\nactually play.', ar: 'مصمم للناس الذين\nيلعبون فعلًا.' }} />
            <div className="bento-grid">{C.why.map((item, i) => <Reveal key={item.enTitle} className={`bento-${item.size}`} delay={i * 0.04}><article className="bento-card"><div className="bento-icon"><Icon name={item.icon} size={19} /></div><div><h3>{locale === 'en' ? item.enTitle : item.arTitle}</h3><p>{T(locale, item)}</p></div><span className="bento-corner">↗</span></article></Reveal>)}</div>
          </section>

          <section className="section shell" id="gallery">
            <div className="gallery-top"><SectionHeading locale={locale} eyebrow={{ en: 'At Serva', ar: 'في سيرفا' }} title={{ en: 'Nights at Serva.', ar: 'ليالي سيرفا.' }} /><span className="gallery-note">{locale === 'en' ? 'Tap any image to expand.' : 'اضغط على أي صورة للتكبير.'}</span></div>
            <div className="gallery-grid">{C.gallery.map((g, i) => <motion.button key={g.image} className={`gallery-item g${i + 1}`} onClick={() => setGalleryOpen(i)} whileHover={{ y: -6 }}><img src={g.image} alt={g.alt} loading="lazy" /></motion.button>)}</div>
          </section>

          <section className="section testimonial-section" aria-hidden="true">
            <div className="shell testimonial-shell"><div><div className="kicker">{locale === 'en' ? 'MEMBERS SAY' : 'آراء الأعضاء'}</div><div className="stars">★★★★★</div><AnimatePresence mode="wait"><motion.blockquote key={rating.name} initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -18 }} transition={{ duration: 0.35 }}>“{T(locale, rating.quote)}”</motion.blockquote></AnimatePresence><div className="member-quote"><strong>{rating.name}</strong><span>{rating.role}</span></div></div><div className="test-controls"><button className="icon-btn" onClick={() => setTestimonial((testimonial - 1 + C.testimonials.length) % C.testimonials.length)} aria-label="Previous testimonial">←</button><div className="test-dots">{C.testimonials.map((x, i) => <button key={x.name} className={i === testimonial ? 'active' : ''} onClick={() => setTestimonial(i)} aria-label={`Testimonial ${i + 1}`} />)}</div><button className="icon-btn" onClick={() => setTestimonial((testimonial + 1) % C.testimonials.length)} aria-label="Next testimonial">→</button></div></div>
          </section>

          <section className="section shell" id="community">
            <SectionHeading locale={locale} eyebrow={{ en: 'Community', ar: 'المجتمع' }} title={{ en: 'More than a court.', ar: 'أكثر من ملعب.' }} body={{ en: 'Find your people, sharpen your game, and make some noise on court.', ar: 'اعثر على مجتمعك، طوّر لعبتك، واصنع بعض الضجيج في الملعب.' }} />
            <div className="event-grid">{C.events.map((event, i) => <Reveal key={event.tag.en} delay={i * 0.06}><article className="event-card"><div className="eyebrow-line">{T(locale, event.tag)}</div><h3>{T(locale, event.title)}</h3><p>{T(locale, event.body)}</p><span className="event-arrow">↗</span></article></Reveal>)}</div>
            <div className="community-cta"><div><strong>{locale === 'en' ? 'Ready to play with the community?' : 'جاهز للعب مع المجتمع؟'}</strong><span>{locale === 'en' ? 'Join a league and meet your next rival.' : 'انضم لدوري وقابل منافسك القادم.'}</span></div><a href="#contact" className="btn btn-accent">{locale === 'en' ? 'Join a League' : 'انضم لدوري'} <Icon name="arrow" size={17} /></a></div>
          </section>

          <section className="section shell" id="faq">
            <div className="faq-grid"><SectionHeading locale={locale} eyebrow={{ en: 'FAQ', ar: 'الأسئلة الشائعة' }} title={{ en: 'Everything you\nneed to know.', ar: 'كل ما تحتاج\nأن تعرفه.' }} body={{ en: 'Policies below are placeholders ready to be replaced with final club terms.', ar: 'السياسات أدناه مؤقتة وقابلة للاستبدال بشروط النادي النهائية.' }} /><div className="faq-list">{C.faq.map((item, i) => <div className={`faq-item ${faqOpen === i ? 'open' : ''}`} key={item.q.en}><button onClick={() => setFaqOpen(faqOpen === i ? -1 : i)}><span>{T(locale, item.q)}</span><span className="faq-plus">+</span></button><AnimatePresence initial={false}>{faqOpen === i && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}><p>{T(locale, item.a)}</p></motion.div>}</AnimatePresence></div>)}</div></div>
          </section>

          <section className="section location-section" id="contact">
            <div className="shell location-grid"><div><SectionHeading locale={locale} eyebrow={{ en: 'Find us', ar: 'تفضل بزيارتنا' }} title={{ en: 'Dahyet Al-Nakheel,\nAmman.', ar: 'ضاحية النخيل،\nعمّان.' }} body={{ en: C.contact.address, ar: 'شارع عثمان نصيف، ضاحية النخيل، عمّان، الأردن' }} /><div className="contact-lines"><a href="tel:+962799086077"><Icon name="phone" size={17} />{C.contact.phone}</a><a href="https://servaclub.com" target="_blank" rel="noreferrer"><span className="web-dot">↗</span>{C.contact.website}</a><div><Icon name="clock" size={17} />{C.contact.hours}</div></div><div className="location-actions"><a className="btn btn-accent" href="https://www.google.com/maps/search/?api=1&query=SERVA+Racket+Club+Othman+Naseef+Street+Dahyet+Al-Nakheel+Amman+Jordan" target="_blank" rel="noreferrer">{locale === 'en' ? 'Get Directions' : 'الاتجاهات'} <Icon name="arrow" size={16} /></a><a className="btn btn-ghost" href={`https://wa.me/962${C.contact.whatsapp.slice(1)}`} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={17} /> WhatsApp</a></div></div><div className="map-card google-map-card"><iframe title={locale === 'en' ? 'SERVA Racket Club location on Google Maps' : 'موقع نادي سيرفا على خرائط جوجل'} src="https://www.google.com/maps?q=SERVA+Racket+Club+Othman+Naseef+Street+Dahyet+Al-Nakheel+Amman+Jordan&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen /><a className="map-open-link" href="https://www.google.com/maps/search/?api=1&query=SERVA+Racket+Club+Othman+Naseef+Street+Dahyet+Al-Nakheel+Amman+Jordan" target="_blank" rel="noreferrer">{locale === 'en' ? 'Open in Google Maps ↗' : 'افتح في خرائط جوجل ↗'}</a></div></div>
            <div className="shell contact-form-wrap"><div className="contact-form-intro"><div className="kicker">{locale === 'en' ? 'CONTACT' : 'تواصل'}</div><h3>{locale === 'en' ? 'Have a question?\nSend a note.' : 'عندك سؤال؟\nأرسل لنا رسالة.'}</h3><p>{locale === 'en' ? 'Send your note to the SERVA team. Your message will be saved in the admin dashboard.' : 'أرسل رسالتك إلى فريق سيرفا، وستُحفظ لتظهر في لوحة الإدارة.'}</p></div><form className="contact-form video-contact-form" onSubmit={handleContact}><label><span>{locale === 'en' ? 'Name' : 'الاسم'}</span><input name="name" required minLength="2" maxLength="120" autoComplete="name" placeholder={locale === 'en' ? 'Your full name' : 'اسمك الكامل'} /></label><label><span>{locale === 'en' ? 'Phone' : 'رقم الهاتف'}</span><input name="phone" required type="tel" maxLength="40" autoComplete="tel" placeholder={locale === 'en' ? '07 9908 6077' : '07 9908 6077'} /></label><div className="two-fields"><label><span>{locale === 'en' ? 'Sport' : 'الرياضة'}</span><select name="sport" defaultValue="padel"><option value="padel">Padel</option><option value="tennis">Tennis</option><option value="pickleball">Pickleball</option></select></label><label><span>{locale === 'en' ? 'Preferred time' : 'الوقت المفضل'}</span><input name="preferredTime" maxLength="120" placeholder={locale === 'en' ? 'e.g. Fri 9 PM' : 'مثال: الجمعة الساعة 9 مساءً'} /></label></div><label className="full"><span>{locale === 'en' ? 'Message / Notes' : 'الرسالة / الملاحظات'}</span><textarea name="message" required minLength="5" maxLength="3000" rows="5" placeholder={locale === 'en' ? 'How many players, and what can we help with?' : 'كم عدد اللاعبين؟ وكيف يمكننا مساعدتك؟'} /></label>{contactError && <div className="contact-feedback error" role="alert">{contactError}</div>}{submitted && <div className="contact-feedback success" role="status">{locale === 'en' ? 'Your message was sent successfully. The SERVA team will follow up soon.' : 'تم إرسال رسالتك بنجاح. سيتواصل معك فريق سيرفا قريبًا.'}</div>}<div className="form-actions"><button className="btn btn-accent" type="submit" disabled={contactSubmitting}>{contactSubmitting ? (locale === 'en' ? 'Sending…' : 'جارٍ الإرسال…') : submitted ? (locale === 'en' ? 'Message Sent' : 'تم الإرسال') : (locale === 'en' ? 'Send Message' : 'إرسال الرسالة')} <Icon name="arrow" size={17} /></button><span>{locale === 'en' ? 'We reply within a few hours.' : 'نرد خلال بضع ساعات.'}</span></div></form></div>
          </section>

          <section className="final-cta shell"><div className="final-card"><div><div className="kicker">{locale === 'en' ? 'YOUR NEXT SESSION' : 'جلستك القادمة'}</div><h2>{locale === 'en' ? <>Ready to play? <span>The court is waiting.</span></> : <>جاهز للعب؟ <span>الملعب بانتظارك.</span></>}</h2><p>{locale === 'en' ? 'Seven courts. Three sports. Zero excuses.' : 'سبعة ملاعب. ثلاث رياضات. لا أعذار.'}</p></div><Link className="btn btn-dark" to="/book">{T(locale, C.hero.primary)} <Icon name="arrow" size={18} /></Link></div></section>
        </main>

        <footer className="site-footer"><div className="shell footer-grid"><div><Brand /><p>{locale === 'en' ? 'Premium racket sports in Amman, built for the way you want to play.' : 'رياضات راكيت فاخرة في عمّان، مصممة بالطريقة التي تريد أن تلعب بها.'}</p><div className="socials"><a href="https://instagram.com" aria-label="Instagram"><Icon name="instagram" size={18} /></a><a href="https://tiktok.com" aria-label="TikTok" className="social-text">t</a><a href={`https://wa.me/962${C.contact.whatsapp.slice(1)}`} aria-label="WhatsApp"><Icon name="whatsapp" size={18} /></a></div></div><div className="footer-col"><span>{locale === 'en' ? 'Explore' : 'استكشف'}</span>{C.nav.map((item) => <ScrollTo key={item.id} id={item.id}>{T(locale, item)}</ScrollTo>)}</div><div className="footer-col"><span>{locale === 'en' ? 'Visit' : 'زيارة'}</span><span>{C.contact.address}</span><a href="tel:+962799086077">{C.contact.phone}</a><a href="https://servaclub.com" target="_blank" rel="noreferrer">{C.contact.website}</a></div><div className="footer-col"><span>{locale === 'en' ? 'Play late' : 'العب ليلًا'}</span><strong>8:00 AM</strong><small>—</small><strong>2:00 AM</strong><Link className="footer-book" to="/book">{locale === 'en' ? 'Book a court' : 'احجز ملعبًا'} <Icon name="arrow" size={15} /></Link></div></div><div className="shell footer-bottom"><span>© {new Date().getFullYear()} SERVA RACKET CLUB</span><span>{locale === 'en' ? 'Amman, Jordan' : 'عمّان، الأردن'}</span></div></footer>

        <AnimatePresence>{galleryOpen !== null && <motion.div className="lightbox" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setGalleryOpen(null)}><button className="lightbox-close icon-btn" onClick={() => setGalleryOpen(null)} aria-label="Close"><Icon name="close" size={20} /></button><motion.img initial={{ scale: 0.95 }} animate={{ scale: 1 }} transition={{ duration: 0.25 }} src={C.gallery[galleryOpen].image} alt={C.gallery[galleryOpen].alt} onClick={(e) => e.stopPropagation()} /></motion.div>}</AnimatePresence>
        <Link to="/book" className={`mobile-book-float ${scrolled ? 'show' : ''}`}>{T(locale, C.hero.primary)} <Icon name="arrow" size={16} /></Link>
      </div>
  )
}
