/*
  SERVA club pages: /courts, /pricing, /membership, /gallery and /contact, in English and
  Arabic. One photograph hero per page, then that page's content. Prices still come from
  GET /pricing with the content.js rates as the fallback; the Visit page reuses the same
  contact form as Home.
*/
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { SERVA_CONTENT as C } from '../content'
import api from '../api'
import { ActionBar, Arrow, SiteFooter, SiteHeader } from '../site/SiteChrome'
import { MAP_URL, PHONE_HREF, WHATSAPP_HREF } from '../site/links'
import { pick, usePreferences } from '../site/preferences'
import ContactForm from '../site/ContactForm'
import Icon from '../ui/Icon'
import './home.css'
import './club.css'

const PHOTO = {
  panorama: C.gallery[0].image,
  lines: C.gallery[1].image,
  sign: C.gallery[2].image,
  pickleball: C.gallery[3].image,
  tableTennis: C.gallery[4].image,
  padel: C.gallery[5].image,
  reception: C.gallery[6].image,
  lounge: C.gallery[7].image,
}

const SPORTS = ['padel', 'tennis', 'pickleball']
const SPORT_NAMES = { padel: { en: 'Padel', ar: 'بادل' }, tennis: { en: 'Tennis', ar: 'تنس' }, pickleball: { en: 'Pickleball', ar: 'بيكلبول' } }

const COURTS = {
  padel: {
    count: 4, countLabel: { en: 'glass courts', ar: 'ملاعب زجاجية' }, image: PHOTO.padel,
    body: { en: 'Four glass-walled courts with a view across the club: the busiest game in the building.', ar: 'أربعة ملاعب بجدران زجاجية تطل على النادي: اللعبة الأكثر إقبالًا عندنا.' },
    alt: { en: 'Padel courts three and four at SERVA under a clear sky', ar: 'ملعبا البادل رقم 3 و4 في سيرفا تحت سماء صافية' },
  },
  tennis: {
    count: 2, countLabel: { en: 'full-size hard courts', ar: 'ملعبان صلبان بالحجم الكامل' }, image: PHOTO.lines,
    body: { en: 'Two full-size hard courts for long rallies, real technique and early-morning lessons.', ar: 'ملعبان صلبان بالحجم الكامل للتبادلات الطويلة والتقنية الجادة ودروس الصباح الباكر.' },
    alt: { en: 'The blue hard court surface and its white lines at SERVA', ar: 'سطح الملعب الأزرق وخطوطه البيضاء في سيرفا' },
  },
  pickleball: {
    count: 1, countLabel: { en: 'court, paddles provided', ar: 'ملعب، والمضارب متوفرة' }, image: PHOTO.pickleball,
    body: { en: 'Easy to learn and hard to stop. Bring a partner or three; paddles and balls come with the court.', ar: 'سهلة التعلّم وصعبة التوقف. أحضر شريكًا أو ثلاثة؛ المضارب والكرات متوفرة مع الملعب.' },
    alt: { en: 'A pickleball paddle and yellow balls on the SERVA court', ar: 'مضرب بيكلبول وكرات صفراء على ملعب سيرفا' },
  },
}

const INCLUDED = [
  { icon: 'sun', title: { en: 'Floodlit until 2 AM', ar: 'إضاءة حتى 2 صباحًا' }, body: { en: 'Match lighting on all seven courts, every night.', ar: 'إضاءة مباريات على الملاعب السبعة كل ليلة.' } },
  { icon: 'check', title: { en: 'Surfaces kept up daily', ar: 'عناية يومية بالأسطح' }, body: { en: 'Swept every day and resurfaced on schedule.', ar: 'تُنظّف يوميًا وتُجدّد وفق جدول منتظم.' } },
  { icon: 'pin', title: { en: 'Free parking', ar: 'مواقف مجانية' }, body: { en: 'At the entrance, a short walk from the courts.', ar: 'عند المدخل، على بُعد خطوات من الملاعب.' } },
  { icon: 'court', title: { en: 'Rackets and balls', ar: 'مضارب وكرات' }, body: { en: 'For hire at reception; pickleball paddles come with the court.', ar: 'للإيجار في الاستقبال؛ ومضارب البيكلبول متوفرة مع الملعب.' } },
  { icon: 'users', title: { en: 'Lounge and café', ar: 'صالة ومقهى' }, body: { en: 'Somewhere to sit after the match, overlooking the courts.', ar: 'مكان للجلوس بعد المباراة يطل على الملاعب.' } },
]

