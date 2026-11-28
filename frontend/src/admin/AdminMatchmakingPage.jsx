import { useEffect, useMemo, useState, useCallback } from 'react'
import api, { errorMessage } from '../api'
import { useAdminLocale } from './AdminLocale'

// ─── Locale helpers ──────────────────────────────────────────────────────────
const TEXT = {
  en: {
    beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced', open: 'Open / all levels',
    draft: 'Draft', published: 'Published', cancelled: 'Cancelled', completed: 'Completed', confirmed: 'Confirmed',
    draftHint: 'A draft is private and will not appear to members.', publishedHint: 'Published matches appear on the member matchmaking page immediately.',
    createdPublished: 'Match created and published. Members can see it now.', createdDraft: 'Draft saved. Publish it when you are ready for members to see it.',
    paid: 'Paid', unpaid: 'Unpaid', waiting: 'Waiting', offered: 'Offer sent', accepted: 'Accepted', declined: 'Declined', expired: 'Expired', removed: 'Removed',
    loading: 'Loading data…', unable: 'Unable to load', retry: 'Try again', dismiss: 'Dismiss',
    editMatch: 'Edit Match', createMatch: 'Create Match', updateDetails: 'Update match details', newMatch: 'New organised match',
    court: 'Court', selectCourt: 'Select a court…', startDate: 'Start date & time', endDate: 'End date & time', maxPlayers: 'Max players',
    pricePlayer: 'Price per player (JD)', skill: 'Skill level', status: 'Status', notes: 'Notes / description (optional)', notesPlaceholder: 'Any details members should know…',
    cancel: 'Cancel', saving: 'Saving…', saveChanges: 'Save changes', create: 'Create match',
    selectCourtError: 'Please select a court.', invalidDate: 'Invalid date/time.', endAfterStart: 'End time must be after start time.', futureStart: 'Start time must be in the future.', negativePrice: 'Price cannot be negative.',
    details: 'Match Details', sport: 'Sport', date: 'Date', time: 'Time', pricePerPlayer: 'Price / player', players: 'Players',
    expectedTotal: 'Expected total', collected: 'Collected', confirmedPlayers: 'confirmed players', participants: 'Participants', waitlist: 'Waitlist', member: 'Member', priceLocked: 'Price locked', reservation: 'Reservation', payment: 'Payment', actions: 'Actions',
    markPaid: 'Mark paid', markUnpaid: 'Mark unpaid', paymentUpdated: 'Payment status updated.', noParticipants: 'No participants yet.', noWaitlist: 'No waiting list entries.',
    publishConfirm: 'Publish this match? This will block the court slot and allow members to join.', publishSuccess: 'Match published.',
    cancelConfirm: 'Cancel this match? All confirmed reservations will be cancelled. This cannot be undone.', cancelSuccess: 'Match cancelled. All reservations have been cancelled.',
    updated: 'Match updated.', created: 'Match created.', all: 'All', allSports: 'All sports', allLevels: 'All levels',
    match: 'Match', dateTime: 'Date & Time', pricePer: 'Price/player', noMatches: 'No matches found. Create one to get started.',
    spotsWaitlist: 'on waitlist', edit: 'Edit', publish: 'Publish', cancelMatch: 'Cancel match',
    skillLevel: 'Skill level', waitlistStatus: 'Status', joined: 'Joined', offerExpires: 'Offer expires',
    participantsCount: 'Participants', waitlistCount: 'Waiting list', expected: 'Expected total',
  },
  ar: {
    beginner: 'مبتدئ', intermediate: 'متوسط', advanced: 'متقدم', open: 'مفتوح لجميع المستويات',
    draft: 'مسودة', published: 'منشورة', cancelled: 'ملغاة', completed: 'مكتملة', confirmed: 'مؤكد',
    draftHint: 'المسودة خاصة ولن تظهر للأعضاء.', publishedHint: 'المباريات المنشورة تظهر مباشرة في صفحة المباريات للأعضاء.',
    createdPublished: 'تم إنشاء المباراة ونشرها، وأصبحت ظاهرة للأعضاء.', createdDraft: 'تم حفظ المسودة. انشريها عندما تصبح جاهزة للظهور للأعضاء.',
    paid: 'مدفوع', unpaid: 'غير مدفوع', waiting: 'بانتظار الدور', offered: 'تم إرسال العرض', accepted: 'تم القبول', declined: 'مرفوض', expired: 'منتهي', removed: 'تمت الإزالة',
    loading: 'جارٍ تحميل البيانات…', unable: 'تعذّر تحميل البيانات', retry: 'إعادة المحاولة', dismiss: 'إغلاق التنبيه',
    editMatch: 'تعديل المباراة', createMatch: 'إنشاء مباراة', updateDetails: 'تحديث تفاصيل المباراة', newMatch: 'مباراة منظمة جديدة',
    court: 'الملعب', selectCourt: 'اختاري ملعبًا…', startDate: 'تاريخ ووقت البداية', endDate: 'تاريخ ووقت النهاية', maxPlayers: 'الحد الأقصى للاعبين',
    pricePlayer: 'السعر لكل لاعب (دينار)', skill: 'مستوى المهارة', status: 'الحالة', notes: 'ملاحظات / وصف (اختياري)', notesPlaceholder: 'أضيفي أي تفاصيل مهمة للأعضاء…',
    cancel: 'إلغاء', saving: 'جارٍ الحفظ…', saveChanges: 'حفظ التعديلات', create: 'إنشاء المباراة',
    selectCourtError: 'يرجى اختيار ملعب.', invalidDate: 'التاريخ أو الوقت غير صالح.', endAfterStart: 'يجب أن يكون وقت النهاية بعد وقت البداية.', futureStart: 'يجب أن يكون موعد المباراة في المستقبل.', negativePrice: 'لا يمكن أن يكون السعر سالبًا.',
    details: 'تفاصيل المباراة', sport: 'اللعبة', date: 'التاريخ', time: 'الوقت', pricePerPlayer: 'السعر لكل لاعب', players: 'اللاعبون',
    expectedTotal: 'الإجمالي المتوقع', collected: 'المبلغ المحصّل', confirmedPlayers: 'لاعبين مؤكدين', participants: 'المشاركون', waitlist: 'قائمة الانتظار', member: 'العضو', priceLocked: 'السعر المثبّت', reservation: 'الحجز', payment: 'الدفع', actions: 'الإجراءات',
    markPaid: 'تسجيل الدفع', markUnpaid: 'إلغاء تسجيل الدفع', paymentUpdated: 'تم تحديث حالة الدفع.', noParticipants: 'لا يوجد مشاركون حتى الآن.', noWaitlist: 'قائمة الانتظار فارغة.',
    publishConfirm: 'هل تريدين نشر المباراة؟ سيؤدي ذلك إلى حجز الملعب وإتاحة الانضمام للأعضاء.', publishSuccess: 'تم نشر المباراة.',
    cancelConfirm: 'هل تريدين إلغاء المباراة؟ سيتم إلغاء جميع الحجوزات المؤكدة. لا يمكن التراجع عن هذا الإجراء.', cancelSuccess: 'تم إلغاء المباراة وجميع الحجوزات.',
    updated: 'تم تحديث المباراة.', created: 'تم إنشاء المباراة.', all: 'الكل', allSports: 'كل الألعاب', allLevels: 'كل المستويات',
    match: 'المباراة', dateTime: 'التاريخ والوقت', pricePer: 'السعر لكل لاعب', noMatches: 'لا توجد مباريات. أنشئي مباراة جديدة للبدء.',
    spotsWaitlist: 'في قائمة الانتظار', edit: 'تعديل', publish: 'نشر', cancelMatch: 'إلغاء المباراة',
    skillLevel: 'مستوى المهارة', waitlistStatus: 'الحالة', joined: 'تاريخ الانضمام', offerExpires: 'انتهاء العرض',
    participantsCount: 'المشاركون', waitlistCount: 'قائمة الانتظار', expected: 'الإجمالي المتوقع',
  },
}
const tr = (key, ar = false) => (TEXT[ar ? 'ar' : 'en'][key] ?? key)
function sportLabel(sport, ar = false) {
  const map = { padel: ar ? 'بادل' : 'Padel', tennis: ar ? 'تنس' : 'Tennis', pickleball: ar ? 'بيكلبول' : 'Pickleball' }
  return map[sport] || sport
}
function skillLabel(level, ar = false) { return tr(level, ar) }
function statusLabel(status, ar = false) { return tr(status, ar) }
function courtLabel(name, ar = false) {
  if (!ar || !name) return name || '—'
  return name.replace(/Pickleball/i, 'بيكلبول').replace(/Padel/i, 'بادل').replace(/Tennis/i, 'تنس')
}
function fmtDate(iso, ar = false) {
  if (!iso) return '—'
  return new Intl.DateTimeFormat(ar ? 'ar-JO-u-nu-latn' : 'en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Amman' }).format(new Date(iso))
}
function fmtDateTime(iso, ar = false) {
  if (!iso) return '—'
  return new Intl.DateTimeFormat(ar ? 'ar-JO-u-nu-latn' : 'en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Amman', hour12: false }).format(new Date(iso))
}
function fmtTime(iso, ar = false) {
  if (!iso) return '—'
  return new Intl.DateTimeFormat(ar ? 'ar-JO-u-nu-latn' : 'en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Amman', hour12: false }).format(new Date(iso))
}
function fmtMoney(n, ar = false) { return `${Number(n || 0).toFixed(3)} ${ar ? 'د.أ' : 'JD'}` }

