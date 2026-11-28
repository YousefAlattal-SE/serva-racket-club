/*
  SERVA home. Night-first: the clubhouse under its floodlights, then the one task most
  visitors came for (find a free court), the three sports, prices, open matches, and how to
  get there. Data and submissions are unchanged: GET /pricing for live rates, POST
  /contact-messages for the note to the team, and the court search hands off to /book with
  the same ?sport=&date=&time= query as before.
*/
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { addDays, format } from 'date-fns'
import { toast } from 'sonner'
import { SERVA_CONTENT as C } from '../content'
import api from '../api'
import { ActionBar, Arrow, SiteFooter, SiteHeader } from '../site/SiteChrome'
import { MAP_URL, PHONE_HREF, WHATSAPP_HREF } from '../site/links'
import { pick, usePreferences } from '../site/preferences'
import Icon from '../ui/Icon'
import './home.css'

const SPORTS = ['padel', 'tennis', 'pickleball']

const SPORT_NAMES = {
  padel: { en: 'Padel', ar: 'بادل' },
  tennis: { en: 'Tennis', ar: 'تنس' },
  pickleball: { en: 'Pickleball', ar: 'بيكلبول' },
}

const COURTS = {
  padel: {
    count: 4,
    countLabel: { en: 'glass courts', ar: 'ملاعب زجاجية' },
    body: { en: 'Four panoramic courts with glass walls and floodlights, for league nights, social doubles and everything in between.', ar: 'أربعة ملاعب بانورامية بجدران زجاجية وإضاءة ليلية، لأمسيات الدوري والمباريات الودية وكل ما بينهما.' },
    image: C.courts[0].image,
    alt: { en: 'Padel courts three and four at SERVA under a clear sky', ar: 'ملعبا البادل رقم 3 و4 في سيرفا تحت سماء صافية' },
  },
  tennis: {
    count: 2,
    countLabel: { en: 'full-size hard courts', ar: 'ملعبان صلبان بالحجم الكامل' },
    body: { en: 'Two competition-size courts lit for serious practice and late rallies after work.', ar: 'ملعبان بالحجم الرسمي ومضاءان للتدريب الجاد والمباريات المتأخرة بعد العمل.' },
    image: C.gallery[1].image,
    alt: { en: 'The blue hard court surface and its white lines at SERVA', ar: 'سطح الملعب الأزرق وخطوطه البيضاء في سيرفا' },
  },
  pickleball: {
    count: 1,
    countLabel: { en: 'court, paddles provided', ar: 'ملعب، والمضارب متوفرة' },
    body: { en: 'One dedicated court for the game that is easy to learn and hard to put down. Paddles and balls come with the booking.', ar: 'ملعب مخصص للعبة سهلة التعلّم وصعبة الترك. المضارب والكرات متوفرة مع الحجز.' },
    image: C.courts[2].image,
    alt: { en: 'A pickleball paddle and yellow balls on the SERVA court', ar: 'مضرب بيكلبول وكرات صفراء على ملعب سيرفا' },
  },
}

const FAQ = [
  { q: { en: 'How far ahead can I book?', ar: 'إلى أي مدى يمكنني الحجز مسبقًا؟' }, a: { en: 'Up to seven days ahead, by the hour.', ar: 'حتى سبعة أيام مسبقًا، وبالساعة.' } },
  { q: { en: 'Do I need a membership to play?', ar: 'هل أحتاج إلى عضوية للعب؟' }, a: { en: 'No. Anyone with a free SERVA account can book a court at the hourly rate. Membership adds included hours and discounts.', ar: 'لا. يمكن لأي شخص لديه حساب مجاني في سيرفا حجز ملعب بالسعر بالساعة. العضوية تضيف ساعات مشمولة وخصومات.' } },
  { q: { en: 'Can I hire a racket?', ar: 'هل يمكنني استئجار مضرب؟' }, a: { en: 'Yes. Rackets and balls are at reception, and pickleball paddles come with the court.', ar: 'نعم. المضارب والكرات متوفرة في الاستقبال، ومضارب البيكلبول متوفرة مع الملعب.' } },
  { q: { en: 'How do I pay?', ar: 'كيف أدفع؟' }, a: { en: 'At reception, when you arrive at the club.', ar: 'في الاستقبال عند وصولك إلى النادي.' } },
]

