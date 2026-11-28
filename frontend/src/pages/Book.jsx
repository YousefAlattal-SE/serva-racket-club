import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { addDays, format, parseISO } from 'date-fns'
import { motion } from 'framer-motion'
import api, { errorMessage } from '../api'
import { formatTime } from '../format'

const SPORTS = ['padel', 'tennis', 'pickleball']
const SPORT_DETAILS = {
    padel: { en: 'Padel', ar: 'بادل', courtsEn: '4 courts', courtsAr: '٤ ملاعب', mark: 'P' },
    tennis: { en: 'Tennis', ar: 'تنس', courtsEn: '2 courts', courtsAr: 'ملعبان', mark: 'T' },
    pickleball: { en: 'Pickleball', ar: 'بيكل بول', courtsEn: '1 court', courtsAr: 'ملعب واحد', mark: 'PB' },
}

const COPY = {
    en: {
        club: 'SERVA RACKET CLUB', location: 'AMMAN, JORDAN', title: 'Your game.', titleAccent: 'Your time.',
        intro: 'Choose your sport, find an open slot, and get straight to the good part. Your next session starts here.',
        bookAhead: 'Book up to 7 days ahead', flexible: 'Flexible 1+ hour sessions', openDaily: 'OPEN DAILY', courtHours: 'COURT HOURS', hoursLine: '8 AM — 2 AM',
        premiumCourts: 'Premium courts', sportsToPlay: 'Sports to play', openEveryDay: 'Open every day', bookingWindow: 'Days booking window',
        yourSession: '01 / YOUR SESSION', whenPlaying: 'When are we playing?', sessionHelp: 'Pick a date and the sport you want to play.', todayWindow: 'Today + next 7 days',
        chooseDate: 'Choose a date', chooseSport: 'Choose your sport', liveAvailability: '02 / LIVE AVAILABILITY', findTime: 'Find your time.',
        availabilityHelp: 'Tap any available time to select your court. All prices are per hour.', liveSlots: 'LIVE SLOTS', court: 'COURT', courts: 'COURTS', courtTime: 'COURT / TIME',
        checking: 'Checking the courts...', latestTimes: 'Getting the latest available times.', noneAvailable: 'No courts available right now.',
        tryAnother: 'Try another sport or date to find your next session.', booked: 'Booked', past: 'Past', book: 'Book', peakHour: 'Peak hour', offPeakHour: 'Off-peak hour',
        available: 'Available', peakPricing: 'Peak pricing', alreadyBooked: 'Already booked', priceUnit: 'Prices shown in JD / hour',
        confirmStep: '03 / CONFIRM YOUR SESSION', lockCourt: 'Lock in your court.', selectedTime: 'Your selected playing time', duration: 'Duration', hour: 'hour', hours: 'hours',
        totalPrice: 'Total session price', payAtClub: 'Pay at the club after your session.', confirmBooking: 'Confirm booking', reserving: 'Reserving your court...', cancelSelection: 'Cancel selection',
        confidence: 'Play with confidence.', assurance: 'Your selected slot is checked against live availability before your booking is confirmed.',
        dismiss: 'Dismiss message', dismissError: 'Dismiss error', noCourt: 'Court',
    },
    ar: {
        club: 'نادي سيرفا للمضارب', location: 'عمّان، الأردن', title: 'لعبتك.', titleAccent: 'على وقتك.',
        intro: 'اختر رياضتك، واعثر على موعد متاح، واستعد للعب. تبدأ جلستك القادمة من هنا.',
        bookAhead: 'احجز قبل ٧ أيام', flexible: 'جلسات مرنة تبدأ من ساعة', openDaily: 'مفتوح يوميًا', courtHours: 'ساعات الملاعب', hoursLine: '٨ صباحًا — ٢ صباحًا',
        premiumCourts: 'ملاعب مميزة', sportsToPlay: 'رياضات متاحة', openEveryDay: 'مفتوح كل يوم', bookingWindow: 'أيام متاحة للحجز',
        yourSession: '٠١ / جلستك', whenPlaying: 'متى نلعب؟', sessionHelp: 'اختر التاريخ والرياضة التي تريد ممارستها.', todayWindow: 'اليوم + الأيام السبعة القادمة',
        chooseDate: 'اختر التاريخ', chooseSport: 'اختر رياضتك', liveAvailability: '٠٢ / المواعيد المتاحة', findTime: 'اختر موعدك.',
        availabilityHelp: 'اضغط على أي موعد متاح لاختيار الملعب. جميع الأسعار للساعة الواحدة.', liveSlots: 'المواعيد المباشرة', court: 'ملعب', courts: 'ملاعب', courtTime: 'الملعب / الوقت',
        checking: 'جارٍ التحقق من الملاعب...', latestTimes: 'نبحث عن أحدث المواعيد المتاحة.', noneAvailable: 'لا توجد ملاعب متاحة حاليًا.',
        tryAnother: 'جرّب رياضة أو تاريخًا آخر للعثور على موعد مناسب.', booked: 'محجوز', past: 'انتهى', book: 'احجز', peakHour: 'وقت ذروة', offPeakHour: 'خارج وقت الذروة',
        available: 'متاح', peakPricing: 'سعر الذروة', alreadyBooked: 'محجوز مسبقًا', priceUnit: 'الأسعار بالدينار الأردني / الساعة',
        confirmStep: '٠٣ / تأكيد جلستك', lockCourt: 'ثبّت حجز ملعبك.', selectedTime: 'وقت اللعب الذي اخترته', duration: 'المدة', hour: 'ساعة', hours: 'ساعات',
        totalPrice: 'السعر الإجمالي للجلسة', payAtClub: 'الدفع في النادي بعد انتهاء جلستك.', confirmBooking: 'تأكيد الحجز', reserving: 'جارٍ حجز ملعبك...', cancelSelection: 'إلغاء الاختيار',
        confidence: 'العب بكل ثقة.', assurance: 'نتحقق من توفر الموعد مباشرة قبل تأكيد حجزك.',
        dismiss: 'إخفاء الرسالة', dismissError: 'إخفاء الخطأ', noCourt: 'ملعب',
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
    if (/network|failed to fetch|connection refused|err_network/.test(value)) return 'تعذّر الاتصال بالخادم. تحقق من اتصالك وحاول مرة أخرى.'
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

function localDateLabel(day, locale, includeYear = false) {
    if (locale === 'en') return format(day, includeYear ? 'EEE, d MMM yyyy' : 'EEE, d MMM')
    return `${WEEKDAYS.ar[day.getDay()]}، ${day.getDate()} ${MONTHS.ar[day.getMonth()]}${includeYear ? ` ${day.getFullYear()}` : ''}`
}

export default function Book() {
    const days = useMemo(() => buildDays(), [])
    const [params] = useSearchParams()
    const requestedSport = params.get('sport')
    const requestedDate = params.get('date')

    // The shared Layout updates HTML[lang] and HTML[dir]. Observe those
    // attributes so this page follows its existing EN/AR switch immediately.
    const [locale, setLocale] = useState(() => {
        const saved = typeof window !== 'undefined' ? localStorage.getItem('serva-locale') : 'en'
        return document.documentElement.lang === 'ar' || saved === 'ar' ? 'ar' : 'en'
    })
    useEffect(() => {
        const syncLocale = () => {
            const next = document.documentElement.lang === 'ar' || localStorage.getItem('serva-locale') === 'ar' ? 'ar' : 'en'
            setLocale((current) => current === next ? current : next)
        }
        syncLocale()
        const observer = new MutationObserver(syncLocale)
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] })
        window.addEventListener('storage', syncLocale)
        window.addEventListener('serva-locale-change', syncLocale)
        return () => {
            observer.disconnect()
            window.removeEventListener('storage', syncLocale)
            window.removeEventListener('serva-locale-change', syncLocale)
        }
    }, [])

    const isArabic = locale === 'ar'
    const t = COPY[locale]
    const [date, setDate] = useState(() => requestedDate || format(days[0], 'yyyy-MM-dd'))
    const [sport, setSport] = useState(() => SPORTS.includes(requestedSport) ? requestedSport : 'padel')
    const [data, setData] = useState(null)
    const [selected, setSelected] = useState(null) // { court, index }
    const [hours, setHours] = useState(1)
    const [error, setError] = useState('')
    const [notice, setNotice] = useState('')
    const [busy, setBusy] = useState(false)

    const load = useCallback(
        () => api.get('/availability', { params: { date, sport } })
            .then((res) => setData(res.data))
            .catch((err) => setError(errorMessage(err))),
        [date, sport],
    )

    useEffect(() => {
        load()
    }, [load])

    function changeDate(nextDate) {
        setDate(nextDate)
        setSelected(null)
        setData(null)
        setError('')
        setNotice('')
    }

    function changeSport(nextSport) {
        setSport(nextSport)
        setSelected(null)
        setData(null)
        setError('')
        setNotice('')
    }

    function pick(court, index) {
        setSelected({ court, index })
        setHours(1)
        setNotice('')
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
    const courtCount = data?.courts?.length ?? (sport === 'padel' ? 4 : sport === 'tennis' ? 2 : 1)
    const selectedDate = parseISO(date)
    const selectedSportName = SPORT_DETAILS[sport][isArabic ? 'ar' : 'en']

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
            setNotice(isArabic
                ? `تم تأكيد حجزك! ${courtName} محجوز لمدة ${hours} ${hours === 1 ? 'ساعة' : 'ساعات'}. يرجى دفع ${money(total, locale)} في النادي.`
                : `You're booked! ${courtName} is reserved for ${hours} ${hours > 1 ? 'hours' : 'hour'}. Please pay ${money(total, locale)} at the club.`)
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

    return (
        <div className="booking-page" dir={isArabic ? 'rtl' : 'ltr'} lang={locale}>
            <section className="booking-hero">
                <div className="booking-hero-copy">
                    <div className="booking-kicker"><span className="booking-kicker-dot" /> {t.club} <span className="booking-kicker-separator">/</span> {t.location}</div>
                    <h1 className="booking-title">{t.title}<br /><span>{t.titleAccent}</span></h1>
                    <p className="booking-intro">{t.intro}</p>
                    <div className="booking-hero-points">
                        <span><i className="booking-check">✓</i> {t.bookAhead}</span>
                        <span><i className="booking-check">✓</i> {t.flexible}</span>
                    </div>
                </div>
                <div className="booking-hero-visual" aria-label={isArabic ? 'رسم توضيحي لملعب سيرفا' : 'SERVA court illustration'} role="img">
                    <div className="booking-visual-top"><span className="booking-live-dot" /> {t.openDaily}</div>
                    <div className="booking-court-art">
                        <span className="court-line court-line-outer" />
                        <span className="court-line court-line-middle" />
                        <span className="court-line court-line-center" />
                        <span className="court-line court-line-service-one" />
                        <span className="court-line court-line-service-two" />
                        <span className="court-ball" />
                    </div>
                    <div className="booking-visual-bottom"><div><span>{t.courtHours}</span><strong>{t.hoursLine}</strong></div><div className="booking-visual-arrow">↗</div></div>
                </div>
            </section>

            <section className="booking-stats" aria-label={isArabic ? 'معلومات النادي' : 'Club facts'}>
                <div className="booking-stat"><strong>07</strong><span>{t.premiumCourts}</span></div>
                <div className="booking-stat"><strong>03</strong><span>{t.sportsToPlay}</span></div>
                <div className="booking-stat"><strong>18<span className="booking-stat-unit">h</span></strong><span>{t.openEveryDay}</span></div>
                <div className="booking-stat"><strong>07</strong><span>{t.bookingWindow}</span></div>
            </section>

            <section className="booking-panel booking-session-panel">
                <div className="booking-panel-heading">
                    <div><span className="booking-step-label">{t.yourSession}</span><h2>{t.whenPlaying}</h2><p>{t.sessionHelp}</p></div>
                    <span className="booking-window-pill"><span className="booking-calendar-mark">▦</span> {t.todayWindow}</span>
                </div>

                <div className="booking-control-group">
                    <div className="booking-control-title"><span className="booking-control-number">A</span><span>{t.chooseDate}</span></div>
                    <div className="booking-days" aria-label={t.chooseDate}>
                        {days.map((day) => {
                            const key = format(day, 'yyyy-MM-dd')
                            const active = key === date
                            return (
                                <button key={key} type="button" className={`booking-day ${active ? 'is-active' : ''}`} aria-pressed={active} onClick={() => changeDate(key)}>
                                    <span className="booking-day-week">{WEEKDAYS[locale][day.getDay()]}</span>
                                    <strong>{day.getDate()}</strong>
                                    <span className="booking-day-month">{MONTHS[locale][day.getMonth()]}</span>
                                </button>
                            )
                        })}
                    </div>
                </div>

                <div className="booking-control-group booking-sport-group">
                    <div className="booking-control-title"><span className="booking-control-number">B</span><span>{t.chooseSport}</span></div>
                    <div className="booking-sport-options" role="group" aria-label={t.chooseSport}>
                        {SPORTS.map((item) => {
                            const active = item === sport
                            const details = SPORT_DETAILS[item]
                            return (
                                <button key={item} type="button" className={`booking-sport-option ${active ? 'is-active' : ''}`} aria-pressed={active} onClick={() => changeSport(item)}>
                                    <span className="booking-sport-mark">{details.mark}</span>
                                    <span className="booking-sport-copy"><strong>{details[isArabic ? 'ar' : 'en']}</strong><small>{details[isArabic ? 'courtsAr' : 'courtsEn']}</small></span>
                                    <span className="booking-sport-indicator" aria-hidden="true">{active ? '✓' : '＋'}</span>
                                </button>
                            )
                        })}
                    </div>
                </div>
            </section>

            {notice && <div className="booking-alert booking-alert-success" role="status"><span className="booking-alert-icon">✓</span><span>{notice}</span><button type="button" onClick={() => setNotice('')} aria-label={t.dismiss}>×</button></div>}
            {error && <div className="booking-alert booking-alert-error" role="alert"><span className="booking-alert-icon">!</span><span>{getLocalizedError(error, locale)}</span><button type="button" onClick={() => setError('')} aria-label={t.dismissError}>×</button></div>}

            <section className="booking-panel booking-availability-panel">
                <div className="booking-panel-heading booking-availability-heading">
                    <div><span className="booking-step-label">{t.liveAvailability}</span><h2>{t.findTime}</h2><p>{t.availabilityHelp}</p></div>
                    <div className="booking-availability-meta"><span className="booking-live-dot" /> {t.liveSlots} <span className="booking-meta-divider">/</span> {courtCount} {courtCount === 1 ? (isArabic ? t.court : t.court) : t.courts}</div>
                </div>

                {!data && !error && (
                    <div className="booking-loading" role="status"><span className="booking-spinner" /><div><strong>{t.checking}</strong><span>{t.latestTimes}</span></div></div>
                )}

                {data && data.courts.length === 0 && (
                    <div className="booking-empty"><span className="booking-empty-mark">⌁</span><strong>{t.noneAvailable}</strong><p>{t.tryAnother}</p></div>
                )}

                {data && data.courts.length > 0 && (
                    <>
                        <div className="booking-table-wrap">
                            <table className="booking-table">
                                <thead><tr><th className="booking-court-column">{t.courtTime}</th>{headerSlots.map((slot) => <th key={slot.label}>{slot.label}</th>)}</tr></thead>
                                <tbody>
                                {data.courts.map((court) => (
                                    <tr key={court.courtId}>
                                        <th scope="row" className="booking-court-name"><span className="booking-court-badge">{SPORT_DETAILS[sport].mark}</span><span><strong>{localCourtName(court.courtName, locale)}</strong><small>{selectedSportName}</small></span></th>
                                        {court.slots.map((slot, index) => {
                                            const chosen = isChosen(court, index)
                                            const statusLabel = slot.status === 'booked' ? t.booked : slot.status === 'past' ? t.past : `${t.book} ${formatTime(slot.startsAt)} ${isArabic ? 'مقابل' : 'for'} ${money(slot.price, locale)}`
                                            return (
                                                <td key={slot.startsAt}>
                                                    <button
                                                        type="button"
                                                        className={`booking-slot ${slot.status} ${slot.peak ? 'is-peak' : ''} ${chosen ? 'is-chosen' : ''}`}
                                                        disabled={slot.status !== 'free'}
                                                        onClick={() => pick(court, index)}
                                                        aria-label={`${localCourtName(court.courtName, locale)}, ${statusLabel}`}
                                                        title={slot.peak ? t.peakHour : t.offPeakHour}
                                                    >
                                                        {slot.status === 'booked' ? <span className="booking-slot-unavailable">{t.booked}</span> : slot.status === 'past' ? <span className="booking-slot-past">—</span> : <><strong>{Number(slot.price)}</strong><small>{isArabic ? 'د.أ' : 'JD'}</small></>}
                                                    </button>
                                                </td>
                                            )
                                        })}
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="booking-legend"><span><i className="booking-legend-swatch available" /> {t.available}</span><span><i className="booking-legend-swatch peak" /> {t.peakPricing}</span><span><i className="booking-legend-swatch booked" /> {t.alreadyBooked}</span><span className="booking-legend-note">{t.priceUnit}</span></div>
                    </>
                )}
            </section>

            {selected && chosenSlots.length > 0 && (
                <motion.section className="booking-confirm-panel" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} aria-label={t.confirmStep}>
                    <div className="booking-confirm-main">
                        <span className="booking-step-label">{t.confirmStep}</span>
                        <h2>{t.lockCourt}</h2>
                        <div className="booking-confirm-court"><span className="booking-confirm-mark">{SPORT_DETAILS[sport].mark}</span><div><strong>{localCourtName(selected.court.courtName, locale)}</strong><span>{selectedSportName} <i>·</i> {localDateLabel(selectedDate, locale)}</span></div></div>
                        <div className="booking-confirm-time"><span className="booking-confirm-clock">◷</span><div><strong>{formatTime(chosenSlots[0].startsAt)} <i>—</i> {formatTime(chosenSlots[chosenSlots.length - 1].endsAt)}</strong><span>{t.selectedTime}</span></div></div>
                    </div>
                    <div className="booking-confirm-summary">
                        <label className="booking-duration-label" htmlFor="booking-duration"><span>{t.duration}</span><select id="booking-duration" value={hours} onChange={(event) => setHours(Number(event.target.value))}>
                            {Array.from({ length: maxHours }, (_, index) => <option key={index + 1} value={index + 1}>{index + 1} {isArabic ? (index === 0 ? t.hour : t.hours) : (index > 0 ? t.hours : t.hour)}</option>)}
                        </select></label>
                        <div className="booking-total-row"><span>{t.totalPrice}</span><strong>{money(total, locale)}</strong></div>
                        <p className="booking-payment-note"><span>✓</span> {t.payAtClub}</p>
                        <button className="booking-confirm-button" type="button" onClick={book} disabled={busy}>{busy ? <><span className="booking-button-spinner" /> {t.reserving}</> : <>{t.confirmBooking} <span>↗</span></>}</button>
                        <button className="booking-cancel-button" type="button" onClick={() => setSelected(null)} disabled={busy}>{t.cancelSelection}</button>
                    </div>
                </motion.section>
            )}

            <div className="booking-bottom-note"><span className="booking-bottom-shield">✓</span><span><strong>{t.confidence}</strong> {t.assurance}</span><span className="booking-bottom-hours">{t.openDaily} · {t.hoursLine}</span></div>
        </div>
    )
}
