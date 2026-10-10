import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { SERVA_CONTENT as C } from '../content'
import logo from '../assets/serva-logo-mark.png'
import api from '../api'
import '../landing.css'

const pages = {
  '/pricing': { pill: 'PRICING', title: <>Simple hourly rates.<br /><span>No membership required.</span></>, body: 'All prices are per court, per hour, in Jordanian Dinars. Rackets and balls are available at reception.' },
  '/membership': { pill: 'MEMBERSHIP', title: <>Play more.<br /><span>Pay less per hour.</span></>, body: 'No membership is required to book a court — but if you play regularly, membership pays for itself. Change or cancel your tier at any time.' },
  '/gallery': { pill: 'GALLERY', title: <>Nights at <span>Serva.</span></>, body: 'Floodlit courts, late finishes and match play under the lights. Tap any photo to view it full size.' },
}

const COURTS = [
  {
    key: 'padel',
    count: 4,
    name: 'Padel',
    description:
        'Our flagship. Four glass-walled courts with panoramic viewing — the fastest-growing game in the city, and the loudest.',
    image: C.courts.find((court) => court.key === 'padel')?.image,
    features: ['Floodlit for night play', 'Glass walls & panoramic view', 'Premium turf surface', 'Rackets & balls available'],
    offPeak: 25,
    peak: 35,
    className: 'court-row-left',
  },
  {
    key: 'tennis',
    count: 2,
    name: 'Tennis',
    description:
        'Two full-size hard courts with pro-grade surfacing. Built for long rallies, real technique, and Saturday-morning lessons.',
    image: C.courts.find((court) => court.key === 'tennis')?.image,
    features: ['Full-size hard courts', 'Pro-grade surfacing', 'Floodlit until 2 AM', 'Coaching available'],
    offPeak: 16,
    peak: 22,
    className: 'court-row-right',
  },
  {
    key: 'pickleball',
    count: 1,
    name: 'Pickleball',
    description:
        'The friendliest court in Amman. Easy to learn, hard to stop — bring three friends and settle it in an hour.',
    image: C.courts.find((court) => court.key === 'pickleball')?.image,
    features: ['Dedicated pickleball court', 'Great for beginners', 'Social leagues weekly', 'Paddles provided'],
    offPeak: 16,
    peak: 20,
    className: 'court-row-left',
  },
]

const INCLUDED = [
  {
    icon: 'clock',
    title: 'Floodlit until 2 AM',
    body: 'Match-quality lighting on all seven courts, every night.',
  },
  {
    icon: 'pulse',
    title: 'Pro-quality surfaces',
    body: 'Maintained daily and resurfaced on schedule, never patched.',
  },
  {
    icon: 'pin',
    title: 'Free on-site parking',
    body: 'Park at the entrance — no circling the block before your game.',
  },
]

function FeatureMark() {
  return <span className="courts-feature-mark" aria-hidden="true">✓</span>
}

function BenefitIcon({ type }) {
  if (type === 'clock') {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="7.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M12 7.7v4.8l3 1.7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
    )
  }

  if (type === 'pulse') {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3.5 12h4l2.2-6.5 4.2 13 2.3-6.5h4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    )
  }

  return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 20s6-5.1 6-10a6 6 0 1 0-12 0c0 4.9 6 10 6 10Z" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="12" cy="10" r="2.1" fill="none" stroke="currentColor" strokeWidth="1.6" />
      </svg>
  )
}

function Header() {
  return (
      <header className="video-nav courts-header scrolled">
        <div className="video-shell nav-inner courts-nav-inner">
          <Link className="video-logo courts-logo" to="/" aria-label="SERVA home">
          <span className="courts-logo-mark">
            <img src={logo} alt="SERVA" />
          </span>
          </Link>

          <nav aria-label="Primary navigation" className="courts-nav-links">
            <Link className="active" to="/courts">Courts</Link>
            <Link to="/pricing">Pricing</Link>
            <Link to="/membership">Membership</Link>
            <Link to="/gallery">Gallery</Link>
            <Link to="/contact">Contact</Link>
          </nav>

          <div className="nav-tools courts-nav-tools">
            <button type="button" className="round-tool" aria-label="Switch to Arabic">AR</button>
            <button type="button" className="round-tool" aria-label="Toggle theme">☼</button>
            <Link className="video-book courts-book" to="/book">Book a Court <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </header>
  )
}

