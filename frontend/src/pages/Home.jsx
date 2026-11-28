/*
  SERVA home page. Plan (tasteskill 2.5.1):
  1. kind: place (a racket club people come to), page type place, site-kind other.
  2. deal: brand palette from the club's own colours (white render, limestone terrace, the logo's
     court blue #015fa7) through start.mjs brand; type Albert Sans (Nunito and Besley skipped: both
     clash with the SERVA wordmark's geometric caps), IBM Plex Sans Arabic for Arabic; place hero;
     nav-split, footer-columns, colour-band, buttons solid, mark: the client's logo; the offer as
     two groups beside one photograph (8 photographs in all), the place composition (pair) not
     used, type moment address, rooms layout not used; moments photo-chapters (the three sports)
     and word-highlight (the statement).
  Sections: hero (panorama, 1) · visit (address moment, reception, 1) · courts (photo-chapters,
  padel, court lines, pickleball, 3 live) · rates (two groups of rows, lounge, 1) · matchmaking
  (rows beside table tennis, 1) · statement (word-highlight, 1) · questions (answers and the note
  to the team, 1-2) · book (the court search beside the logo sign, 1) · footer.closing (1).
  Motion: hero entrance (the name of the place first, then the button); photo-chapters (three
  sports in the space of one section); word-highlight (the one claim, read word by word); hover.
*/
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { SERVA_CONTENT as C } from '../content'
import api from '../api'
import useSiteKit from '../site/useSiteKit'
import { ActionBar, Arrow, MAP_URL, SiteFooter, SiteHeader } from '../site/SiteChrome'

const T = (locale, value) => value?.[locale] ?? value?.en ?? value

const SPORT_NAMES = {
  padel: { en: 'Padel', ar: 'بادل' },
  tennis: { en: 'Tennis', ar: 'تنس' },
  pickleball: { en: 'Pickleball', ar: 'بيكلبول' },
}

const CHAPTERS = {
  padel: {
    title: { en: 'Padel: four glass courts', ar: 'بادل: أربعة ملاعب زجاجية' },
    alt: 'Padel courts three and four at SERVA under a clear sky',
  },
  tennis: {
    title: { en: 'Tennis: two full-size hard courts', ar: 'تنس: ملعبان صلبان بالحجم الكامل' },
    alt: 'The blue hard court surface and its white lines at SERVA',
  },
  pickleball: {
    title: { en: 'Pickleball: one court, paddles provided', ar: 'بيكلبول: ملعب واحد والمضارب متوفرة' },
    alt: 'A pickleball paddle and yellow balls on the SERVA court',
  },
}

const FAQ = [
  { q: { en: 'How far ahead can I book?', ar: 'إلى أي مدى يمكنني الحجز مسبقًا؟' }, a: { en: 'Up to seven days ahead, by the hour. Members can also hold a weekly slot.', ar: 'حتى سبعة أيام مسبقًا وبالساعة. ويمكن للأعضاء تثبيت موعد أسبوعي.' } },
  { q: { en: 'Can I hire a racket?', ar: 'هل يمكنني استئجار مضرب؟' }, a: { en: 'Yes. Rackets and balls are at reception, and pickleball paddles come with the court.', ar: 'نعم. المضارب والكرات متوفرة في الاستقبال، ومضارب البيكلبول متوفرة مع الملعب.' } },
  { q: { en: 'When is the club open?', ar: 'ما هي ساعات العمل؟' }, a: { en: 'Every day from 8:00 AM until 2:00 AM.', ar: 'يوميًا من الساعة 8 صباحًا حتى 2 صباحًا.' } },
]