// ─── Icons ───────────────────────────────────────────────────────────────────
function Icon({ name, size = 18 }) {
  const shapes = {
    plus: <><path d="M12 5v14M5 12h14"/></>,
    edit: <><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5Z"/></>,
    publish: <path d="M12 19V5M5 12l7-7 7 7"/>,
    cancel: <><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></>,
    refresh: <><path d="M20 11a8 8 0 0 0-14.8-3L3 11"/><path d="M3 5v6h6M4 13a8 8 0 0 0 14.8 3L21 13"/><path d="M21 19v-6h-6"/></>,
    close: <path d="m6 6 12 12M18 6 6 18"/>,
    check: <path d="m5 12 4 4L19 6"/>,
    money: <><circle cx="12" cy="12" r="9"/><path d="M16 8.5c-.7-.8-1.7-1.2-3-1.2-1.5 0-2.6.8-2.6 2s1.1 1.8 2.8 2.2c1.8.4 2.8 1 2.8 2.3s-1.3 2.3-3.1 2.3c-1.4 0-2.7-.5-3.5-1.5M12.9 5.5v13"/></>,
    list: <><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></>,
    trophy: <><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0 0 12 0V2Z"/></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{shapes[name] || shapes.calendar}</svg>
}

function PageHeading({ eyebrow, title, description, action }) {
  return <div className="admin-page-heading"><div><div className="admin-eyebrow">{eyebrow}</div><h1>{title}</h1>{description && <p>{description}</p>}</div>{action && <div className="admin-heading-action">{action}</div>}</div>
}
function Notice({ type = 'info', children, onClose }) {
  const ar = useAdminLocale() === 'ar'
  if (!children) return null
  return <div className={`admin-notice ${type}`} role="status"><span>{children}</span>{onClose && <button onClick={onClose} aria-label={ar ? 'إغلاق التنبيه' : 'Dismiss'}><Icon name="close" size={15} /></button>}</div>
}
function Badge({ children, tone = 'neutral' }) {
  return <span className={`admin-badge ${tone}`}>{children}</span>
}
function StatePanel({ loading, error, retry, empty, children, ar = false }) {
  if (loading) return <div className="admin-state-panel"><span className="admin-spinner" /><strong>{tr('loading', ar)}</strong></div>
  if (error)   return <div className="admin-state-panel"><strong>{tr('unable', ar)}</strong><p>{error}</p><button className="admin-button secondary" onClick={retry}>{tr('retry', ar)}</button></div>
  if (empty)   return <div className="admin-state-panel"><span className="admin-empty-icon"><Icon name="trophy" size={24} /></span><strong>{empty}</strong></div>
  return children
}

function matchStatusTone(status) {
  return status === 'published' ? 'success' : status === 'cancelled' ? 'danger' : status === 'completed' ? 'neutral' : 'warning'
}

// ─── Match Form Modal ─────────────────────────────────────────────────────────

function MatchFormModal({ editMatch, courts, onSave, onClose }) {
  const ar = useAdminLocale() === 'ar'
  const now = new Date()
  const defaultStart = new Date(now.getTime() + 24*60*60*1000)
  const pad = n => String(n).padStart(2, '0')
  const toLocal = (d) => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`

  const [form, setForm] = useState({
    courtId: editMatch?.courtId || (courts[0]?.id || ''),
    startsAt: editMatch ? toLocal(new Date(editMatch.startsAt)) : toLocal(defaultStart),
    endsAt: editMatch ? toLocal(new Date(editMatch.endsAt)) : toLocal(new Date(defaultStart.getTime() + 2*60*60*1000)),
    maxPlayers: editMatch?.maxPlayers ?? 4,
    pricePerPlayer: editMatch?.pricePerPlayer ?? '35.000',
    skillLevel: editMatch?.skillLevel ?? 'open',
    description: editMatch?.description ?? '',
    status: editMatch?.status ?? 'published',
  })
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  function set(key, val) { setForm(f => ({ ...f, [key]: val })) }

  async function submit(e) {
    e.preventDefault()
    setFormError('')
    // Basic validation
    if (!form.courtId) { setFormError(tr('selectCourtError', ar)); return }
    const s = new Date(form.startsAt), en = new Date(form.endsAt)
    if (isNaN(s.getTime()) || isNaN(en.getTime())) { setFormError(tr('invalidDate', ar)); return }
    if (en <= s) { setFormError(tr('endAfterStart', ar)); return }
    if (s <= new Date()) { setFormError(tr('futureStart', ar)); return }
    if (Number(form.pricePerPlayer) < 0) { setFormError(tr('negativePrice', ar)); return }

    setSaving(true)
    // Convert local datetime to offset (Amman = +03:00)
    function toAmman(localStr) {
      // localStr is "YYYY-MM-DDTHH:mm" local input
      return localStr + ':00+03:00'
    }
    const court = courts.find(c => c.id === Number(form.courtId))
    const payload = {
      sport: court ? court.sport : 'padel', // Fallback just in case
      courtId: Number(form.courtId),
      startsAt: toAmman(form.startsAt),
      endsAt: toAmman(form.endsAt),
      maxPlayers: Number(form.maxPlayers),
      pricePerPlayer: Number(form.pricePerPlayer),
      skillLevel: form.skillLevel,
      description: form.description || null,
    }
    
    try {
      payload.status = form.status
      const response = editMatch
        ? await api.patch(`/admin/matchmaking/${editMatch.id}`, payload)
        : await api.post('/admin/matchmaking', payload)
      onSave(response.data)
    } catch (err) {
      setFormError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const inputStyle = { width: '100%', border: '1px solid #e0e8f1', borderRadius: 10, padding: '9px 12px', fontSize: 12, background: 'var(--ad-card)', color: 'var(--ad-ink)', outline: 'none' }
  const labelStyle = { display: 'grid', gap: 6, fontSize: 10, fontWeight: 800, color: '#66778d' }
  const gridRow = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(5,13,24,.52)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background: 'var(--ad-card)', borderRadius: 22, width: 'min(560px, 100%)', maxHeight: '92vh', overflowY: 'auto', boxShadow: '0 30px 80px rgba(0,0,0,.25)' }}>
        <div style={{ padding: '24px 24px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
          <div>
            <div style={{ fontSize: 9, fontWeight: 900, letterSpacing: '.14em', textTransform: 'uppercase', color: '#005fa7', marginBottom: 6 }}>
              {editMatch ? tr('editMatch', ar) : tr('createMatch', ar)}
            </div>
            <h2 style={{ margin: 0, fontSize: 22, fontWeight: 900, letterSpacing: '-.04em', color: 'var(--ad-ink)' }}>
              {editMatch ? tr('updateDetails', ar) : tr('newMatch', ar)}
            </h2>
          </div>
          <button onClick={onClose} style={{ display: 'grid', placeItems: 'center', width: 34, height: 34, border: '1px solid var(--ad-line)', borderRadius: 10, background: 'transparent', cursor: 'pointer', color: 'var(--ad-muted)' }}>
            <Icon name="close" size={15} />
          </button>
        </div>
        <form onSubmit={submit} style={{ padding: 24, display: 'grid', gap: 16 }}>
          <label style={labelStyle}>
            {tr('court', ar)} *
            <select value={form.courtId} onChange={e => set('courtId', e.target.value)} required style={inputStyle}>
              <option value="">{tr('selectCourt', ar)}</option>
              {courts.map(c => <option key={c.id} value={c.id}>{courtLabel(c.name, ar)} ({sportLabel(c.sport, ar)})</option>)}
            </select>
          </label>

          <div style={gridRow}>
            <label style={labelStyle}>
              {tr('startDate', ar)} *
              <input type="datetime-local" value={form.startsAt} onChange={e => set('startsAt', e.target.value)} required style={inputStyle} />
            </label>
            <label style={labelStyle}>
              {tr('endDate', ar)} *
              <input type="datetime-local" value={form.endsAt} onChange={e => set('endsAt', e.target.value)} required style={inputStyle} />
            </label>
          </div>

          <div style={gridRow}>
            <label style={labelStyle}>
              {tr('maxPlayers', ar)} *
              <input type="number" min="2" max="20" value={form.maxPlayers} onChange={e => set('maxPlayers', e.target.value)} required style={inputStyle} />
            </label>
            <label style={labelStyle}>
              {tr('pricePlayer', ar)} *
              <input type="number" min="0" step="0.001" value={form.pricePerPlayer} onChange={e => set('pricePerPlayer', e.target.value)} required style={inputStyle} />
            </label>
          </div>

          <div style={gridRow}>
            <label style={labelStyle}>
              {tr('skill', ar)}
              <select value={form.skillLevel} onChange={e => set('skillLevel', e.target.value)} style={inputStyle}>
                <option value="open">{tr('open', ar)}</option>
                <option value="beginner">{tr('beginner', ar)}</option>
                <option value="intermediate">{tr('intermediate', ar)}</option>
                <option value="advanced">{tr('advanced', ar)}</option>
              </select>
            </label>
            <label style={labelStyle}>
              {tr('status', ar)}
              <select value={form.status} onChange={e => set('status', e.target.value)} style={inputStyle}>
                <option value="published">{tr('published', ar)}</option>
                <option value="draft">{tr('draft', ar)}</option>
                {editMatch && <option value="completed">{tr('completed', ar)}</option>}
                {editMatch && <option value="cancelled">{tr('cancelled', ar)}</option>}
              </select>
              <small style={{ fontSize: 10, lineHeight: 1.5, fontWeight: 600, color: 'var(--ad-muted)' }}>
                {form.status === 'published' ? tr('publishedHint', ar) : tr('draftHint', ar)}
              </small>
            </label>
          </div>

          <label style={labelStyle}>
            {tr('notes', ar)}
            <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={3} maxLength={2000} style={{ ...inputStyle, resize: 'vertical' }} placeholder={tr('notesPlaceholder', ar)} />
          </label>

          {formError && <div style={{ padding: '10px 12px', background: '#fff0f0', border: '1px solid #f8d7d7', borderRadius: 10, color: '#bf3e43', fontSize: 11 }}>{formError}</div>}

          <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
            <button type="button" onClick={onClose} style={{ flex: 1, minHeight: 42, borderRadius: 11, border: '1px solid var(--ad-line)', background: 'transparent', cursor: 'pointer', fontSize: 11, fontWeight: 850, color: 'var(--ad-ink)' }}>
              {tr('cancel', ar)}
            </button>
            <button type="submit" disabled={saving} className="admin-button primary" style={{ flex: 1, minHeight: 42, fontSize: '11px !important' }}>
              {saving ? tr('saving', ar) : editMatch ? tr('saveChanges', ar) : tr('create', ar)}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Match Detail Drawer ───────────────────────────────────────────────────────

function MatchDetailPanel({ matchId, onClose, onRefresh }) {
  const ar = useAdminLocale() === 'ar'
  const [match, setMatch]   = useState(null)
  const [reservations, setReservations] = useState([])
  const [waitlist, setWaitlist] = useState([])
  const [totals, setTotals] = useState(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('participants')
  const [busyId, setBusyId] = useState(null)
  const [notice, setNotice] = useState(null)

  const load = useCallback(() => {
    setLoading(true)
    Promise.all([
      api.get(`/admin/matchmaking/${matchId}`),
      api.get(`/admin/matchmaking/${matchId}/reservations`),
      api.get(`/admin/matchmaking/${matchId}/waitlist`),
      api.get(`/admin/matchmaking/${matchId}/totals`),
    ])
      .then(([m, r, w, t]) => {
        setMatch(m.data); setReservations(r.data); setWaitlist(w.data); setTotals(t.data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [matchId])

  // Intentional: load data when the selected match changes.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load() }, [load])

  async function togglePayment(res) {
    setBusyId(res.id)
    setNotice(null)
    try {
      await api.patch(`/admin/matchmaking/reservations/${res.id}/payment`, { paid: res.paymentStatus !== 'paid' })
      setNotice({ type: 'success', text: tr('paymentUpdated', ar) })
      load(); onRefresh()
    } catch (err) { setNotice({ type: 'error', text: errorMessage(err) }) }
    finally { setBusyId(null) }
  }

  const thStyle = { padding: '9px 12px', background: 'var(--ad-card-alt)', color: 'var(--ad-soft)', fontSize: 8, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '.08em', borderBottom: '1px solid var(--ad-line)', textAlign: 'start', whiteSpace: 'nowrap' }
  const tdStyle = { padding: '11px 12px', borderBottom: '1px solid var(--ad-line)', fontSize: 10, color: 'var(--ad-muted)', verticalAlign: 'middle' }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(5,13,24,.45)', zIndex: 1500, display: 'flex', justifyContent: 'flex-end' }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ width: 'min(680px, 100vw)', height: '100%', background: 'var(--ad-card)', overflow: 'auto', boxShadow: '-20px 0 60px rgba(0,0,0,.18)', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '22px 24px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--ad-line)', paddingBottom: 18 }}>
          <h2 style={{ margin: 0, fontSize: 19, fontWeight: 900, letterSpacing: '-.04em', color: 'var(--ad-ink)' }}>{tr('details', ar)}</h2>
          <button onClick={onClose} style={{ display: 'grid', placeItems: 'center', width: 34, height: 34, border: '1px solid var(--ad-line)', borderRadius: 10, background: 'transparent', cursor: 'pointer', color: 'var(--ad-muted)' }}>
            <Icon name="close" size={15} />
          </button>
        </div>

        {loading && <div className="admin-state-panel"><span className="admin-spinner" /></div>}

        {!loading && match && (
          <>
            <div style={{ padding: '18px 24px 0' }}>
              {notice && <Notice type={notice.type} onClose={() => setNotice(null)}>{notice.text}</Notice>}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, marginBottom: 16 }}>
                {[
                  [tr('sport', ar), sportLabel(match.sport, ar)],
                  [tr('court', ar), courtLabel(match.courtName, ar)],
                  [tr('date', ar), fmtDate(match.startsAt, ar)],
                  [tr('time', ar), `${fmtTime(match.startsAt, ar)} – ${fmtTime(match.endsAt, ar)}`],
                  [tr('skill', ar), skillLabel(match.skillLevel, ar)],
                  [tr('pricePerPlayer', ar), fmtMoney(match.pricePerPlayer, ar)],
                  [tr('players', ar), `${match.confirmedCount} / ${match.maxPlayers}`],
                  [tr('status', ar), statusLabel(match.status, ar)],
                ].map(([k, v]) => (
                  <div key={k} style={{ display: 'grid', gap: 3 }}>
                    <span style={{ fontSize: 8, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '.1em', color: 'var(--ad-soft)' }}>{k}</span>
                    <span style={{ fontSize: 11, fontWeight: 750, color: 'var(--ad-ink)' }}>{v}</span>
                  </div>
                ))}
              </div>

              {totals && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 18 }}>
                  <div style={{ padding: 14, background: 'var(--ad-card-alt)', borderRadius: 12, border: '1px solid var(--ad-line)' }}>
                    <div style={{ fontSize: 9, fontWeight: 900, color: 'var(--ad-soft)', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 6 }}>{tr('expectedTotal', ar)}</div>
                    <div style={{ fontSize: 20, fontWeight: 900, color: 'var(--ad-ink)', letterSpacing: '-.04em' }}>{fmtMoney(totals.expectedTotal, ar)}</div>
                    <div style={{ fontSize: 9, color: 'var(--ad-muted)', marginTop: 3 }}>{totals.confirmedCount} {tr('confirmedPlayers', ar)}</div>
                  </div>
                  <div style={{ padding: 14, background: '#eefaf4', borderRadius: 12, border: '1px solid #d3f1e3' }}>
                    <div style={{ fontSize: 9, fontWeight: 900, color: '#20b779', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 6 }}>{tr('collected', ar)}</div>
                    <div style={{ fontSize: 20, fontWeight: 900, color: '#137b51', letterSpacing: '-.04em' }}>{fmtMoney(totals.collectedTotal, ar)}</div>
                    <div style={{ fontSize: 9, color: '#137b51', marginTop: 3 }}>{totals.paidCount} {tr('paid', ar)}</div>
                  </div>
                </div>
              )}

              {/* Tabs */}
              <div style={{ display: 'flex', gap: 5, borderBottom: '1px solid var(--ad-line)', marginBottom: 16 }}>
                {[['participants', `${tr('participants', ar)} (${reservations.length})`], ['waitlist', `${tr('waitlist', ar)} (${waitlist.filter(w => w.status === 'waiting' || w.status === 'offered').length})`]].map(([key, label]) => (
                  <button key={key} onClick={() => setTab(key)} style={{ border: 0, background: 'none', padding: '8px 12px', fontSize: 10, fontWeight: 850, cursor: 'pointer', borderBottom: `2px solid ${tab === key ? '#005fa7' : 'transparent'}`, color: tab === key ? '#005fa7' : 'var(--ad-muted)', transition: 'border-color .2s, color .2s' }}>{label}</button>
                ))}
              </div>
            </div>

            <div style={{ padding: '0 24px 24px', flex: 1 }}>
              {tab === 'participants' && (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0 }}>
                    <thead>
                      <tr>
                        {[tr('member', ar), tr('priceLocked', ar), tr('reservation', ar), tr('payment', ar), tr('actions', ar)].map(h => <th key={h} style={thStyle}>{h}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {reservations.map(res => (
                        <tr key={res.id}>
                          <td style={tdStyle}><strong style={{ display: 'block', color: 'var(--ad-ink)', fontSize: 10 }}>{res.fullName}</strong><small style={{ color: 'var(--ad-soft)', fontSize: 9 }}>{res.email}</small></td>
                          <td style={tdStyle}>{fmtMoney(res.priceSnapshot, ar)}</td>
                          <td style={tdStyle}><Badge tone={res.status === 'confirmed' ? 'success' : 'danger'}>{statusLabel(res.status, ar)}</Badge></td>
                          <td style={tdStyle}><Badge tone={res.paymentStatus === 'paid' ? 'success' : 'warning'}>{tr(res.paymentStatus, ar)}</Badge></td>
                          <td style={tdStyle}>
                            {res.status === 'confirmed' && (
                              <button
                                className="admin-table-action link"
                                disabled={busyId === res.id}
                                onClick={() => togglePayment(res)}
                                style={{ fontSize: 9, color: '#005fa7', border: 0, background: 'none', cursor: 'pointer', fontWeight: 850 }}
                              >
                                {busyId === res.id ? '…' : res.paymentStatus === 'paid' ? tr('markUnpaid', ar) : tr('markPaid', ar)}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                      {reservations.length === 0 && (
                        <tr><td colSpan={5} style={{ ...tdStyle, textAlign: 'center', padding: 28 }}>{tr('noParticipants', ar)}</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {tab === 'waitlist' && (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0 }}>
                    <thead>
                      <tr>
                        {['#', tr('member', ar), tr('status', ar), tr('joined', ar), tr('offerExpires', ar)].map(h => <th key={h} style={thStyle}>{h}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {waitlist.map(entry => (
                        <tr key={entry.id}>
                          <td style={tdStyle}>{entry.position || '—'}</td>
                          <td style={tdStyle}><strong style={{ display: 'block', color: 'var(--ad-ink)', fontSize: 10 }}>{entry.fullName}</strong><small style={{ color: 'var(--ad-soft)', fontSize: 9 }}>{entry.email}</small></td>
                          <td style={tdStyle}><Badge tone={entry.status === 'offered' ? 'warning' : entry.status === 'accepted' ? 'success' : 'neutral'}>{statusLabel(entry.status, ar)}</Badge></td>
                          <td style={tdStyle}>{fmtDateTime(entry.joinedAt, ar)}</td>
                          <td style={tdStyle}>{entry.offerExpiresAt ? fmtDateTime(entry.offerExpiresAt, ar) : '—'}</td>
                        </tr>
                      ))}
                      {waitlist.length === 0 && (
                        <tr><td colSpan={5} style={{ ...tdStyle, textAlign: 'center', padding: 28 }}>{tr('noWaitlist', ar)}</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

// ─── Admin Matchmaking Page ───────────────────────────────────────────────────

export function AdminMatchmakingPage() {
  const locale = useAdminLocale()
  const ar = locale === 'ar'
  const [matches, setMatches] = useState([])
  const [courts, setCourts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState(null)
  const [statusFilter, setStatusFilter] = useState('all')
  const [sportFilter, setSportFilter] = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [editMatch, setEditMatch] = useState(null)
  const [detailId, setDetailId] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const [reload, setReload] = useState(0)
  const refresh = () => { setLoading(true); setReload(v => v + 1) }

  useEffect(() => {
    let live = true
    Promise.all([
      api.get('/admin/matchmaking'),
      api.get('/courts'),
    ])
      .then(([m, c]) => { if (live) { setMatches(m.data); setCourts(c.data); setError('') } })
      .catch(err => { if (live) setError(errorMessage(err)) })
      .finally(() => { if (live) setLoading(false) })
    return () => { live = false }
  }, [reload])

  async function publishMatch(match) {
    if (!window.confirm(`${tr('publishConfirm', ar)}\n${courtLabel(match.courtName, ar)}`)) return
    setBusyId(match.id)
    setNotice(null)
    try {
      await api.post(`/admin/matchmaking/${match.id}/publish`)
      setNotice({ type: 'success', text: tr('publishSuccess', ar) })
      refresh()
    } catch (err) { setNotice({ type: 'error', text: errorMessage(err) }) }
    finally { setBusyId(null) }
  }

  async function cancelMatch(match) {
    if (!window.confirm(tr('cancelConfirm', ar))) return
    setBusyId(match.id)
    setNotice(null)
    try {
      await api.post(`/admin/matchmaking/${match.id}/cancel`)
      setNotice({ type: 'success', text: tr('cancelSuccess', ar) })
      refresh()
    } catch (err) { setNotice({ type: 'error', text: errorMessage(err) }) }
    finally { setBusyId(null) }
  }

  const filtered = useMemo(() =>
    matches.filter(m =>
      (statusFilter === 'all' || m.status === statusFilter) &&
      (sportFilter === 'all' || m.sport === sportFilter)
    ),
    [matches, statusFilter, sportFilter]
  )

  const statusFilters = [
    { key: 'all', label: tr('all', ar) },
    { key: 'draft', label: tr('draft', ar) },
    { key: 'published', label: tr('published', ar) },
    { key: 'completed', label: tr('completed', ar) },
    { key: 'cancelled', label: tr('cancelled', ar) },
  ]

  return (
    <div dir={ar ? 'rtl' : 'ltr'} lang={ar ? 'ar' : 'en'}>
      <PageHeading
        eyebrow={ar ? 'لوحة الإدارة / 06' : 'ADMIN WORKSPACE / 06'}
        title={ar ? 'إدارة المباريات' : 'Matchmaking'}
        description={ar ? 'أنشئ وأدر المباريات المنظمة للأعضاء.' : 'Create and manage organised matches for members.'}
        action={
          <button className="admin-button primary" onClick={() => { setEditMatch(null); setShowForm(true) }}>
            <Icon name="plus" size={15} />{ar ? 'إنشاء مباراة' : 'Create match'}
          </button>
        }
      />

      <Notice type={notice?.type} onClose={() => setNotice(null)}>{notice?.text}</Notice>

      <section className="admin-panel admin-list-panel">
        <div className="admin-toolbar">
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <select value={sportFilter} onChange={e => setSportFilter(e.target.value)} style={{ height: 38, border: '1px solid var(--ad-line)', borderRadius: 10, padding: '0 10px', fontSize: 10, background: 'var(--ad-card)', color: 'var(--ad-ink)' }}>
              <option value="all">{tr('allSports', ar)}</option>
              <option value="padel">{sportLabel('padel', ar)}</option>
              <option value="tennis">{sportLabel('tennis', ar)}</option>
              <option value="pickleball">{sportLabel('pickleball', ar)}</option>
            </select>
          </div>
          <button className="admin-button secondary" onClick={refresh}><Icon name="refresh" size={15} />{ar ? 'تحديث' : 'Refresh'}</button>
        </div>

        <div className="admin-filter-row">
          {statusFilters.map(f => (
            <button key={f.key} className={statusFilter === f.key ? 'active' : ''} onClick={() => setStatusFilter(f.key)}>{f.label}</button>
          ))}
        </div>

        <StatePanel loading={loading} error={error} retry={refresh} empty={filtered.length === 0 ? tr('noMatches', ar) : null} ar={ar}>
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  {[tr('match', ar), tr('court', ar), tr('dateTime', ar), tr('players', ar), tr('pricePer', ar), tr('status', ar), tr('actions', ar)].map(h => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(match => (
                  <tr key={match.id} style={{ cursor: 'pointer' }}>
                    <td onClick={() => setDetailId(match.id)}>
                      <strong>{sportLabel(match.sport, ar)}</strong>
                      <small>{skillLabel(match.skillLevel, ar)}</small>
                    </td>
                    <td onClick={() => setDetailId(match.id)}><strong>{courtLabel(match.courtName, ar)}</strong></td>
                    <td onClick={() => setDetailId(match.id)}>
                      <strong>{fmtDate(match.startsAt, ar)}</strong>
                      <small>{fmtTime(match.startsAt, ar)} – {fmtTime(match.endsAt, ar)}</small>
                    </td>
                    <td onClick={() => setDetailId(match.id)}>
                      <strong>{match.confirmedCount} / {match.maxPlayers}</strong>
                      {match.waitlistCount > 0 && <small>{match.waitlistCount} {tr('spotsWaitlist', ar)}</small>}
                    </td>
                    <td onClick={() => setDetailId(match.id)} className="admin-money-cell">
                      <strong>{fmtMoney(match.pricePerPlayer, ar)}</strong>
                    </td>
                    <td onClick={() => setDetailId(match.id)}>
                      <Badge tone={matchStatusTone(match.status)}>{statusLabel(match.status, ar)}</Badge>
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <button className="admin-button secondary" title={tr('edit', ar)} onClick={() => { setEditMatch(match); setShowForm(true) }} style={{ padding: '0 9px', minHeight: 30 }}>
                          <Icon name="edit" size={13} />
                        </button>
                        {match.status === 'draft' && (
                          <button className="admin-button primary" title={tr('publish', ar)} disabled={busyId === match.id} onClick={() => publishMatch(match)} style={{ padding: '0 9px', minHeight: 30, fontSize: '9px !important' }}>
                            <Icon name="publish" size={13} />
                          </button>
                        )}
                        {(match.status === 'draft' || match.status === 'published') && (
                          <button title={tr('cancelMatch', ar)} disabled={busyId === match.id} onClick={() => cancelMatch(match)} style={{ padding: '0 9px', minHeight: 30, border: '1px solid #f8d7d7', background: 'white', borderRadius: 10, cursor: 'pointer', color: '#bf3e43' }}>
                            <Icon name="cancel" size={13} />
                          </button>
                        )}
                        {busyId === match.id && <span className="admin-mini-spinner" />}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </StatePanel>
      </section>

      {showForm && (
        <MatchFormModal
          editMatch={editMatch}
          courts={courts}
          onClose={() => { setShowForm(false); setEditMatch(null) }}
          onSave={(saved) => {
            setShowForm(false)
            setEditMatch(null)
            const message = editMatch
              ? tr('updated', ar)
              : tr(saved?.status === 'published' ? 'createdPublished' : 'createdDraft', ar)
            setNotice({ type: 'success', text: message })
            refresh()
          }}
        />
      )}

      {detailId && (
        <MatchDetailPanel
          matchId={detailId}
          onClose={() => setDetailId(null)}
          onRefresh={refresh}
        />
      )}
    </div>
  )
}