function CourtSection({ court }) {
  const title = `Book ${court.name}`

  return (
      <article className={`courts-row ${court.className}`}>
        <div className="courts-image-wrap">
          <img src={court.image} alt={`${court.name} court at SERVA Racket Club`} loading="lazy" />
        </div>

        <div className="courts-copy-block">
          <span className="section-pill courts-pill">{court.count} {court.count === 1 ? 'COURT' : 'COURTS'}</span>
          <h2>{court.name}</h2>
          <p>{court.description}</p>

          <div className="courts-feature-grid">
            {court.features.map((feature) => (
                <span key={feature}><FeatureMark />{feature}</span>
            ))}
          </div>

          <div className="court-prices courts-video-prices">
            <div>
              <small>OFF-PEAK</small>
              <strong>{court.offPeak}<em>JD</em></strong>
              <span>8:00 AM – 5:00 PM &amp; 12:00 AM – 2:00 AM</span>
            </div>
            <div className="peak">
              <small>PEAK</small>
              <strong>{court.peak}<em>JD</em></strong>
              <span>5:00 PM – 12:00 AM</span>
            </div>
          </div>

          <Link className="video-btn primary courts-button" to={`/book?sport=${court.key}`}>
            {title} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </article>
  )
}

function Footer() {
  return (
      <footer className="site-footer courts-footer">
        <div className="video-shell courts-footer-grid">
          <div className="courts-footer-brand">
            <img src={logo} alt="SERVA Racket Club" />
            <p>Amman's premium racket club — padel, tennis and pickleball, floodlit and open till 2 AM.</p>
            <div className="courts-contact-lines">
              <span>⌖ {C.contact.address}</span>
              <a href="tel:+962799086077">⌕ {C.contact.phone}</a>
              <span>◷ Every day, 8:00 AM – 2:00 AM</span>
            </div>
          </div>

          <div className="courts-footer-col">
            <span>EXPLORE</span>
            <Link to="/courts">Our Courts</Link>
            <Link to="/pricing">Pricing</Link>
            <Link to="/membership">Membership</Link>
            <Link to="/book">Book a Court</Link>
            <Link to="/gallery">Gallery</Link>
            <Link to="/contact">Contact</Link>
          </div>

          <div className="courts-footer-col courts-footer-visit">
            <span>VISIT</span>
            <p>Walk-ins welcome, but booking ahead guarantees your court.</p>
            <Link className="video-btn primary courts-footer-book" to="/book">Book a Court <span aria-hidden="true">→</span></Link>
            <div className="courts-socials" aria-label="Social links">
              <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">◎</a>
              <a href="https://tiktok.com" target="_blank" rel="noreferrer" aria-label="TikTok">♪</a>
              <a href={`https://wa.me/962${C.contact.whatsapp.slice(1)}`} target="_blank" rel="noreferrer" aria-label="WhatsApp">◔</a>
            </div>
          </div>
        </div>

        <div className="video-shell courts-footer-bottom">
          <span>© {new Date().getFullYear()} Serva Racket Club. All rights reserved.</span>
          <div>
            <span>Privacy Policy</span>
            <span>Terms</span>
            <a href="https://servaclub.com" target="_blank" rel="noreferrer">servaclub.com</a>
          </div>
        </div>
      </footer>
  )
}

