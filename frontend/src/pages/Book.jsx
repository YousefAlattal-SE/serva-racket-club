/*
  Book a court. Operate-mode screen: pick a sport and a day, tap an open hour, confirm.
  Behaviour is unchanged from before: GET /availability?date&sport for the grid,
  POST /bookings { courtId, startsAt, hours } to reserve, the same consecutive-free-hours
  rule for duration, and the grid refreshes after every attempt.
*/
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { addDays, format, parseISO } from 'date-fns'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { toast } from 'sonner'
import api, { errorMessage } from '../api'
import { formatTime } from '../format'
import { usePreferences } from '../site/preferences'
import Icon from '../ui/Icon'
import './book.css'

const SPORTS = ['padel', 'tennis', 'pickleball']
const SPORT_DETAILS = {
  padel: { en: 'Padel', ar: 'بادل', courtsEn: '4 courts', courtsAr: '4 ملاعب', count: 4 },
  tennis: { en: 'Tennis', ar: 'تنس', courtsEn: '2 courts', courtsAr: 'ملعبان', count: 2 },
  pickleball: { en: 'Pickleball', ar: 'بيكلبول', courtsEn: '1 court', courtsAr: 'ملعب واحد', count: 1 },
}

const COPY = {
  en: {
    title: 'Book a court', intro: 'Choose a sport and a day, then tap an open hour. Prices are per court, per hour.',
    sport: 'Sport', day: 'Day', today: 'Today', availability: 'Open hours', court: 'Court',
    checking: 'Checking the courts…', noneAvailable: 'No courts to show for this day.', tryAnother: 'Try another day or sport.',
    retry: 'Try again', booked: 'Booked', past: 'Past', book: 'Book', for: 'for',
    peakHour: 'peak hour', available: 'Open', peakPricing: 'Peak (17:00 – 00:00)', alreadyBooked: 'Booked',
    yourBooking: 'Your booking', duration: 'Duration', hour: 'hour', hours: 'hours', total: 'Total',
    payAtClub: 'Pay at reception when you arrive.', confirmBooking: 'Confirm booking', reserving: 'Reserving…', change: 'Clear selection',
    bookedTitle: 'Court booked', viewBookings: 'My bookings', dismissError: 'Dismiss error', scrollHint: 'Scroll sideways for more hours',
  },
  ar: {
    title: 'احجز ملعبًا', intro: 'اختر الرياضة واليوم، ثم اضغط على ساعة متاحة. الأسعار لكل ملعب وللساعة.',
    sport: 'الرياضة', day: 'اليوم', today: 'اليوم', availability: 'الساعات المتاحة', court: 'الملعب',
    checking: 'جارٍ التحقق من الملاعب…', noneAvailable: 'لا توجد ملاعب لعرضها في هذا اليوم.', tryAnother: 'جرّب يومًا أو رياضة أخرى.',
    retry: 'حاول مجددًا', booked: 'محجوز', past: 'انتهى', book: 'احجز', for: 'مقابل',
    peakHour: 'وقت ذروة', available: 'متاح', peakPricing: 'الذروة (17:00 – 00:00)', alreadyBooked: 'محجوز',
    yourBooking: 'حجزك', duration: 'المدة', hour: 'ساعة', hours: 'ساعات', total: 'الإجمالي',
    payAtClub: 'الدفع في الاستقبال عند وصولك.', confirmBooking: 'تأكيد الحجز', reserving: 'جارٍ الحجز…', change: 'إلغاء الاختيار',
    bookedTitle: 'تم حجز الملعب', viewBookings: 'حجوزاتي', dismissError: 'إخفاء الخطأ', scrollHint: 'مرّر أفقيًا لرؤية المزيد من الساعات',
  },
}

const WEEKDAYS = {
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  ar: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
}
const MONTHS = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
}

// Today + 7 days. Between 12 and 2 AM we still show yesterday,
// because those hours belong to its club day.
function buildDays() {
  const start = new Date()
  if (start.getHours() < 2) start.setDate(start.getDate() - 1)
  return Array.from({ length: 8 }, (_, i) => addDays(start, i))
}