const HEROES = {
  '/courts': { h1: { en: 'Seven courts, three games', ar: 'سبعة ملاعب وثلاث رياضات' }, lead: { en: 'Padel, tennis and pickleball in Dahyet Al-Nakheel, floodlit and open every day until 2 AM.', ar: 'بادل وتنس وبيكلبول في ضاحية النخيل، مضاءة ومفتوحة يوميًا حتى 2 صباحًا.' }, image: PHOTO.panorama, pos: '50% 62%', alt: { en: 'The SERVA clubhouse behind its blue tennis court and floodlights at dusk', ar: 'مبنى نادي سيرفا خلف ملعب التنس الأزرق والأضواء عند الغروب' } },
  '/pricing': { h1: { en: 'Court prices', ar: 'أسعار الملاعب' }, lead: { en: 'Per court, per hour, in Jordanian dinars. No membership needed to book.', ar: 'لكل ملعب وللساعة، بالدينار الأردني. لا حاجة إلى عضوية للحجز.' }, image: PHOTO.lounge, pos: '50% 45%', alt: { en: 'The SERVA lounge with a view over the courts', ar: 'صالة سيرفا المطلة على الملاعب' } },
  '/membership': { h1: { en: 'Membership', ar: 'العضوية' }, lead: { en: 'For players who book every week: court hours included and a lower rate on the rest.', ar: 'للاعبين الذين يحجزون كل أسبوع: ساعات لعب مشمولة وسعر أقل لباقي الساعات.' }, image: PHOTO.reception, pos: '50% 55%', alt: { en: 'The SERVA reception desk with rackets on the wall behind it', ar: 'مكتب استقبال سيرفا والمضارب على الجدار خلفه' } },
  '/gallery': { h1: { en: 'The courts and the clubhouse', ar: 'الملاعب والنادي' }, lead: { en: 'Seven floodlit courts, a lounge and a table tennis room in Dahyet Al-Nakheel.', ar: 'سبعة ملاعب مضاءة وصالة وغرفة تنس طاولة في ضاحية النخيل.' }, image: PHOTO.sign, pos: '50% 45%', alt: { en: 'The SERVA sign on the white clubhouse tower', ar: 'لافتة سيرفا على برج النادي الأبيض' } },
  '/contact': { h1: { en: 'Visit SERVA', ar: 'زُر سيرفا' }, lead: { en: 'Othman Naseef Street, Dahyet Al-Nakheel, Amman. Open every day from 8 AM to 2 AM.', ar: 'شارع عثمان نصيف، ضاحية النخيل، عمّان. مفتوح يوميًا من 8 صباحًا حتى 2 صباحًا.' }, image: PHOTO.panorama, pos: '50% 62%', alt: { en: 'The SERVA clubhouse behind its blue tennis court and floodlights at dusk', ar: 'مبنى نادي سيرفا خلف ملعب التنس الأزرق والأضواء عند الغروب' } },
}

const T = {
  perHour: { en: 'JD / hour', ar: 'د.أ / الساعة' },
  from: { en: 'from', ar: 'من' },
  book: { en: 'Book', ar: 'احجز' },
  included: { en: 'Every court comes with', ar: 'كل ملعب يشمل' },
  pricesTitle: { en: 'Per court, per hour', ar: 'لكل ملعب وللساعة' },
  pricesLead: { en: 'Peak runs 5 PM to midnight. Off-peak is 8 AM to 5 PM and midnight to 2 AM.', ar: 'الذروة من 5 مساءً حتى منتصف الليل. خارج الذروة من 8 صباحًا حتى 5 مساءً ومن منتصف الليل حتى 2 صباحًا.' },
  offPeak: { en: 'Off-peak', ar: 'خارج الذروة' },
  peak: { en: 'Peak', ar: 'الذروة' },
  sport: { en: 'Sport', ar: 'الرياضة' },
  check: { en: 'Check availability', ar: 'تحقق من التوفر' },
  seeMembership: { en: 'Playing every week? See membership', ar: 'تلعب كل أسبوع؟ اطّلع على العضوية' },
  tiersTitle: { en: 'Three ways to play regularly', ar: 'ثلاث طرق للعب بانتظام' },
  tiersLead: { en: 'Anyone can book at the hourly rate with a free account. Membership adds included hours and discounts; change or cancel your tier at any time.', ar: 'يمكن لأي شخص الحجز بالسعر بالساعة بحساب مجاني. العضوية تضيف ساعات مشمولة وخصومات، ويمكنك تغيير مستواك أو إلغاؤه في أي وقت.' },
  free: { en: 'Free', ar: 'مجانًا' },
  perMonth: { en: 'JD a month', ar: 'د.أ شهريًا' },
  popular: { en: 'Most chosen', ar: 'الأكثر اختيارًا' },
  joinAtReception: { en: 'Ask about joining', ar: 'استفسر عن الانضمام' },
  createAccount: { en: 'Create a free account', ar: 'أنشئ حسابًا مجانيًا' },
  photosTitle: { en: 'Around the club', ar: 'جولة في النادي' },
  visitTitle: { en: 'How to find us', ar: 'كيف تصل إلينا' },
  street: { en: 'Othman Naseef Street', ar: 'شارع عثمان نصيف' },
  area: { en: 'Dahyet Al-Nakheel, Amman', ar: 'ضاحية النخيل، عمّان' },
  hours: { en: 'Every day, 08:00 – 02:00', ar: 'يوميًا، 08:00 – 02:00' },
  parking: { en: 'Free parking at the entrance', ar: 'مواقف مجانية عند المدخل' },
  directions: { en: 'Get directions', ar: 'الاتجاهات' },
}