export default function ClubPage() {
  const path = useLocation().pathname
  const [livePricing, setLivePricing] = useState({})

  useEffect(() => {
    let live = true
    api.get('/pricing').then(({ data }) => {
      if (live) setLivePricing(Object.fromEntries(data.map((row) => [row.sport, { offPeak: Number(row.offPeakPrice), peak: Number(row.peakPrice) }])))
    }).catch(() => {})
    return () => { live = false }
  }, [])

  // The Courts page in the reference video is always dark. Only switch the theme
  // for /courts, and restore the user's previous theme when leaving it.
  useEffect(() => {
    if (path !== '/courts') return undefined

    const previousTheme = document.documentElement.dataset.theme
    document.documentElement.dataset.theme = 'dark'

    return () => {
      if (previousTheme) document.documentElement.dataset.theme = previousTheme
      else delete document.documentElement.dataset.theme
    }
  }, [path])

  if (path !== '/courts') {
    const page = pages[path] || pages['/pricing']
    const isMembership = path === '/membership'
    const isGallery = path === '/gallery'

    return (
        <div className="club-page">
          <Header />
          <main className="video-shell secondary-page">
            <Link className="back-home" to="/">← Back to home</Link>
            <div className="section-pill">{page.pill}</div>
            <h1>{page.title}</h1>
            <p className="secondary-copy">{page.body}</p>

            {isGallery ? (
                <div className="video-gallery secondary-gallery">
                  {C.gallery.map((galleryItem, index) => (
                      <div className={`gallery-card gallery-${index + 1}`} key={galleryItem.image}>
                        <img src={galleryItem.image} alt={galleryItem.alt} />
                      </div>
                  ))}
                </div>
            ) : isMembership ? (
                <div className="membership-grid secondary-membership">
                  {C.membership.map((tier) => (
                      <article className={`membership-card ${tier.popular ? 'popular' : ''}`} key={tier.key}>
                        {tier.popular && <span className="popular-tag">★ MOST POPULAR</span>}
                        <h3>{tier.enTitle}</h3>
                        <div className="membership-price">
                          {tier.price === 0 ? 'Free' : tier.price}
                          <small>{tier.price === 0 ? '' : ' JD'}</small>
                        </div>
                        <span className="membership-sub">{tier.price === 0 ? 'pay as you play' : 'per month'}</span>
                        <ul>{tier.enBenefits.map((benefit) => <li key={benefit}>◉ {benefit}</li>)}</ul>
                      </article>
                  ))}
                </div>
            ) : (
                <>
                  <Link className="video-btn primary" to="/book">Check Availability →</Link>
                  <div className="secondary-pricing">
                    {[['padel', 'Padel', 25, 35], ['tennis', 'Tennis', 16, 22], ['pickleball', 'Pickleball', 16, 20]].map(([sport, name, defaultOff, defaultPeak]) => {
                      const off = livePricing[sport]?.offPeak ?? defaultOff
                      const peak = livePricing[sport]?.peak ?? defaultPeak
                      return (
                        <div key={sport}>
                          <small>{name}</small>
                          <strong>{off}–{peak} JD</strong>
                          <span>per court / hour</span>
                        </div>
                      )
                    })}
                  </div>
                </>
            )}
          </main>
          <div className="preview-bar">This is a preview. Publish your website to make it live on your own domain.</div>
        </div>
    )
  }

  return (
      <div className="club-page courts-page">
        <Header />

        <main>
          <section className="video-shell courts-hero" aria-labelledby="courts-heading">
            <Link className="back-home courts-back" to="/">← Back to home</Link>
            <div className="section-pill courts-pill">THE CLUB</div>
            <h1 id="courts-heading">Seven courts.<br /><span>Three ways to play.</span></h1>
            <p className="courts-hero-copy">
              Every court at Serva is floodlit, professionally surfaced and maintained daily.<br />
              Book by the hour, up to a week ahead.
            </p>
            <Link className="video-btn primary courts-button" to="/book">Book a Court <span aria-hidden="true">→</span></Link>
          </section>

          <section className="courts-list" aria-label="SERVA courts">
            <div className="video-shell">
              {COURTS.map((court) => <CourtSection key={court.key} court={{ ...court, offPeak: livePricing[court.key]?.offPeak ?? court.offPeak, peak: livePricing[court.key]?.peak ?? court.peak }} />)}
            </div>
          </section>

          <section className="courts-included-section">
            <div className="video-shell">
              <h2>Every court comes with</h2>
              <div className="courts-included-grid">
                {INCLUDED.map((item) => (
                    <article className="courts-included-card" key={item.title}>
                      <span className="courts-included-icon"><BenefitIcon type={item.icon} /></span>
                      <h3>{item.title}</h3>
                      <p>{item.body}</p>
                    </article>
                ))}
              </div>
            </div>
          </section>
        </main>

        <Footer />
      </div>
  )
}

/*
 * Court-page-only styling is intentionally kept in this file so you can replace
 * only ClubPage.jsx without touching the rest of the project structure.
 */