const money = (value, locale = 'en') => {
  const amount = Number(value).toLocaleString(locale === 'ar' ? 'ar-JO-u-nu-latn' : 'en-JO', { maximumFractionDigits: 2 })
  return `${amount} ${locale === 'ar' ? 'د.أ' : 'JD'}`
}

function getLocalizedError(message, locale) {
  if (locale !== 'ar' || !message) return message
  const value = String(message).toLowerCase()
  if (/network|failed to fetch|connection refused|err_network|could not reach/.test(value)) return 'تعذّر الاتصال بالخادم. تحقق من اتصالك وحاول مرة أخرى.'
  if (/unauthori[sz]ed|token|log in|login|session expired/.test(value)) return 'انتهت جلسة الدخول. سجّل الدخول مرة أخرى ثم حاول.'
  if (/slot|availability|already booked|not available|conflict/.test(value)) return 'هذا الموعد لم يعد متاحًا. اختر موعدًا آخر من الجدول.'
  if (/invalid|required|validation/.test(value)) return 'يرجى التحقق من المعلومات والمحاولة مرة أخرى.'
  return message
}

function localCourtName(name, locale) {
  if (locale !== 'ar') return name
  const number = String(name || '').match(/\d+/)?.[0]
  return number ? `ملعب ${number}` : (name || 'الملعب')
}

function localDateLabel(day, locale) {
  if (locale === 'en') return format(day, 'EEE d MMM')
  return `${WEEKDAYS.ar[day.getDay()]} ${day.getDate()} ${MONTHS.ar[day.getMonth()]}`
}