const T = {
  heroTitle: { en: <>Lights on<br />until 2 AM.</>, ar: <>الأضواء مضاءة<br />حتى الثانية فجرًا.</> },
  heroLead: { en: 'Seven floodlit padel, tennis and pickleball courts in Dahyet Al-Nakheel, Amman. Book by the hour, any day of the week.', ar: 'سبعة ملاعب بادل وتنس وبيكلبول مضاءة في ضاحية النخيل، عمّان. احجز بالساعة في أي يوم من الأسبوع.' },
  book: { en: 'Book a court', ar: 'احجز ملعبًا' },
  seePrices: { en: 'See prices', ar: 'الأسعار' },
  openNow: { en: 'Open now', ar: 'مفتوح الآن' },
  closedNow: { en: 'Closed, opens 8 AM', ar: 'مغلق، يفتح 8 صباحًا' },
  hours: { en: 'Daily 08:00 – 02:00', ar: 'يوميًا 08:00 – 02:00' },
  courts: { en: '7 courts', ar: '7 ملاعب' },
  peak: { en: 'Peak 17:00 – 00:00', ar: 'الذروة 17:00 – 00:00' },
  findTitle: { en: 'Find a free court', ar: 'ابحث عن ملعب متاح' },
  findLead: { en: 'Pick a sport and a day. The next screen shows every open hour on every court.', ar: 'اختر الرياضة واليوم. تعرض الشاشة التالية كل ساعة متاحة في كل ملعب.' },
  sport: { en: 'Sport', ar: 'الرياضة' },
  day: { en: 'Day', ar: 'اليوم' },
  time: { en: 'From', ar: 'من الساعة' },
  showCourts: { en: 'Show free courts', ar: 'اعرض الملاعب المتاحة' },
  loginNote: { en: 'You log in only to confirm a booking.', ar: 'تسجّل الدخول فقط عند تأكيد الحجز.' },
  today: { en: 'Today', ar: 'اليوم' },
  tomorrow: { en: 'Tomorrow', ar: 'غدًا' },
  courtsTitle: { en: 'Seven courts, three games', ar: 'سبعة ملاعب وثلاث رياضات' },
  courtsLead: { en: 'Every court is floodlit, cleaned daily and bookable by the hour.', ar: 'كل الملاعب مضاءة وتُنظّف يوميًا وتُحجز بالساعة.' },
  from: { en: 'from', ar: 'من' },
  perHour: { en: 'JD / hour', ar: 'د.أ / الساعة' },
  bookSport: { en: 'Book', ar: 'احجز' },
  pricesTitle: { en: 'Court hire, per hour', ar: 'أسعار الملاعب للساعة' },
  pricesLead: { en: 'Per court, not per player. Peak runs 5 PM to midnight; every other hour is off-peak.', ar: 'السعر للملعب وليس للاعب. الذروة من 5 مساءً حتى منتصف الليل، وباقي الساعات خارج الذروة.' },
  offPeak: { en: 'Off-peak', ar: 'خارج الذروة' },
  peakCol: { en: 'Peak', ar: 'الذروة' },
  membership: { en: 'Membership and monthly plans', ar: 'العضوية والخطط الشهرية' },
  matchTitle: { en: 'Short a player? Join a match.', ar: 'ينقصك لاعب؟ انضم إلى مباراة.' },
  matchLead: { en: 'Open games list their level and the spots left. Take one spot, meet players at your level, and settle your share at reception.', ar: 'تعرض المباريات المفتوحة مستواها والأماكن المتبقية. احجز مكانًا واحدًا، والعب مع لاعبين بمستواك، وادفع حصتك في الاستقبال.' },
  findMatch: { en: 'See open matches', ar: 'تصفّح المباريات المفتوحة' },
  visitTitle: { en: 'Find us', ar: 'تفضل بزيارتنا' },
  street: { en: 'Othman Naseef Street', ar: 'شارع عثمان نصيف' },
  area: { en: 'Dahyet Al-Nakheel, Amman', ar: 'ضاحية النخيل، عمّان' },
  directions: { en: 'Get directions', ar: 'الاتجاهات' },
  parking: { en: 'Free parking at the entrance', ar: 'مواقف مجانية عند المدخل' },
  rackets: { en: 'Rackets for hire at reception', ar: 'مضارب للإيجار في الاستقبال' },
  askTitle: { en: 'Questions before you play', ar: 'أسئلة قبل اللعب' },
  formTitle: { en: 'Send the team a note', ar: 'أرسل رسالة إلى الفريق' },
  name: { en: 'Name', ar: 'الاسم' },
  phone: { en: 'Phone', ar: 'رقم الهاتف' },
  preferred: { en: 'Preferred day and time', ar: 'اليوم والوقت المفضلان' },
  preferredHint: { en: 'Optional, for example “Thursdays after 8 PM”.', ar: 'اختياري، مثل «أيام الخميس بعد 8 مساءً».' },
  message: { en: 'Message', ar: 'الرسالة' },
  send: { en: 'Send message', ar: 'أرسل الرسالة' },
  sending: { en: 'Sending…', ar: 'جارٍ الإرسال…' },
  sent: { en: 'Message sent', ar: 'تم إرسال الرسالة' },
  sentBody: { en: 'The SERVA team usually replies within a few hours.', ar: 'يرد فريق سيرفا عادةً خلال بضع ساعات.' },
  sendFail: { en: 'We could not send your message. Please try again.', ar: 'تعذر إرسال الرسالة. يرجى المحاولة مرة أخرى.' },
  heroAlt: { en: 'The SERVA clubhouse behind its blue tennis court and floodlights at dusk', ar: 'مبنى نادي سيرفا خلف ملعب التنس الأزرق والأضواء عند الغروب' },
  receptionAlt: { en: 'The SERVA reception desk with rackets on the wall behind it', ar: 'مكتب استقبال سيرفا والمضارب على الجدار خلفه' },
  matchAlt: { en: 'The table tennis room inside the SERVA clubhouse', ar: 'غرفة تنس الطاولة داخل نادي سيرفا' },
}