const courtPageStyle = `
.courts-page{background:#050b17;color:#f4f7ff;min-height:100vh;overflow:hidden}
.courts-page a{color:inherit}
.courts-header{background:rgba(5,11,23,.88)!important;border-color:#17233a!important;z-index:50}
.courts-nav-inner{width:min(1134px,calc(100% - 48px));gap:28px}
.courts-logo-mark{width:46px;height:46px;display:block;background:#0968a7;border-radius:2px;padding:2px;overflow:hidden;box-shadow:0 0 0 1px rgba(75,140,220,.18)}
.courts-logo-mark img{width:100%;height:100%;display:block;object-fit:cover}
.courts-nav-links{gap:28px!important}
.courts-nav-links a{color:#8e9ab4!important;font-size:13px!important;line-height:1;padding:11px 15px!important;border-radius:999px;transition:.2s ease}
.courts-nav-links a:hover{color:#eff4ff!important;background:#0c1528}
.courts-nav-links a.active{border:1px solid #4f88f4;color:#f3f7ff!important;background:#0a1222;box-shadow:0 0 22px rgba(66,126,245,.09)}
.courts-nav-tools{gap:8px!important}
.courts-nav-tools .round-tool{color:#eef4ff!important;border-color:#27344d!important;background:#0b1323!important;font-size:11px}
.courts-book{padding:12px 18px!important;background:linear-gradient(135deg,#377bf1,#528ef2)!important;box-shadow:0 12px 28px rgba(48,107,224,.28)}
.courts-hero{width:min(1134px,calc(100% - 48px));padding-top:156px;padding-bottom:112px}
.courts-back{display:inline-flex!important;margin-bottom:30px!important;color:#9cacC5!important;font-size:13px!important;text-decoration:none!important}
.courts-pill{border-color:#33435e!important;color:#a7b6cf!important;background:#0a1221!important;padding:7px 13px!important;font-size:10px!important;letter-spacing:.2em!important}
.courts-hero h1{font-family:'Sora','Inter',sans-serif;font-weight:800;font-size:clamp(58px,5.15vw,76px);line-height:.99;letter-spacing:-.065em;margin:16px 0 24px;max-width:860px;color:#f6f8ff}
.courts-hero h1 span{color:#4c88f4}
.courts-hero-copy{color:#a9b7d0;font-size:16px;line-height:1.7;margin:0 0 28px;max-width:760px}
.courts-button{min-height:51px;padding:0 26px!important;font-size:14px!important;background:linear-gradient(135deg,#3a80f4,#4e8df1)!important;box-shadow:0 14px 34px rgba(47,109,231,.28)!important}
.courts-list{border-top:1px solid #172237;background:#050b17}
.courts-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:60px;align-items:center;padding:110px 0 116px}
.courts-row + .courts-row{border-top:0}
.courts-row-right .courts-image-wrap{order:2}
.courts-row-right .courts-copy-block{order:1}
.courts-image-wrap{width:100%;overflow:hidden;border-radius:16px;background:#0b1322}
.courts-image-wrap img{display:block;width:100%;aspect-ratio:1.29/1;object-fit:cover;filter:saturate(.94) contrast(1.02);transition:transform .6s ease}
.courts-image-wrap:hover img{transform:scale(1.025)}
.courts-copy-block h2{font-family:'Sora','Inter',sans-serif;font-size:43px;line-height:1;letter-spacing:-.055em;margin:16px 0 22px;color:#f5f7ff}
.courts-copy-block p{font-size:16px;line-height:1.65;color:#a9b7d0;max-width:610px;margin:0 0 26px}
.courts-feature-grid{display:grid;grid-template-columns:1fr 1fr;column-gap:28px;row-gap:13px;margin-bottom:25px}
.courts-feature-grid span{display:flex;align-items:center;gap:10px;color:#9dadc6;font-size:13px;line-height:1.4}
.courts-feature-mark{width:16px;height:16px;border:1px solid #4a86f3;border-radius:50%;display:grid;place-items:center;color:#4a86f3;font-size:9px;line-height:1;flex:0 0 auto}
.courts-video-prices{grid-template-columns:1fr 1fr!important;gap:10px!important;margin:0 0 22px!important}
.courts-video-prices>div{background:#0b1427!important;border-color:#243553!important;border-radius:15px!important;padding:18px 18px 17px!important}
.courts-video-prices .peak{background:#0b152b!important;border-color:#31548a!important}
.courts-video-prices small{color:#95a5c0!important;font-size:10px!important;letter-spacing:.18em!important}
.courts-video-prices strong{color:#f4f7ff!important;font-size:31px!important;line-height:1!important;margin-top:7px!important}
.courts-video-prices strong em{color:#4b89f2!important;font-size:13px!important}
.courts-video-prices span{color:#8ea0bc!important;font-size:11px!important;line-height:1.45!important;display:block;margin-top:5px}
.courts-included-section{border-top:1px solid #172237;background:#081020;padding:100px 0 112px}
.courts-included-section h2{font-family:'Sora','Inter',sans-serif;font-size:34px;letter-spacing:-.05em;margin:0 0 38px;color:#f4f7ff}
.courts-included-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.courts-included-card{min-height:195px;padding:28px 27px 25px;border:1px solid #23324d;border-radius:17px;background:#0b1427}
.courts-included-icon{width:44px;height:44px;border-radius:12px;background:#10264b;color:#4d8cf5;display:grid;place-items:center;margin-bottom:23px}
.courts-included-icon svg{width:20px;height:20px}
.courts-included-card h3{font-family:'Sora','Inter',sans-serif;font-size:16px;letter-spacing:-.025em;margin:0 0 10px;color:#f4f7ff}
.courts-included-card p{font-size:13px;line-height:1.65;color:#8fa0bb;margin:0;max-width:330px}
.courts-footer{background:#0b1324!important;border-top:1px solid #1b2940;padding:78px 0 22px!important}
.courts-footer-grid{width:min(1134px,calc(100% - 48px));display:grid;grid-template-columns:1.55fr .75fr .78fr;gap:70px}
.courts-footer-brand img{width:54px;height:54px;display:block;object-fit:cover;background:#0968a7;padding:2px;border-radius:2px;margin-bottom:24px}
.courts-footer-brand p{color:#94a3bf;font-size:13px;line-height:1.65;max-width:350px;margin:0 0 22px}
.courts-contact-lines{display:flex;flex-direction:column;gap:12px;color:#9aa9c3;font-size:12px}
.courts-contact-lines a{text-decoration:none;color:#9aa9c3}
.courts-footer-col{display:flex;flex-direction:column;gap:14px}
.courts-footer-col>span{color:#f3f6ff;font-size:10px;font-weight:700;letter-spacing:.19em;margin-bottom:5px}
.courts-footer-col a,.courts-footer-col p{color:#95a4bf;text-decoration:none;font-size:12px;line-height:1.6;margin:0}
.courts-footer-col a:hover{color:#fff}
.courts-footer-visit p{max-width:240px}
.courts-footer-book{align-self:flex-start;margin-top:7px;min-height:44px!important;padding:0 21px!important;font-size:12px!important}
.courts-socials{display:flex;gap:10px;margin-top:3px}
.courts-socials a{width:40px;height:40px;border-radius:50%;border:1px solid #2a3a56;display:grid;place-items:center;color:#d6dff0;font-size:16px;background:#091225}
.courts-footer-bottom{width:min(1134px,calc(100% - 48px));display:flex;justify-content:space-between;align-items:center;border-top:1px solid #1d2a41;margin-top:66px;padding-top:16px;color:#7e8eaa;font-size:10px}
.courts-footer-bottom>div{display:flex;gap:22px;align-items:center}
.courts-footer-bottom a{color:#98a7bf;text-decoration:none}
.courts-placeholder-page{background:#050b17;min-height:100vh}
@media(max-width:900px){
  .courts-nav-inner,.courts-hero,.courts-footer-grid,.courts-footer-bottom{width:min(100% - 28px,1134px)}
  .courts-row{grid-template-columns:1fr;gap:30px;padding:78px 0}
  .courts-row-right .courts-image-wrap{order:0}
  .courts-row-right .courts-copy-block{order:1}
  .courts-image-wrap img{aspect-ratio:1.45/1}
  .courts-included-grid{grid-template-columns:1fr}
  .courts-footer-grid{grid-template-columns:1fr 1fr;gap:45px}
}
@media(max-width:680px){
  .courts-logo-mark{width:42px;height:42px}
  .courts-header{height:56px!important}
  .courts-nav-inner{height:56px!important}
  .courts-nav-links{display:none!important}
  .courts-nav-tools .round-tool{display:none}
  .courts-book{font-size:10px!important;padding:10px 13px!important}
  .courts-hero{padding-top:105px;padding-bottom:76px}
  .courts-hero h1{font-size:clamp(47px,13vw,66px);line-height:.98}
  .courts-hero-copy{font-size:14px}
  .courts-row{padding:64px 0}
  .courts-copy-block h2{font-size:37px}
  .courts-feature-grid,.courts-video-prices{grid-template-columns:1fr 1fr!important}
  .courts-included-section{padding:70px 0 82px}
  .courts-included-section h2{font-size:28px}
  .courts-footer-grid{grid-template-columns:1fr;gap:38px}
  .courts-footer-bottom{margin-top:44px;flex-direction:column;align-items:flex-start;gap:13px;line-height:1.5}
  .courts-footer-bottom>div{gap:14px;flex-wrap:wrap}
}
`

if (typeof document !== 'undefined' && !document.getElementById('serva-courts-page-style')) {
  const style = document.createElement('style')
  style.id = 'serva-courts-page-style'
  style.textContent = courtPageStyle
  document.head.appendChild(style)
}
