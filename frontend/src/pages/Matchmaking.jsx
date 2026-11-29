import { useEffect, useState, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api, { errorMessage } from '../api'
import { useAuth } from '../auth'
import './matchmaking.css'
import { WHATSAPP_HREF } from '../site/links'

// ─── Helpers ───────────────────────────────────────────────────────────────────

function sportLabel(sport) {
  return { padel: 'Padel', tennis: 'Tennis', pickleball: 'Pickleball' }[sport] || sport
}
function skillLabel(level) {
  return { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced', open: 'Open level' }[level] || level
}
function fmtDate(iso) {
  if (!iso) return '—'
  return new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Amman' }).format(new Date(iso))
}
function fmtTime(iso) {
  if (!iso) return '—'
  return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Amman', hour12: false }).format(new Date(iso))
}
function fmtMoney(n) {
  return `${Number(n || 0).toFixed(2)} JD`
}

// ─── Icons ──────────────────────────────────────────────────────────────────────

function Icon({ name, size = 18 }) {
  const paths = {
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    court: <><rect x="3" y="3" width="18" height="18" rx="1"/><path d="M12 3v18M3 12h18"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    close: <path d="m6 6 12 12M18 6 6 18"/>,
    trophy: <><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0 0 12 0V2Z"/></>,
    info: <><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></>,
    star: <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] || paths.calendar}</svg>
}

// ─── Match card ─────────────────────────────────────────────────────────────────

function MatchCard({ match, onJoin }) {
  const pct = Math.round((match.confirmedCount / match.maxPlayers) * 100)
  const isFull = match.availableSpots === 0
  const sport = String(match.sport || '').toLowerCase()

  return (
    <article className="mm-card">
      <div className="mm-card-header">
        <span className={`mm-sport-badge ${sport}`}>{sportLabel(match.sport)}</span>
        <span className={`mm-status-badge ${isFull ? 'full' : ''}`}>
          {isFull ? 'Full — waitlist open' : `${match.availableSpots} spot${match.availableSpots !== 1 ? 's' : ''} left`}
        </span>
      </div>

      <div className="mm-card-body">
        <h3 className="mm-card-title">{match.courtName} · {fmtDate(match.startsAt)}</h3>

        <div className="mm-card-meta">
          <div className="mm-meta-item">
            <span className="mm-meta-label">Time</span>
            <span className="mm-meta-value">{fmtTime(match.startsAt)} – {fmtTime(match.endsAt)}</span>
          </div>
          <div className="mm-meta-item">
            <span className="mm-meta-label">Players</span>
            <span className="mm-meta-value">{match.confirmedCount} / {match.maxPlayers}</span>
          </div>
          {match.skillLevel && match.skillLevel !== 'open' && (
            <div className="mm-meta-item" style={{ gridColumn: '1 / -1' }}>
              <span className="mm-meta-label">Skill level</span>
              <span className="mm-meta-value">
                <span className="mm-skill-tag"><Icon name="star" size={11} />{skillLabel(match.skillLevel)}</span>
              </span>
            </div>
          )}
        </div>

        <div className="mm-capacity">
          <div className="mm-capacity-label">
            <span>Capacity</span>
            <strong>{match.confirmedCount} / {match.maxPlayers}</strong>
          </div>
          <div className="mm-capacity-bar">
            <div className={`mm-capacity-fill ${isFull ? 'full' : ''}`} style={{ width: `${pct}%` }} />
          </div>
        </div>

        {match.description && (
          <p style={{ fontSize: 11, color: '#66778d', margin: '8px 0 0', lineHeight: 1.6 }}>{match.description}</p>
        )}
      </div>

      <div className="mm-card-footer">
        <div className="mm-price">
          <span className="mm-price-value">{fmtMoney(match.pricePerPlayer)}</span>
          <span className="mm-price-label">per player · paid at club</span>
        </div>
        <button
          className={`mm-join-btn ${isFull ? 'waitlist' : ''}`}
          onClick={() => onJoin(match)}
        >
          {isFull ? 'Join Waitlist' : 'Join Match'}
        </button>
      </div>
    </article>
  )
}

// ─── Reservation confirmation modal ────────────────────────────────────────────

function ReservationModal({ match, result, onClose, isWaitlist }) {
  return (
    <div className="mm-modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="mm-modal">
        <div className="mm-modal-header">
          <div>
            <div style={{ fontSize: 9, fontWeight: 900, letterSpacing: '.14em', textTransform: 'uppercase', color: '#005fa7', marginBottom: 6 }}>
              {isWaitlist ? 'Joined Waiting List' : 'Reservation Confirmed'}
            </div>
            <h2>{isWaitlist ? 'You\'re on the list!' : 'Spot reserved!'}</h2>
          </div>
          <button className="mm-modal-close" onClick={onClose} aria-label="Close"><Icon name="close" size={15} /></button>
        </div>
        <div className="mm-modal-body">
          <div className="mm-success-check"><Icon name="check" size={24} /></div>

          {!isWaitlist && result && (
            <>
              {[
                ['Sport', sportLabel(match.sport)],
                ['Court', match.courtName],
                ['Date', fmtDate(match.startsAt)],
                ['Time', `${fmtTime(match.startsAt)} – ${fmtTime(match.endsAt)}`],
                ['Price per player', fmtMoney(result.pricePerPlayer)],
                ['Reservation status', result.status],
                ['Payment status', 'UNPAID'],
              ].map(([label, value]) => (
                <div key={label} className="mm-confirm-row">
                  <span>{label}</span><span>{value}</span>
                </div>
              ))}
            </>
          )}

          {isWaitlist && result && (
            <p style={{ fontSize: 12, color: '#66778d', lineHeight: 1.7 }}>
              You have joined the waiting list. If a spot opens up, you will see an offer in <strong>My Reservations</strong>.
              You will have <strong>10 minutes</strong> to accept the offer before it is passed to the next person.
            </p>
          )}

          <div className="mm-payment-notice">
            <strong>💳 Payment at the Club / الدفع في النادي</strong>
            No online payment is required. Please pay at SERVA Racket Club reception on the day of the match.
          </div>

          <div className="mm-modal-actions">
            <button className="primary" onClick={onClose}>Done</button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Join confirmation modal ───────────────────────────────────────────────────

function JoinModal({ match, onConfirm, onClose, loading, error }) {
  const isFull = match.availableSpots === 0
  return (
    <div className="mm-modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="mm-modal">
        <div className="mm-modal-header">
          <div>
            <div style={{ fontSize: 9, fontWeight: 900, letterSpacing: '.14em', textTransform: 'uppercase', color: '#005fa7', marginBottom: 6 }}>
              {isFull ? 'Join Waiting List' : 'Reserve Your Spot'}
            </div>
            <h2>{match.courtName}</h2>
          </div>
          <button className="mm-modal-close" onClick={onClose} aria-label="Close"><Icon name="close" size={15} /></button>
        </div>
        <div className="mm-modal-body">
          {[
            ['Sport', sportLabel(match.sport)],
            ['Date', fmtDate(match.startsAt)],
            ['Time', `${fmtTime(match.startsAt)} – ${fmtTime(match.endsAt)}`],
            ['Skill level', skillLabel(match.skillLevel)],
            ['Price per player', fmtMoney(match.pricePerPlayer)],
            isFull ? ['Status', `Match full · ${match.waitlistCount} on waitlist`] : ['Spots left', `${match.availableSpots} of ${match.maxPlayers}`],
          ].map(([label, value]) => (
            <div key={label} className="mm-confirm-row">
              <span>{label}</span><span>{value}</span>
            </div>
          ))}

          <div className="mm-payment-notice">
            <strong>💳 Payment at the Club / الدفع في النادي</strong>
            {isFull
              ? 'You will join the waiting list. If a spot opens, you will have 10 minutes to accept.'
              : 'Your spot will be reserved and payment is due at the club on the day of the match.'}
          </div>

          {error && (
            <p style={{ color: '#bf3e43', fontSize: 11, marginTop: 12, padding: '10px', background: '#fff0f0', borderRadius: 10 }}>{error}</p>
          )}

          <div className="mm-modal-actions">
            <button className="secondary" onClick={onClose} disabled={loading}>Cancel</button>
            <button className="primary" onClick={onConfirm} disabled={loading}>
              {loading ? 'Please wait…' : isFull ? 'Join Waiting List' : 'Confirm Reservation'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Main Matchmaking Page ─────────────────────────────────────────────────────

export default function MatchmakingPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [sportFilter, setSportFilter] = useState('')
  const [skillFilter, setSkillFilter] = useState('')
  const [joinTarget, setJoinTarget] = useState(null)    // match to join
  const [joinLoading, setJoinLoading] = useState(false)
  const [joinError, setJoinError] = useState('')
  const [confirmResult, setConfirmResult] = useState(null) // { match, result, isWaitlist }

  const load = useCallback(() => {
    setLoading(true)
    const params = new URLSearchParams()
    if (sportFilter) params.set('sport', sportFilter)
    if (skillFilter) params.set('skillLevel', skillFilter)
    api.get(`/matches?${params}`)
      .then(({ data }) => { setMatches(data); setError('') })
      .catch(err => setError(errorMessage(err)))
      .finally(() => setLoading(false))
  }, [sportFilter, skillFilter])

  // Fetch public match data when filters change.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load() }, [load])

  function handleJoinClick(match) {
    if (!user) {
      navigate(`/login?redirect=/matchmaking`)
      return
    }
    setJoinTarget(match)
    setJoinError('')
  }

  async function handleConfirmJoin() {
    if (!joinTarget) return
    setJoinLoading(true)
    setJoinError('')
    const isFull = joinTarget.availableSpots === 0
    try {
      if (isFull) {
        const { data } = await api.post(`/matches/${joinTarget.id}/waitlist`)
        setConfirmResult({ match: joinTarget, result: data, isWaitlist: true })
      } else {
        const { data } = await api.post(`/matches/${joinTarget.id}/join`)
        setConfirmResult({ match: joinTarget, result: data, isWaitlist: false })
      }
      setJoinTarget(null)
      load() // refresh availability
    } catch (err) {
      setJoinError(errorMessage(err))
    } finally {
      setJoinLoading(false)
    }
  }

  return (
    <div className="mm-page">
      <div className="mm-hero">
        <div className="mm-hero-inner">
          <h1>Find a match</h1>
          <p>Short a player, or want a game at your level? Take one spot in an open padel, tennis or pickleball match and pay your share at the club.</p>
        </div>
      </div>

      <div className="mm-content">
        {/* Filters */}
        <div className="mm-filters">
          <label>
            Sport
            <select value={sportFilter} onChange={e => setSportFilter(e.target.value)}>
              <option value="">All sports</option>
              <option value="padel">Padel</option>
              <option value="tennis">Tennis</option>
              <option value="pickleball">Pickleball</option>
            </select>
          </label>
          <label>
            Skill level
            <select value={skillFilter} onChange={e => setSkillFilter(e.target.value)}>
              <option value="">All levels</option>
              <option value="open">Open level</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </label>
          {(sportFilter || skillFilter) && (
            <button className="mm-filter-reset" onClick={() => { setSportFilter(''); setSkillFilter('') }}>
              Clear filters
            </button>
          )}
          <span style={{ marginLeft: 'auto', fontSize: 10, color: '#8b98aa', whiteSpace: 'nowrap' }}>
            {!loading && `${matches.length} match${matches.length !== 1 ? 'es' : ''}`}
          </span>
        </div>

        {/* Grid */}
        <div className="mm-grid">
          {loading && (
            <div className="mm-state">
              <span className="admin-spinner" style={{ width: 28, height: 28 }} />
              <strong>Loading matches…</strong>
            </div>
          )}
          {!loading && error && (
            <div className="mm-state">
              <div className="mm-state-icon"><Icon name="info" size={24} /></div>
              <strong>Could not load matches</strong>
              <p>{error}</p>
              <button className="mm-join-btn" onClick={load} style={{ marginTop: 4 }}>Try again</button>
            </div>
          )}
          {!loading && !error && matches.length === 0 && (
            <div className="mm-state">
              <div className="mm-state-icon"><Icon name="trophy" size={24} /></div>
              <strong>No upcoming matches</strong>
              <p>{sportFilter || skillFilter ? 'Try adjusting your filters.' : 'Check back soon for new organised matches.'}</p>
              {!sportFilter && !skillFilter && (
                <div className="mm-state-actions">
                  <Link className="btn btn--primary" to="/book">Book a court instead</Link>
                  <a className="btn btn--secondary" href={WHATSAPP_HREF} target="_blank" rel="noreferrer">Ask the club on WhatsApp</a>
                </div>
              )}
            </div>
          )}
          {!loading && !error && matches.map(match => (
            <MatchCard key={match.id} match={match} onJoin={handleJoinClick} />
          ))}
        </div>
      </div>

      {/* Join confirmation modal */}
      {joinTarget && (
        <JoinModal
          match={joinTarget}
          onConfirm={handleConfirmJoin}
          onClose={() => { setJoinTarget(null); setJoinError('') }}
          loading={joinLoading}
          error={joinError}
        />
      )}

      {/* Success modal */}
      {confirmResult && (
        <ReservationModal
          match={confirmResult.match}
          result={confirmResult.result}
          isWaitlist={confirmResult.isWaitlist}
          onClose={() => setConfirmResult(null)}
        />
      )}
    </div>
  )
}
