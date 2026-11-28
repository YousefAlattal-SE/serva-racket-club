/*
  SERVA club pages: /courts, /pricing, /membership, /gallery and /contact.
  Same kind, palette, type and chrome as the home page (see the plan at the top of Home.jsx):
  the place hero with one of the club's photographs, then one or two sections, then the footer.
  Prices still come from GET /api/pricing, with the content.js rates as the fallback.
*/
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { SERVA_CONTENT as C } from '../content'
import api from '../api'
import useSiteKit from '../site/useSiteKit'
import { ActionBar, Arrow, MAP_URL, SiteFooter, SiteHeader } from '../site/SiteChrome'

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

const COURTS = [
  {
    key: 'padel',
    name: 'Padel',
    count: 'Four courts',
    description: 'Four glass-walled courts with a view across the club, the busiest game in the building.',
    image: PHOTO.padel,
    alt: 'Padel courts three and four at SERVA under a clear sky',
  },
  {
    key: 'tennis',
    name: 'Tennis',
    count: 'Two courts',
    description: 'Two full-size hard courts for long rallies, real technique and Saturday-morning lessons.',
    image: PHOTO.lines,
    alt: 'The blue hard court surface and its white lines at SERVA',
  },
  {
    key: 'pickleball',
    name: 'Pickleball',
    count: 'One court',
    description: 'Easy to learn and hard to stop: bring three friends and settle it in an hour.',
    image: PHOTO.pickleball,
    alt: 'A pickleball paddle and yellow balls on the SERVA court',
  },
]

const INCLUDED = [
  ['Floodlit until 2 AM', 'Match lighting on all seven courts, every night.'],
  ['Surfaces kept up daily', 'Swept every day and resurfaced on schedule.'],
  ['Free parking', 'Park at the entrance, a short walk from the courts.'],
  ['Rackets and balls', 'For hire at reception; pickleball paddles come with the court.'],
]

const HEROES = {
  '/courts': { h1: 'Seven courts, three ways to play', lead: 'Padel, tennis and pickleball in Dahyet Al-Nakheel, floodlit and open every day until 2 AM.', image: PHOTO.panorama, alt: 'The SERVA clubhouse behind its blue tennis court and floodlights at dusk', pos: '50% 62%' },
  '/pricing': { h1: 'Court prices at SERVA', lead: 'Per court, per hour, in Jordanian dinars. No membership needed to book.', image: PHOTO.lounge, alt: 'The SERVA lounge with a view over the courts', pos: '50% 50%' },
  '/membership': { h1: 'Membership at SERVA', lead: 'For players who book every week: court hours included and a lower rate on the rest.', image: PHOTO.reception, alt: 'The SERVA reception desk with rackets on the wall behind it', pos: '50% 55%' },
  '/gallery': { h1: 'The courts and the clubhouse', lead: 'Seven floodlit courts, a lounge and a table tennis room in Dahyet Al-Nakheel.', image: PHOTO.sign, alt: 'The SERVA sign on the white clubhouse tower', pos: '50% 45%' },
  '/contact': { h1: 'Visit SERVA in Dahyet Al-Nakheel', lead: 'Othman Naseef Street, Amman. Open every day from 8 AM to 2 AM.', image: PHOTO.reception, alt: 'The SERVA reception desk with rackets on the wall behind it', pos: '50% 55%' },
}

function PriceRows({ livePricing }) {
  return (
    <ul className="rows">
      {COURTS.map((court) => {
        const price = livePricing[court.key] || C.pricing[court.key]
        return (
          <li key={court.key}>
            <span className="rows__name">{court.name}<small>Peak {price.peak} JD, 5 PM to midnight</small></span>
            <span className="rows__value">{price.offPeak} JD</span>
          </li>
        )
      })}
    </ul>
  )
}

function CourtsBody({ livePricing }) {
  return (
    <>
      <section className="section" id="courts-list" aria-labelledby="courts-list-h">
        <div className="wrap">
          <div className="section-head section-head--row">
            <div><h2 id="courts-list-h">Pick a court</h2></div>
            <p>Booked by the hour, up to seven days ahead.</p>
          </div>
          <div className="grid grid--top">
            {COURTS.map((court) => {
              const price = livePricing[court.key] || C.pricing[court.key]
              return (
                <article className="span-4 stack-4" key={court.key}>
                  <Link className="pl-photo m-zoom" to={`/book?sport=${court.key}`} style={{ '--pl-r': 1.333, display: 'block', overflow: 'hidden' }}>
                    <img src={court.image} alt={court.alt} loading="lazy" />
                  </Link>
                  <h3 className="t-card">{court.name}: {court.count.toLowerCase()}</h3>
                  <p>{court.description}</p>
                  <p className="muted">From {price.offPeak} JD an hour, {price.peak} JD at peak</p>
                  <p><Link className="link" to={`/book?sport=${court.key}`}>Book {court.name.toLowerCase()}<Arrow /></Link></p>
                </article>
              )
            })}
          </div>
        </div>
      </section>
      <section className="section" id="included" aria-labelledby="included-h">
        <div className="wrap grid grid--top">
          <div className="span-6">
            <div className="section-head"><h2 id="included-h">Every court comes with</h2></div>
            <ul className="rows">
              {INCLUDED.map(([name, line]) => <li key={name}><span className="rows__name">{name}<small>{line}</small></span></li>)}
            </ul>
          </div>
          <figure className="pl-photo pl-photo--end span-6 start-7" style={{ '--pl-r': 1.333 }}>
            <img src={PHOTO.tableTennis} alt="The table tennis room inside the SERVA clubhouse" loading="lazy" />
          </figure>
        </div>
      </section>
    </>
  )
}