function usePricing() {
  const [live, setLive] = useState({})
  useEffect(() => {
    let alive = true
    api.get('/pricing').then(({ data }) => {
      if (alive) setLive(Object.fromEntries(data.map((row) => [row.sport, { offPeak: Number(row.offPeakPrice), peak: Number(row.peakPrice) }])))
    }).catch(() => {})
    return () => { alive = false }
  }, [])
  return (sport) => live[sport] || C.pricing[sport]
}

function CourtsBody({ priceOf, t, locale }) {
  return (
    <>
      <section className="section" aria-label={pick(locale, HEROES['/courts'].h1)}>
        <div className="container">
          <ol className="courts" role="list">
            {SPORTS.map((sport) => {
              const court = COURTS[sport]
              const price = priceOf(sport)
              return (
                <li className="court" key={sport}>
                  <figure className="court__photo"><img src={court.image} alt={pick(locale, court.alt)} loading="lazy" decoding="async" /></figure>
                  <div className="court__body">
                    <h2 className="court__name">{pick(locale, SPORT_NAMES[sport])}</h2>
                    <p className="court__count"><span className="court__number tnum">{court.count}</span> {pick(locale, court.countLabel)}</p>
                    <p className="court__text">{pick(locale, court.body)}</p>
                    <div className="court__foot">
                      <p className="court__price tnum">{t('from')} <strong>{price.offPeak}</strong> {t('perHour')}</p>
                      <Link className="btn btn--secondary" to={`/book?sport=${sport}`}>{t('book')} {pick(locale, SPORT_NAMES[sport])}<Arrow /></Link>
                    </div>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      </section>
      <section className="section" aria-labelledby="included-h">
        <div className="container split split--reverse">
          <figure className="split__photo"><img src={PHOTO.lounge} alt={pick(locale, HEROES['/pricing'].alt)} loading="lazy" decoding="async" /></figure>
          <div className="split__body">
            <h2 id="included-h" className="t-h1">{t('included')}</h2>
            <ul className="included" role="list">
              {INCLUDED.map((item) => (
                <li key={item.title.en}><Icon name={item.icon} /><div><strong>{pick(locale, item.title)}</strong><p>{pick(locale, item.body)}</p></div></li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  )
}

function PricingBody({ priceOf, t, locale }) {
  return (
    <section className="section" aria-labelledby="prices-h">
      <div className="container prices__inner">
        <div className="section-head">
          <h2 id="prices-h" className="t-h1">{t('pricesTitle')}</h2>
          <p className="t-lead">{t('pricesLead')}</p>
          <div className="club-actions">
            <Link className="btn btn--primary btn--lg" to="/book">{t('check')}<Arrow /></Link>
          </div>
          <p><Link className="link" to="/membership">{t('seeMembership')}</Link></p>
        </div>
        <table className="rate-table tnum">
          <thead>
            <tr><th scope="col"><span className="sr-only">{t('sport')}</span></th><th scope="col">{t('offPeak')}</th><th scope="col"><span className="live-dot" aria-hidden="true" /> {t('peak')}</th></tr>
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
  )
}

function MembershipBody({ t, locale }) {
  const en = locale === 'en'
  return (
    <section className="section" aria-labelledby="tiers-h">
      <div className="container">
        <div className="section-head">
          <h2 id="tiers-h" className="t-h1">{t('tiersTitle')}</h2>
          <p className="t-lead">{t('tiersLead')}</p>
        </div>
        <ol className="tiers" role="list">
          {C.membership.map((tier) => (
            <li className={`tier${tier.popular ? ' tier--popular' : ''}`} key={tier.key}>
              <div className="tier__head">
                <h3 className="tier__name">{en ? tier.enTitle : tier.arTitle}</h3>
                {tier.popular && <span className="tier__badge">{t('popular')}</span>}
              </div>
              <p className="tier__price tnum">{tier.price === 0 ? <strong>{t('free')}</strong> : <><strong>{tier.price}</strong> {t('perMonth')}</>}</p>
              <p className="tier__body">{en ? tier.enBody : tier.arBody}</p>
              <ul className="tier__list" role="list">
                {(en ? tier.enBenefits : tier.arBenefits).map((benefit) => <li key={benefit}><Icon name="check" />{benefit}</li>)}
              </ul>
              {tier.price === 0
                ? <Link className="btn btn--secondary btn--block" to="/register">{t('createAccount')}</Link>
                : <Link className={`btn btn--block ${tier.popular ? 'btn--primary' : 'btn--secondary'}`} to="/contact">{t('joinAtReception')}</Link>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function GalleryBody({ t }) {
  return (
    <section className="section" aria-labelledby="photos-h">
      <div className="container">
        <h2 id="photos-h" className="sr-only">{t('photosTitle')}</h2>
        <ul className="gallery" role="list">
          {C.gallery.slice(1).map((item, i) => (
            <li key={item.image} className={`gallery__item gallery__item--${i % 5}`}>
              <img src={item.image} alt={item.alt} loading="lazy" decoding="async" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function ContactBody({ t }) {
  return (
    <section className="section" aria-labelledby="visit-h">
      <div className="container ask">
        <div className="visit">
          <h2 id="visit-h" className="t-h1">{t('visitTitle')}</h2>
          <address className="visit__address"><a href={MAP_URL} target="_blank" rel="noreferrer">{t('street')}<br />{t('area')}</a></address>
          <ul className="visit__list" role="list">
            <li><Icon name="clock" /><span className="tnum">{t('hours')}</span></li>
            <li><Icon name="phone" /><span><a href={PHONE_HREF}><bdi dir="ltr">{C.contact.phone}</bdi></a> · <a href={WHATSAPP_HREF} target="_blank" rel="noreferrer">WhatsApp</a></span></li>
            <li><Icon name="pin" /><span>{t('parking')}</span></li>
          </ul>
          <div><a className="btn btn--secondary" href={MAP_URL} target="_blank" rel="noreferrer">{t('directions')}<Icon name="external" /></a></div>
        </div>
        <ContactForm idPrefix="visit" />
      </div>
    </section>
  )
}

export default function ClubPage() {
  const path = useLocation().pathname
  const { locale } = usePreferences()
  const priceOf = usePricing()
  const [pastHero, setPastHero] = useState(false)
  const t = (key) => pick(locale, T[key])
  const hero = HEROES[path] || HEROES['/pricing']

  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > window.innerHeight * 0.45)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const props = { priceOf, t, locale }
  return (
    <>
      <SiteHeader overlay />
      <main id="main">
        <section className="hero hero--page" aria-labelledby="page-h">
          <img className="hero__photo" src={hero.image} alt={pick(locale, hero.alt)} style={{ objectPosition: hero.pos }} fetchPriority="high" />
          <div className="container hero__inner">
            <h1 id="page-h" className="t-display hero__title">{pick(locale, hero.h1)}</h1>
            <p className="hero__lead">{pick(locale, hero.lead)}</p>
          </div>
        </section>
        {path === '/courts' && <CourtsBody {...props} />}
        {path === '/pricing' && <PricingBody {...props} />}
        {path === '/membership' && <MembershipBody {...props} />}
        {path === '/gallery' && <GalleryBody {...props} />}
        {path === '/contact' && <ContactBody {...props} />}
      </main>
      <SiteFooter />
      <ActionBar visible={pastHero} />
    </>
  )
}