export default function Book() {
  const days = useMemo(() => buildDays(), [])
  const [params] = useSearchParams()
  const requestedSport = params.get('sport')
  const requestedDate = params.get('date')
  const requestedTime = params.get('time')
  const navigate = useNavigate()
  const { locale, isArabic } = usePreferences()
  const reduce = useReducedMotion()
  const t = COPY[locale]

  const [date, setDate] = useState(() => requestedDate || format(days[0], 'yyyy-MM-dd'))
  const [sport, setSport] = useState(() => SPORTS.includes(requestedSport) ? requestedSport : 'padel')
  const [data, setData] = useState(null)
  const [selected, setSelected] = useState(null) // { court, index }
  const [hours, setHours] = useState(1)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const gridRef = useRef(null)
  const scrolledToTime = useRef(false)

  const load = useCallback(
    () => api.get('/availability', { params: { date, sport } })
      .then((res) => setData(res.data))
      .catch((err) => setError(errorMessage(err))),
    [date, sport],
  )

  useEffect(() => {
    load()
  }, [load])

  // Coming from the home search: bring the requested hour into view once.
  useEffect(() => {
    if (!data || !requestedTime || scrolledToTime.current || !gridRef.current) return
    scrolledToTime.current = true
    const column = gridRef.current.querySelector(`[data-hour="${requestedTime}"]`)
    if (column) column.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' })
  }, [data, requestedTime])

  function changeDate(nextDate) {
    setDate(nextDate)
    setSelected(null)
    setData(null)
    setError('')
  }

  function changeSport(nextSport) {
    setSport(nextSport)
    setSelected(null)
    setData(null)
    setError('')
  }

  function pick(court, index) {
    setSelected({ court, index })
    setHours(1)
    setError('')
  }

  // Count the consecutive free slots after the chosen slot.
  const maxHours = useMemo(() => {
    if (!selected) return 0
    const { slots } = selected.court
    let count = 0
    while (selected.index + count < slots.length && slots[selected.index + count].status === 'free') count++
    return count
  }, [selected])

  const chosenSlots = selected ? selected.court.slots.slice(selected.index, selected.index + hours) : []
  const total = chosenSlots.reduce((sum, slot) => sum + Number(slot.price), 0)
  const headerSlots = data?.courts?.[0]?.slots ?? []
  const selectedDate = parseISO(date)
  const sportName = SPORT_DETAILS[sport][isArabic ? 'ar' : 'en']

  async function book() {
    if (!selected || !chosenSlots.length) return
    const { court, index } = selected
    setBusy(true)
    setError('')
    try {
      await api.post('/bookings', {
        courtId: court.courtId,
        startsAt: court.slots[index].startsAt,
        hours,
      })
      const courtName = localCourtName(court.courtName, locale)
      const when = `${localDateLabel(selectedDate, locale)}, ${formatTime(chosenSlots[0].startsAt)} – ${formatTime(chosenSlots[chosenSlots.length - 1].endsAt)}`
      toast.success(t.bookedTitle, {
        description: isArabic
          ? `${courtName}، ${when}. يرجى دفع ${money(total, locale)} في النادي.`
          : `${courtName}, ${when}. Please pay ${money(total, locale)} at the club.`,
        action: { label: t.viewBookings, onClick: () => navigate('/bookings') },
        duration: 8000,
      })
      setSelected(null)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
      load() // refresh the grid so it shows the latest availability
    }
  }

  const isChosen = (court, index) => Boolean(
    selected && selected.court.courtId === court.courtId &&
    index >= selected.index && index < selected.index + hours,
  )

  const dockMotion = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.15 } }
    : {
        initial: { opacity: 0, transform: 'translateY(16px)' },
        animate: { opacity: 1, transform: 'translateY(0px)', transition: { duration: 0.28, ease: [0.23, 1, 0.32, 1] } },
        exit: { opacity: 0, transform: 'translateY(12px)', transition: { duration: 0.18, ease: [0.23, 1, 0.32, 1] } },
      }

  return (
    <div className={`book${selected ? ' has-dock' : ''}`}>
      <header className="book__head">
        <h1 className="t-h1">{t.title}</h1>
        <p className="t-lead">{t.intro}</p>
      </header>

      <section className="book__controls" aria-label={`${t.sport}, ${t.day}`}>
        <div className="field">
          <span className="field__label" id="book-sport">{t.sport}</span>
          <div className="sport-tabs" role="group" aria-labelledby="book-sport">
            {SPORTS.map((item) => {
              const details = SPORT_DETAILS[item]
              return (
                <button key={item} type="button" className="sport-tab" aria-pressed={item === sport} onClick={() => changeSport(item)}>
                  <strong>{details[isArabic ? 'ar' : 'en']}</strong>
                  <span className="tnum">{details[isArabic ? 'courtsAr' : 'courtsEn']}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="field">
          <span className="field__label" id="book-day">{t.day}</span>
          <div className="day-strip" role="group" aria-labelledby="book-day">
            {days.map((day, i) => {
              const key = format(day, 'yyyy-MM-dd')
              return (
                <button key={key} type="button" className="day" aria-pressed={key === date} onClick={() => changeDate(key)} aria-label={localDateLabel(day, locale)}>
                  <span className="day__week">{i === 0 ? t.today : WEEKDAYS[locale][day.getDay()]}</span>
                  <strong className="day__date tnum">{day.getDate()}</strong>
                  <span className="day__month">{MONTHS[locale][day.getMonth()]}</span>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {error && (
        <div className="notice notice--error book__error" role="alert">
          <Icon name="alert" />
          <span>{getLocalizedError(error, locale)}</span>
          <button type="button" className="notice__close" onClick={() => setError('')} aria-label={t.dismissError}><Icon name="close" /></button>
        </div>
      )}

      <section className="book__grid" aria-labelledby="book-grid-h" aria-busy={!data && !error}>
        <div className="book__grid-head">
          <h2 id="book-grid-h" className="t-h3">{t.availability} <span className="book__grid-sub">{sportName} · {localDateLabel(selectedDate, locale)}</span></h2>
          <ul className="legend" role="list">
            <li><i className="legend__swatch legend__swatch--open" />{t.available}</li>
            <li><i className="legend__swatch legend__swatch--peak" />{t.peakPricing}</li>
            <li><i className="legend__swatch legend__swatch--booked" />{t.alreadyBooked}</li>
          </ul>
        </div>

        {!data && !error && (
          <div className="slots-skeleton" role="status">
            <span className="sr-only">{t.checking}</span>
            {Array.from({ length: SPORT_DETAILS[sport].count }, (_, i) => <div key={i} className="skeleton slots-skeleton__row" />)}
          </div>
        )}

        {!data && error && (
          <div className="book__empty">
            <button type="button" className="btn btn--secondary" onClick={() => { setError(''); load() }}>{t.retry}</button>
          </div>
        )}

        {data && data.courts.length === 0 && (
          <div className="book__empty">
            <Icon name="calendar" />
            <strong>{t.noneAvailable}</strong>
            <p className="t-small">{t.tryAnother}</p>
          </div>
        )}

        {data && data.courts.length > 0 && (
          <>
            <div className="slots" ref={gridRef} tabIndex={0} role="region" aria-label={t.scrollHint}>
              <table className="slots__table tnum">
                <thead>
                  <tr>
                    <th scope="col" className="slots__corner">{t.court}</th>
                    {headerSlots.map((slot) => <th scope="col" key={slot.label} data-hour={slot.label}>{slot.label}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {data.courts.map((court) => (
                    <tr key={court.courtId}>
                      <th scope="row" className="slots__court">{localCourtName(court.courtName, locale)}</th>
                      {court.slots.map((slot, index) => {
                        const chosen = isChosen(court, index)
                        const statusLabel = slot.status === 'booked' ? t.booked : slot.status === 'past' ? t.past : `${t.book} ${formatTime(slot.startsAt)} ${t.for} ${money(slot.price, locale)}`
                        return (
                          <td key={slot.startsAt}>
                            <button
                              type="button"
                              className={`slot slot--${slot.status}${slot.peak ? ' slot--peak' : ''}${chosen ? ' is-chosen' : ''}`}
                              disabled={slot.status !== 'free'}
                              onClick={() => pick(court, index)}
                              aria-pressed={slot.status === 'free' ? chosen : undefined}
                              aria-label={`${localCourtName(court.courtName, locale)}, ${statusLabel}${slot.peak && slot.status === 'free' ? `, ${t.peakHour}` : ''}`}
                            >
                              {slot.status === 'booked' ? <span className="slot__state">{t.booked}</span>
                                : slot.status === 'past' ? <span className="slot__state" aria-hidden="true">–</span>
                                  : <><strong>{Number(slot.price)}</strong><small>{isArabic ? 'د.أ' : 'JD'}</small></>}
                            </button>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="book__hint t-small">{t.scrollHint}</p>
          </>
        )}
      </section>

      <AnimatePresence>
        {selected && chosenSlots.length > 0 && (
          <motion.section className="dock" aria-label={t.yourBooking} key="dock" {...dockMotion}>
            <div className="dock__inner">
              <div className="dock__what">
                <span className="t-label">{t.yourBooking}</span>
                <strong className="dock__court">{localCourtName(selected.court.courtName, locale)}</strong>
                <span className="dock__when tnum">{localDateLabel(selectedDate, locale)} · <bdi dir="ltr">{formatTime(chosenSlots[0].startsAt)} – {formatTime(chosenSlots[chosenSlots.length - 1].endsAt)}</bdi></span>
              </div>
              <label className="field dock__duration" htmlFor="booking-duration">
                <span className="field__label">{t.duration}</span>
                <select id="booking-duration" className="select" value={hours} onChange={(event) => setHours(Number(event.target.value))}>
                  {Array.from({ length: maxHours }, (_, index) => <option key={index + 1} value={index + 1}>{index + 1} {index === 0 ? t.hour : t.hours}</option>)}
                </select>
              </label>
              <div className="dock__total">
                <span className="t-label">{t.total}</span>
                <strong className="tnum">{money(total, locale)}</strong>
                <span className="t-small">{t.payAtClub}</span>
              </div>
              <div className="dock__actions">
                <button className="btn btn--primary btn--lg" type="button" onClick={book} disabled={busy}>
                  {busy ? <><span className="btn__spinner" aria-hidden="true" />{t.reserving}</> : <>{t.confirmBooking}<Icon name="check" /></>}
                </button>
                <button className="btn btn--ghost" type="button" onClick={() => setSelected(null)} disabled={busy}>{t.change}</button>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      <p className="book__foot t-small"><Link className="link" to="/bookings">{t.viewBookings}</Link></p>
    </div>
  )
}