export default function Home() {
  const [locale, setLocale] = useState(() => localStorage.getItem('serva-locale') || 'en')
  const [theme, setTheme] = useState(() => localStorage.getItem('serva-theme-v2') || 'light')
  const [livePricing, setLivePricing] = useState(null)
  const [submitted, setSubmitted] = useState(false)
  const [contactSubmitting, setContactSubmitting] = useState(false)
  const [contactError, setContactError] = useState('')
  const [booking, setBooking] = useState({ sport: 'padel', date: '', time: '19:00' })

  useSiteKit()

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

  const openStatus = useMemo(() => {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Amman', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date())
    const hour = Number(parts.find((p) => p.type === 'hour')?.value || 0)
    return hour >= 8 || hour < 2
  }, [])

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

  const en = locale === 'en'
  const priceOf = (sport) => livePricing?.[sport] || C.pricing[sport]
  const bookLabel = en ? 'Book a court' : 'احجز ملعبًا'

  return (
    <>
      <SiteHeader locale={locale} theme={theme} onLocale={() => setLocale(en ? 'ar' : 'en')} onTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')} />

      <main id="top">
        <section className="hero hero--place" data-enter aria-labelledby="hero-h">
          <img className="hero__bg" data-phone-fill src={C.courts[1].image} alt="The SERVA clubhouse behind its blue tennis court and floodlights at dusk" style={{ '--ly-pos': '50% 62%' }} fetchPriority="high" />
          <div className="wrap"><div className="hero-text">
            <div className="hero__text">
              <h1 id="hero-h">{en ? 'Padel, tennis and pickleball in Amman' : 'بادل وتنس وبيكلبول في عمّان'}</h1>
              <p className="hero__lead">{en ? 'Seven floodlit courts in Dahyet Al-Nakheel, open every day from 8 AM to 2 AM.' : 'سبعة ملاعب مضاءة في ضاحية النخيل، مفتوحة يوميًا من 8 صباحًا حتى 2 صباحًا.'}</p>
              <div className="btn-row"><Link className="btn btn--primary" to="/book">{bookLabel}<Arrow /></Link></div>
            </div>
          </div></div>
        </section>

        <section className="section" id="visit" data-place="visit" aria-labelledby="visit-h">
          <div className="wrap">
            <h2 id="visit-h">{en ? 'Find us' : 'تفضل بزيارتنا'}</h2>
            <p className="type-moment"><a className="link" href={MAP_URL} target="_blank" rel="noreferrer">{en ? 'Othman Naseef Street, Dahyet Al-Nakheel' : 'شارع عثمان نصيف، ضاحية النخيل'}</a></p>
            <div className="grid grid--top">
              <div className="visit visit--card span-6">
                <div className="visit__head">
                  <p className="t-small">{openStatus ? (en ? 'Open now, until 2 AM' : 'مفتوح الآن حتى 2 صباحًا') : (en ? 'Closed, opens at 8 AM' : 'مغلق، يفتح 8 صباحًا')}</p>
                </div>
                <div className="visit__cols">
                  <div className="visit__col stack-4">
                    <address className="visit__address">{en ? <>Othman Naseef Street<br />Dahyet Al-Nakheel, Amman</> : <>شارع عثمان نصيف<br />ضاحية النخيل، عمّان</>}</address>
                  </div>
                  <div className="visit__col stack-4">
                    <dl className="hours"><dt>{en ? 'Every day' : 'يوميًا'}</dt><dd>{en ? '8 AM to 2 AM' : '8 ص حتى 2 ص'}</dd></dl>
                    <p><a className="link" href="tel:+962799086077">{C.contact.phone}</a> · <a className="link" href={`https://wa.me/962${C.contact.whatsapp.slice(1)}`} target="_blank" rel="noreferrer">WhatsApp</a></p>
                  </div>
                </div>
                <ul className="visit__rows">
                  <li><span>{en ? 'Parking' : 'المواقف'}</span><span>{en ? 'Free, at the entrance' : 'مجانية عند المدخل'}</span></li>
                  <li><span>{en ? 'Rackets' : 'المضارب'}</span><span>{en ? 'For hire at reception' : 'للإيجار في الاستقبال'}</span></li>
                </ul>
                <div className="btn-row"><a className="btn btn--secondary" href={MAP_URL} target="_blank" rel="noreferrer">{en ? 'Get directions' : 'الاتجاهات'}</a></div>
              </div>
              <figure className="pl-photo pl-photo--end span-6 start-7" style={{ '--pl-r': 1.333 }}>
                <img src={C.gallery[6].image} alt="The SERVA reception desk with rackets on the wall behind it" loading="lazy" />
              </figure>
            </div>
          </div>
        </section>

        <section className="section" id="courts" data-moment="photo-chapters" aria-labelledby="courts-h">
          <div className="wrap mo-ph">
            <div className="mo-ph__head">
              <h2 id="courts-h">{en ? 'Seven courts, three sports' : 'سبعة ملاعب وثلاث رياضات'}</h2>
              <p>{en ? 'Every court is floodlit until 2 AM and booked by the hour, up to a week ahead.' : 'كل الملاعب مضاءة حتى 2 صباحًا وتُحجز بالساعة حتى أسبوع مسبقًا.'}</p>
            </div>
            <ol className="mo-ph__list">
              {C.courts.map((court) => {
                const image = court.key === 'tennis' ? C.gallery[1].image : court.image
                return (
                  <li className="mo-ph__ch" key={court.key}>
                    <figure className="mo-ph__pic"><img src={image} alt={CHAPTERS[court.key].alt} width="1600" height="1067" loading="lazy" /></figure>
                    <h3>{T(locale, CHAPTERS[court.key].title)}</h3>
                    <p>{T(locale, court.description)} <Link className="link" to={`/book?sport=${court.key}`}>{en ? `Book ${SPORT_NAMES[court.key].en.toLowerCase()}` : `احجز ${SPORT_NAMES[court.key].ar}`}</Link></p>
                  </li>
                )
              })}
            </ol>
          </div>
        </section>

        <section className="section" id="rates" aria-labelledby="rates-h">
          <div className="wrap">
            <div className="section-head section-head--row">
              <div><h2 id="rates-h">{en ? 'Court hire and membership' : 'حجز الملاعب والعضوية'}</h2></div>
              <p>{en ? 'Per court, per hour, in Jordanian dinars.' : 'لكل ملعب وللساعة، بالدينار الأردني.'}</p>
            </div>
            <div className="grid grid--top">
              <div className="span-3">
                <p className="group__label">{en ? 'Per hour' : 'للساعة'}</p>
                <ul className="rows">
                  {['padel', 'tennis', 'pickleball'].map((sport) => {
                    const price = priceOf(sport)
                    return (
                      <li key={sport}>
                        <span className="rows__name">{T(locale, SPORT_NAMES[sport])}<small>{en ? `Peak ${price.peak} JD` : `الذروة ${price.peak} دينار`}</small></span>
                        <span className="rows__value">{en ? `${price.offPeak} JD` : `${price.offPeak} دينار`}</span>
                      </li>
                    )
                  })}
                </ul>
                <p className="rates-hours t-small">{en ? 'Peak is 5 PM to midnight. Every other hour is off-peak.' : 'الذروة من 5 مساءً حتى منتصف الليل، وباقي الساعات خارج الذروة.'}</p>
              </div>
              <div className="span-3">
                <p className="group__label">{en ? 'Monthly membership' : 'العضوية الشهرية'}</p>
                <ul className="rows">
                  {C.membership.map((tier) => (
                    <li key={tier.key}>
                      <span className="rows__name">{en ? tier.enTitle : tier.arTitle}<small>{en ? tier.enBenefits[0] : (tier.arBenefits[0] || tier.arBody)}</small></span>
                      <span className="rows__value">{tier.price === 0 ? (en ? 'Free' : 'مجانًا') : (en ? `${tier.price} JD` : `${tier.price} دينار`)}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <figure className="pl-photo pl-photo--end span-6 start-7" style={{ '--pl-r': 1.333 }}>
                <img src={C.gallery[7].image} alt="The SERVA lounge with a view over the courts" loading="lazy" />
              </figure>
            </div>
          </div>
        </section>

        <section className="section" id="matchmaking" aria-labelledby="match-h">
          <div className="wrap grid grid--top">
            <div className="span-6">
              <div className="section-head">
                <h2 id="match-h">{en ? 'Join a match without a full group' : 'انضم إلى مباراة بدون مجموعة كاملة'}</h2>
                <p>{en ? 'Pick an open padel, tennis or pickleball game, take one spot and meet players at your level.' : 'اختر مباراة بادل أو تنس أو بيكلبول مفتوحة، واحجز مكانًا واحدًا وتعرّف على لاعبين بمستواك.'}</p>
              </div>
              <ul className="rows">
                <li><span className="rows__name">{en ? 'See the open games' : 'تصفّح المباريات المفتوحة'}<small>{en ? 'Every match shows its level and the spots left.' : 'كل مباراة تعرض مستواها والأماكن المتبقية.'}</small></span></li>
                <li><span className="rows__name">{en ? 'Reserve one spot' : 'احجز مكانًا واحدًا'}<small>{en ? 'No need to bring three friends.' : 'لا حاجة لإحضار ثلاثة أصدقاء.'}</small></span></li>
                <li><span className="rows__name">{en ? 'Pay at the club' : 'ادفع في النادي'}<small>{en ? 'Settle your share at reception when you arrive.' : 'ادفع حصتك في الاستقبال عند وصولك.'}</small></span></li>
              </ul>
              <div className="btn-row"><Link className="btn btn--secondary" to="/matchmaking">{en ? 'Find a match' : 'ابحث عن مباراة'}</Link></div>
            </div>
            <figure className="pl-photo pl-photo--end span-6 start-7" style={{ '--pl-r': 1.333 }}>
              <img src={C.gallery[4].image} alt="The table tennis room inside the SERVA clubhouse" loading="lazy" />
            </figure>
          </div>
        </section>

        <section className="section statement" id="club" data-moment="word-highlight" aria-label={en ? 'The club' : 'النادي'}>
          <div className="wrap">
            <p className="t-label">{en ? 'The club' : 'النادي'}</p>
            <p className="mo-wh__text">{en
              ? <>Every court at SERVA is floodlit, maintained daily and open until <strong>2 AM</strong>, so a game after work never has to be rushed and the lounge is there when it ends.</>
              : <>كل ملعب في سيرفا مضاء ويُعتنى به يوميًا ومفتوح حتى <strong>2 صباحًا</strong>، فلا تستعجل مباراتك بعد العمل، والصالة بانتظارك بعدها.</>}</p>
          </div>
        </section>

        <section className="section" id="questions" aria-labelledby="ask-h">
          <div className="wrap grid grid--top">
            <div className="span-6">
              <div className="section-head"><h2 id="ask-h">{en ? 'Questions before you play' : 'أسئلة قبل اللعب'}</h2></div>
              <div className="faq">
                {FAQ.map((item) => <div className="faq__item" key={item.q.en}><h3>{T(locale, item.q)}</h3><p>{T(locale, item.a)}</p></div>)}
              </div>
            </div>
            <div className="panel-alt span-6 start-7">
              <form className="site-form" onSubmit={handleContact}>
                <div className="field field--full"><label htmlFor="c-name">{en ? 'Name' : 'الاسم'}</label><input id="c-name" name="name" required minLength="2" maxLength="120" autoComplete="name" /></div>
                <div className="field"><label htmlFor="c-phone">{en ? 'Phone' : 'رقم الهاتف'}</label><input id="c-phone" name="phone" required type="tel" maxLength="40" autoComplete="tel" /></div>
                <div className="field"><label htmlFor="c-sport">{en ? 'Sport' : 'الرياضة'}</label><select id="c-sport" name="sport" defaultValue="padel"><option value="padel">Padel</option><option value="tennis">Tennis</option><option value="pickleball">Pickleball</option></select></div>
                <div className="field field--full"><label htmlFor="c-time">{en ? 'Preferred time' : 'الوقت المفضل'}</label><input id="c-time" name="preferredTime" maxLength="120" /></div>
                <div className="field field--full"><label htmlFor="c-msg">{en ? 'Message' : 'الرسالة'}</label><textarea id="c-msg" name="message" required minLength="5" maxLength="3000" rows="4" /></div>
                {contactError && <p className="form-feedback is-error" role="alert">{contactError}</p>}
                {submitted && <p className="form-feedback" role="status">{en ? 'Your message is with the SERVA team. We reply within a few hours.' : 'وصلت رسالتك إلى فريق سيرفا. نرد خلال بضع ساعات.'}</p>}
                <div className="btn-row"><button className="btn btn--secondary" type="submit" disabled={contactSubmitting}>{contactSubmitting ? (en ? 'Sending' : 'جارٍ الإرسال') : (en ? 'Send a message' : 'أرسل رسالة')}</button></div>
                <p className="t-small muted">{en ? 'We reply within a few hours.' : 'نرد خلال بضع ساعات.'}</p>
              </form>
            </div>
          </div>
        </section>

        <section className="section" id="book" aria-labelledby="book-h">
          <div className="wrap">
            <div className="section-head section-head--row">
              <div><h2 id="book-h">{en ? 'Check a free court' : 'تحقق من ملعب متاح'}</h2></div>
              <p>{en ? 'Pick a sport and a time; the next step shows every open court.' : 'اختر الرياضة والوقت، والخطوة التالية تعرض كل الملاعب المتاحة.'}</p>
            </div>
            <div className="grid grid--top">
              <figure className="pl-photo span-6" style={{ '--pl-r': 1.333 }}>
                <img src={C.gallery[2].image} alt="The SERVA sign on the white clubhouse tower" loading="lazy" />
              </figure>
              <div className="panel-alt span-6 start-7">
                <form className="site-form" onSubmit={handleBooking}>
                  <div className="field field--full"><label htmlFor="q-sport">{en ? 'Sport' : 'الرياضة'}</label><select id="q-sport" value={booking.sport} onChange={(e) => setBooking((b) => ({ ...b, sport: e.target.value }))}><option value="padel">Padel</option><option value="tennis">Tennis</option><option value="pickleball">Pickleball</option></select></div>
                  <div className="field"><label htmlFor="q-date">{en ? 'Date' : 'التاريخ'}</label><input id="q-date" type="date" value={booking.date} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setBooking((b) => ({ ...b, date: e.target.value }))} /></div>
                  <div className="field"><label htmlFor="q-time">{en ? 'Time' : 'الوقت'}</label><select id="q-time" value={booking.time} onChange={(e) => setBooking((b) => ({ ...b, time: e.target.value }))}><option>17:00</option><option>19:00</option><option>21:00</option><option>23:00</option><option>00:00</option></select></div>
                  <div className="btn-row"><button className="btn btn--secondary" type="submit">{en ? 'Check availability' : 'تحقق من التوفر'}</button></div>
                  <p className="t-small muted">{en ? 'Free to look; you sign in to confirm.' : 'التصفح مجاني، وتسجّل الدخول للتأكيد.'}</p>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter locale={locale} />
      <ActionBar locale={locale} />
    </>
  )
}