function PricingBody({ livePricing }) {
  return (
    <section className="section" id="prices" aria-labelledby="prices-h">
      <div className="wrap grid grid--top">
        <div className="span-6">
          <div className="section-head"><h2 id="prices-h">Per court, per hour</h2><p>Off-peak is 8 AM to 5 PM and midnight to 2 AM.</p></div>
          <PriceRows livePricing={livePricing} />
          <div className="btn-row" style={{ marginTop: 'var(--s-6)' }}><Link className="btn btn--secondary" to="/book">Check availability</Link></div>
        </div>
        <figure className="pl-photo pl-photo--end span-6 start-7" style={{ '--pl-r': 1.333 }}>
          <img src={PHOTO.padel} alt="Padel courts three and four at SERVA under a clear sky" loading="lazy" />
        </figure>
      </div>
    </section>
  )
}

function MembershipBody() {
  return (
    <section className="section" id="tiers" aria-labelledby="tiers-h">
      <div className="wrap">
        <div className="section-head section-head--row">
          <div><h2 id="tiers-h">Three ways to belong</h2></div>
          <p>Change or cancel your tier at any time.</p>
        </div>
        <div className="grid grid--top">
          {C.membership.map((tier) => (
            <div className="span-4" key={tier.key}>
              <p className="group__label">{tier.enTitle}</p>
              <p className="t-h3">{tier.price === 0 ? 'Free' : `${tier.price} JD a month`}</p>
              <p className="muted" style={{ marginTop: 'var(--s-2)' }}>{tier.enBody}</p>
              <ul className="rows" style={{ marginTop: 'var(--s-5)' }}>
                {tier.enBenefits.map((benefit) => <li key={benefit}><span className="rows__name">{benefit}</span></li>)}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function GalleryBody() {
  return (
    <section className="section" id="photos" aria-labelledby="photos-h" style={{ '--h': 2 }}>
      <div className="wrap">
        <div className="section-head"><h2 id="photos-h">Around the club</h2></div>
        <div className="grid grid--top">
          {C.gallery.slice(1).map((item) => (
            <figure className="pl-photo span-4" style={{ '--pl-r': 1.333 }} key={item.image}>
              <img src={item.image} alt={item.alt} loading="lazy" />
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

function ContactBody() {
  return (
    <section className="section" id="visit" data-place="visit" aria-labelledby="visit-h">
      <div className="wrap grid grid--top">
        <div className="visit visit--card span-6">
          <div className="visit__head"><h2 id="visit-h">Visit</h2></div>
          <div className="visit__cols">
            <div className="visit__col stack-4">
              <address className="visit__address">Othman Naseef Street<br />Dahyet Al-Nakheel, Amman</address>
              <p><a className="link" href={MAP_URL} target="_blank" rel="noreferrer">Get directions</a></p>
            </div>
            <div className="visit__col stack-4">
              <dl className="hours"><dt>Every day</dt><dd>8 AM to 2 AM</dd></dl>
              <p><a className="link" href="tel:+962799086077">{C.contact.phone}</a> · <a className="link" href={`https://wa.me/962${C.contact.whatsapp.slice(1)}`} target="_blank" rel="noreferrer">WhatsApp</a></p>
            </div>
          </div>
          <ul className="visit__rows">
            <li><span>Parking</span><span>Free, at the entrance</span></li>
            <li><span>Questions</span><span><a className="link" href="/#questions">Send the team a note</a></span></li>
          </ul>
        </div>
        <figure className="pl-photo pl-photo--end span-6 start-7" style={{ '--pl-r': 1.333 }}>
          <img src={PHOTO.panorama} alt="The SERVA clubhouse behind its blue tennis court and floodlights at dusk" loading="lazy" />
        </figure>
      </div>
    </section>
  )
}

export default function ClubPage() {
  const path = useLocation().pathname
  const [livePricing, setLivePricing] = useState({})

  useSiteKit()

  useEffect(() => {
    let live = true
    api.get('/pricing').then(({ data }) => {
      if (live) setLivePricing(Object.fromEntries(data.map((row) => [row.sport, { offPeak: Number(row.offPeakPrice), peak: Number(row.peakPrice) }])))
    }).catch(() => {})
    return () => { live = false }
  }, [])

  const hero = HEROES[path] || HEROES['/pricing']

  return (
    <>
      <SiteHeader base="/" />
      <main id="top">
        <section className="hero hero--place" data-enter aria-labelledby="hero-h" key={path}>
          <img className="hero__bg" data-phone-fill src={hero.image} alt={hero.alt} style={{ '--ly-pos': hero.pos }} fetchPriority="high" />
          <div className="wrap"><div className="hero-text">
            <div className="hero__text">
              <h1 id="hero-h">{hero.h1}</h1>
              <p className="hero__lead">{hero.lead}</p>
              <div className="btn-row"><Link className="btn btn--primary" to="/book">Book a court<Arrow /></Link></div>
            </div>
          </div></div>
        </section>
        {path === '/courts' && <CourtsBody livePricing={livePricing} />}
        {path === '/membership' && <MembershipBody />}
        {path === '/gallery' && <GalleryBody />}
        {path === '/contact' && <ContactBody />}
        {(path === '/pricing' || !HEROES[path]) && <PricingBody livePricing={livePricing} />}
      </main>
      <SiteFooter base="/" />
      <ActionBar />
    </>
  )
}