// Club days: between midnight and 2 AM the open hours still belong to yesterday.
function clubDays() {
  const start = new Date()
  if (start.getHours() < 2) start.setDate(start.getDate() - 1)
  return Array.from({ length: 8 }, (_, i) => addDays(start, i))
}

const HOURS = Array.from({ length: 18 }, (_, i) => `${String((8 + i) % 24).padStart(2, '0')}:00`)

function isClubOpen() {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Amman', hour: '2-digit', hour12: false }).formatToParts(new Date())
  const hour = Number(parts.find((p) => p.type === 'hour')?.value || 0)
  return hour >= 8 || hour < 2
}

export default function Home() {
  const { locale } = usePreferences()
  const navigate = useNavigate()
  const days = useMemo(() => clubDays(), [])
  const [livePricing, setLivePricing] = useState(null)
  const [contactSubmitting, setContactSubmitting] = useState(false)
  const [contactError, setContactError] = useState('')
  const [booking, setBooking] = useState({ sport: 'padel', date: format(days[0], 'yyyy-MM-dd'), time: '19:00' })
  const [pastHero, setPastHero] = useState(false)
  const open = useMemo(() => isClubOpen(), [])

  useEffect(() => {
    let live = true
    api.get('/pricing').then(({ data }) => {
      if (live) setLivePricing(Object.fromEntries(data.map((row) => [row.sport, { offPeak: Number(row.offPeakPrice), peak: Number(row.peakPrice) }])))
    }).catch(() => {})
    return () => { live = false }
  }, [])

  // The phone booking bar appears once the hero (and its own button) has scrolled away.
  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > window.innerHeight * 0.7)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  function handleBooking(e) {
    e.preventDefault()
    const params = new URLSearchParams({ sport: booking.sport, date: booking.date, time: booking.time })
    navigate(`/book?${params.toString()}`)
  }

  async function handleContact(e) {
    e.preventDefault()
    setContactSubmitting(true)
    setContactError('')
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
      toast.success(pick(locale, T.sent), { description: pick(locale, T.sentBody) })
    } catch (err) {
      const data = err.response?.data
      setContactError(data?.detail || data?.message || data?.error || pick(locale, T.sendFail))
    } finally {
      setContactSubmitting(false)
    }
  }

  const t = (key) => pick(locale, T[key])
  const priceOf = (sport) => livePricing?.[sport] || C.pricing[sport]
  const dayLabel = (day, index) => {
    if (index === 0) return t('today')
    if (index === 1) return t('tomorrow')
    return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-JO-u-nu-latn' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'short' }).format(day)
  }

  function onSportKey(e) {
    const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    if (!dir) return
    e.preventDefault()
    const step = locale === 'ar' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft') ? -dir : dir
    const next = SPORTS[(SPORTS.indexOf(booking.sport) + step + SPORTS.length) % SPORTS.length]
    setBooking((b) => ({ ...b, sport: next }))
    e.currentTarget.parentElement.querySelector(`[data-sport="${next}"]`)?.focus()
  }

  return (
    <>
      <SiteHeader overlay />

      <main id="main">
        {/* ---------- Hero ---------- */}
        <section className="hero" aria-labelledby="hero-h">
          <img className="hero__photo" src={C.courts[1].image} alt={t('heroAlt')} width="1179" height="779" fetchPriority="high" />
          <div className="container hero__inner">
            <h1 id="hero-h" className="t-display hero__title">{t('heroTitle')}</h1>
            <p className="hero__lead">{t('heroLead')}</p>
            <div className="hero__actions">
              <Link className="btn btn--primary btn--lg" to="/book">{t('book')}<Arrow /></Link>
              <Link className="btn btn--secondary btn--lg hero__secondary" to="/pricing">{t('seePrices')}</Link>
            </div>
            <ul className="hero__facts tnum" role="list">
              <li><span className={`live-dot ${open ? 'live-dot--open' : 'live-dot--closed'}`} aria-hidden="true" />{open ? t('openNow') : t('closedNow')}</li>
              <li>{t('hours')}</li>
              <li>{t('courts')}</li>
              <li><span className="live-dot" aria-hidden="true" />{t('peak')}</li>
            </ul>
          </div>
        </section>

        {/* ---------- Court search ---------- */}
        <section className="finder" aria-labelledby="find-h">
          <div className="container finder__inner">
            <div className="finder__head">
              <h2 id="find-h" className="t-h2">{t('findTitle')}</h2>
              <p className="t-small">{t('findLead')}</p>
            </div>
            <form className="finder__form" onSubmit={handleBooking}>
              <div className="field finder__sports">
                <span className="field__label" id="q-sport">{t('sport')}</span>
                <div className="chips" role="radiogroup" aria-labelledby="q-sport">
                  {SPORTS.map((sport) => (
                    <button
                      key={sport}
                      type="button"
                      role="radio"
                      className="chip"
                      data-sport={sport}
                      aria-checked={booking.sport === sport}
                      tabIndex={booking.sport === sport ? 0 : -1}
                      onClick={() => setBooking((b) => ({ ...b, sport }))}
                      onKeyDown={onSportKey}
                    >
                      {pick(locale, SPORT_NAMES[sport])}
                    </button>
                  ))}
                </div>
              </div>
              <div className="field">
                <label className="field__label" htmlFor="q-date">{t('day')}</label>
                <select id="q-date" className="select" value={booking.date} onChange={(e) => setBooking((b) => ({ ...b, date: e.target.value }))}>
                  {days.map((day, i) => <option key={i} value={format(day, 'yyyy-MM-dd')}>{dayLabel(day, i)}</option>)}
                </select>
              </div>
              <div className="field">
                <label className="field__label" htmlFor="q-time">{t('time')}</label>
                <select id="q-time" className="select tnum" value={booking.time} onChange={(e) => setBooking((b) => ({ ...b, time: e.target.value }))}>
                  {HOURS.map((hour) => <option key={hour} value={hour}>{hour}</option>)}
                </select>
              </div>
              <div className="finder__submit">
                <button className="btn btn--primary btn--lg btn--block" type="submit">{t('showCourts')}<Arrow /></button>
                <p className="t-small">{t('loginNote')}</p>
              </div>
            </form>
          </div>
        </section>

        {/* ---------- Courts ---------- */}
        <section className="section" aria-labelledby="courts-h">
          <div className="container">
            <div className="section-head section-head--split">
              <h2 id="courts-h" className="t-h1">{t('courtsTitle')}</h2>
              <p className="t-lead">{t('courtsLead')}</p>
            </div>
            <ol className="courts" role="list">
              {SPORTS.map((sport) => {
                const court = COURTS[sport]
                const price = priceOf(sport)
                return (
                  <li className="court" key={sport}>
                    <figure className="court__photo">
                      <img src={court.image} alt={pick(locale, court.alt)} loading="lazy" decoding="async" />
                    </figure>
                    <div className="court__body">
                      <h3 className="court__name">{pick(locale, SPORT_NAMES[sport])}</h3>
                      <p className="court__count"><span className="court__number tnum">{court.count}</span> {pick(locale, court.countLabel)}</p>
                      <p className="court__text">{pick(locale, court.body)}</p>
                      <div className="court__foot">
                        <p className="court__price tnum">{t('from')} <strong>{price.offPeak}</strong> {t('perHour')}</p>
                        <Link className="btn btn--secondary" to={`/book?sport=${sport}`}>{t('bookSport')} {pick(locale, SPORT_NAMES[sport])}<Arrow /></Link>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ol>
          </div>
        </section>

        {/* ---------- Prices ---------- */}
        <section className="section prices" aria-labelledby="prices-h">
          <div className="container prices__inner">
            <div className="section-head">
              <h2 id="prices-h" className="t-h1">{t('pricesTitle')}</h2>
              <p className="t-lead">{t('pricesLead')}</p>
              <p><Link className="link" to="/membership">{t('membership')}</Link></p>
            </div>
            <table className="rate-table tnum">
              <thead>
                <tr><th scope="col"><span className="sr-only">{t('sport')}</span></th><th scope="col">{t('offPeak')}</th><th scope="col"><span className="live-dot" aria-hidden="true" /> {t('peakCol')}</th></tr>
              </thead>
              <tbody>
                {SPORTS.map((sport) => {
                  const price = priceOf(sport)
                  return (
                    <tr key={sport}>
                      <th scope="row">{pick(locale, SPORT_NAMES[sport])}</th>
                      <td><strong>{price.offPeak}</strong> <span>{t('perHour')}</span></td>
                      <td><strong>{price.peak}</strong> <span>{t('perHour')}</span></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* ---------- Matches ---------- */}
        <section className="section" aria-labelledby="match-h">
          <div className="container split">
            <figure className="split__photo">
              <img src={C.gallery[4].image} alt={t('matchAlt')} loading="lazy" decoding="async" />
            </figure>
            <div className="split__body">
              <h2 id="match-h" className="t-h1">{t('matchTitle')}</h2>
              <p className="t-lead">{t('matchLead')}</p>
              <div><Link className="btn btn--secondary btn--lg" to="/matchmaking">{t('findMatch')}<Arrow /></Link></div>
            </div>
          </div>
        </section>

        {/* ---------- Visit ---------- */}
        <section className="section" aria-labelledby="visit-h">
          <div className="container split split--reverse">
            <figure className="split__photo">
              <img src={C.gallery[6].image} alt={t('receptionAlt')} loading="lazy" decoding="async" />
            </figure>
            <div className="split__body visit">
              <h2 id="visit-h" className="t-h1">{t('visitTitle')}</h2>
              <address className="visit__address">
                <a href={MAP_URL} target="_blank" rel="noreferrer">{t('street')}<br />{t('area')}</a>
              </address>
              <ul className="visit__list" role="list">
                <li><Icon name="clock" /><span className="tnum">{t('hours')}</span></li>
                <li><Icon name="phone" /><span><a href={PHONE_HREF}><bdi dir="ltr">{C.contact.phone}</bdi></a> · <a href={WHATSAPP_HREF} target="_blank" rel="noreferrer">WhatsApp</a></span></li>
                <li><Icon name="pin" /><span>{t('parking')}</span></li>
                <li><Icon name="court" /><span>{t('rackets')}</span></li>
              </ul>
              <div><a className="btn btn--secondary" href={MAP_URL} target="_blank" rel="noreferrer">{t('directions')}<Icon name="external" /></a></div>
            </div>
          </div>
        </section>

        {/* ---------- Questions + note to the team ---------- */}
        <section className="section" aria-labelledby="ask-h">
          <div className="container ask">
            <div>
              <h2 id="ask-h" className="t-h1">{t('askTitle')}</h2>
              <div className="faq">
                {FAQ.map((item) => (
                  <details className="faq__item" key={item.q.en}>
                    <summary>{pick(locale, item.q)}<Icon name="plus" /></summary>
                    <p>{pick(locale, item.a)}</p>
                  </details>
                ))}
              </div>
            </div>
            <form className="contact" onSubmit={handleContact} aria-labelledby="form-h">
              <h3 id="form-h" className="t-h3">{t('formTitle')}</h3>
              <div className="contact__grid">
                <div className="field contact__full"><label className="field__label" htmlFor="c-name">{t('name')}</label><input id="c-name" className="input" name="name" required minLength="2" maxLength="120" autoComplete="name" /></div>
                <div className="field"><label className="field__label" htmlFor="c-phone">{t('phone')}</label><input id="c-phone" className="input" name="phone" required type="tel" maxLength="40" autoComplete="tel" dir="ltr" /></div>
                <div className="field"><label className="field__label" htmlFor="c-sport">{t('sport')}</label><select id="c-sport" className="select" name="sport" defaultValue="padel">{SPORTS.map((s) => <option key={s} value={s}>{pick(locale, SPORT_NAMES[s])}</option>)}</select></div>
                <div className="field contact__full"><label className="field__label" htmlFor="c-time">{t('preferred')}</label><input id="c-time" className="input" name="preferredTime" maxLength="120" aria-describedby="c-time-hint" /><span id="c-time-hint" className="field__hint">{t('preferredHint')}</span></div>
                <div className="field contact__full"><label className="field__label" htmlFor="c-msg">{t('message')}</label><textarea id="c-msg" className="textarea" name="message" required minLength="5" maxLength="3000" rows="4" /></div>
              </div>
              {contactError && <p className="notice notice--error" role="alert"><Icon name="alert" /><span>{contactError}</span></p>}
              <div><button className="btn btn--primary" type="submit" disabled={contactSubmitting}>{contactSubmitting ? <><span className="btn__spinner" aria-hidden="true" />{t('sending')}</> : t('send')}</button></div>
            </form>
          </div>
        </section>
      </main>

      <SiteFooter />
      <ActionBar visible={pastHero} />
    </>
  )
}
