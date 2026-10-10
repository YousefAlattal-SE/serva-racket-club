import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { errorMessage } from '../api'
import { useAuth } from '../auth'
import logo from '../assets/serva-logo.jpg'
import TennisBallBackground from '../TennisBallBackground'
import '../tennis-ball-bg.css'

const MOON_PATH = 'M20 14.7A8 8 0 019.3 4 8 8 0 1020 14.7z'
const SUN_PATH  = 'M12 3v2M12 19v2M3 12h2M19 12h2M5.64 5.64l1.42 1.42M16.94 16.94l1.42 1.42M18.36 5.64l-1.42 1.42M6.64 17.36l-1.42 1.42M12 7a5 5 0 100 10 5 5 0 000-10z'

function ThemeIcon({ dark }) {
    return (
        <svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={dark ? SUN_PATH : MOON_PATH} />
        </svg>
    )
}

export default function Register() {
    const { register } = useAuth()
    const navigate = useNavigate()
    const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '' })
    const [error, setError] = useState('')
    const [busy, setBusy] = useState(false)
    const [theme, setTheme] = useState(
        () => localStorage.getItem('serva-theme-v2') || 'light'
    )

    const set = (field) => (e) => setForm({ ...form, [field]: e.target.value })

    function toggleTheme() {
        const next = theme === 'dark' ? 'light' : 'dark'
        setTheme(next)
        document.documentElement.dataset.theme = next
        localStorage.setItem('serva-theme-v2', next)
    }

    async function handleSubmit(e) {
        e.preventDefault()
        setError('')
        setBusy(true)
        try {
            await register({ ...form, phone: form.phone || null })
            navigate('/')
        } catch (err) {
            setError(errorMessage(err))
        } finally {
            setBusy(false)
        }
    }

    return (
        <div className="auth-bg-page tennis-bg-wrap">
            <TennisBallBackground />

            {/* Theme toggle */}
            <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle color theme"
                style={{
                    position: 'fixed',
                    top: 16,
                    right: 16,
                    zIndex: 10,
                    width: 38,
                    height: 38,
                    borderRadius: '50%',
                    border: '1px solid var(--line, #d8dfe9)',
                    background: 'var(--surface, #fff)',
                    color: 'var(--text, #0b0d0c)',
                    display: 'grid',
                    placeItems: 'center',
                    cursor: 'pointer',
                    transition: 'background 0.2s, border-color 0.2s',
                }}
            >
                <ThemeIcon dark={theme === 'dark'} />
            </button>

            <form className="auth" onSubmit={handleSubmit} style={{ width: '100%', maxWidth: 400 }}>
                <img className="auth-logo" src={logo} alt="Serva Racket Club" />
                <h1>Join the <span className="accent">club.</span></h1>
                <p className="muted">Members only. Payment is at the club.</p>
                {error && <div className="error">{error}</div>}
                <input placeholder="Full name" value={form.fullName} required onChange={set('fullName')} />
                <input type="email" placeholder="Email" value={form.email} required onChange={set('email')} />
                <input type="tel" placeholder="Phone (optional)" value={form.phone} onChange={set('phone')} />
                <input type="password" placeholder="Password (8+ characters)" value={form.password}
                       required minLength={8} onChange={set('password')} />
                <button className="primary" disabled={busy}>{busy ? 'Creating…' : 'Sign up'}</button>
                <p className="muted">Already a member? <Link to="/login">Log in</Link></p>
            </form>
        </div>
    )
}