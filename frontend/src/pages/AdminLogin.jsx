import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { errorMessage } from '../api'
import { useAuth } from '../auth'
import servaLogo from '../assets/serva-logo-mark.png'
import '../admin/admin.css'

const COPY = {
  en: { label: 'SECURE ADMIN AREA', title: 'Your club.\nUnder control.', subtitle: 'Sign in to manage bookings, courts, pricing and members.', eyebrow: 'ADMINISTRATOR SIGN IN', email: 'Email address', password: 'Password', button: 'Sign in to admin', busy: 'Signing in…', help: 'Use an account that has been assigned the admin role.', home: 'Back to website', denied: 'This account does not have administrator access.', failed: 'Could not sign in. Check your credentials and try again.', english: 'العربية' },
  ar: { label: 'منطقة الإدارة الآمنة', title: 'ناديك.\nتحت سيطرتك.', subtitle: 'سجّل الدخول لإدارة الحجوزات والملاعب والأسعار والأعضاء.', eyebrow: 'دخول المسؤول', email: 'البريد الإلكتروني', password: 'كلمة المرور', button: 'الدخول إلى لوحة الإدارة', busy: 'جارٍ تسجيل الدخول…', help: 'استخدم حسابًا تم تعيين صلاحية المسؤول له.', home: 'العودة إلى الموقع', denied: 'هذا الحساب لا يملك صلاحيات الإدارة.', failed: 'تعذر تسجيل الدخول. تحقق من بياناتك وحاول مجددًا.', english: 'English' },
}

function Icon({ name }) {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{name === 'arrow' ? <><path d="M19 12H5M11 18l-6-6 6-6" /></> : <><circle cx="12" cy="12" r="9" /><path d="M12 8v4l3 2" /></>}</svg>
}

export default function AdminLogin() {
  const { login, user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const [locale, setLocale] = useState(() => localStorage.getItem('serva-locale') || 'en')
  const [theme, setTheme] = useState(() => localStorage.getItem('serva-theme-v2') || 'light')
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState(params.get('unauthorized') ? (locale === 'ar' ? COPY.ar.denied : COPY.en.denied) : '')
  const [busy, setBusy] = useState(false)
  const ar = locale === 'ar'
  const t = COPY[locale] || COPY.en

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.lang = locale
    document.documentElement.dir = ar ? 'rtl' : 'ltr'
    localStorage.setItem('serva-theme-v2', theme)
    localStorage.setItem('serva-locale', locale)
  }, [theme, locale, ar])

  useEffect(() => {
    if (user?.role === 'admin') navigate('/admin', { replace: true })
  }, [user, navigate])

  if (user?.role === 'admin') return <Navigate to="/admin" replace />

  async function submit(event) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      const signedIn = await login(form.email, form.password)
      if (String(signedIn?.role).toLowerCase() !== 'admin') {
        logout()
        setError(t.denied)
        return
      }
      const requested = location.state?.from?.pathname
      navigate(requested?.startsWith('/admin') && requested !== '/admin/login' ? requested : '/admin', { replace: true })
    } catch (err) {
      setError(errorMessage(err) || t.failed)
    } finally {
      setBusy(false)
    }
  }

  return <div className="admin-login-page">
    <section className="admin-login-hero">
      <Link to="/" className="admin-login-brand"><img src={servaLogo} alt="" /><span><strong>SERVA</strong><small>RACKET CLUB</small></span></Link>
      <div className="admin-login-hero-copy"><span>{t.label}</span><h1>{t.title.split('\n').map((line, i) => <span key={line}>{i > 0 && <br />}{line}</span>)}</h1><p>{t.subtitle}</p></div>
      <div className="admin-login-hero-foot">AMMAN, JORDAN · OPEN DAILY 8 AM – 2 AM</div>
    </section>
    <section className="admin-login-form-wrap">
      <div className="admin-login-card">
        <div className="admin-login-top"><span className="admin-sport-icon">S</span><div className="admin-login-controls"><button type="button" onClick={() => setLocale(ar ? 'en' : 'ar')}>{t.english}</button><button type="button" aria-label="Toggle theme" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}><span aria-hidden="true">{theme === 'dark' ? '☼' : '◐'}</span></button></div></div>
        <div className="admin-eyebrow">{t.eyebrow}</div><h2>{ar ? 'أهلًا بعودتك.' : 'Welcome back.'}</h2><p>{t.help}</p>
        {error && <div className="admin-login-error" role="alert">{error}</div>}
        <form onSubmit={submit}>
          <label>{t.email}<input type="email" autoComplete="username" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} required /></label>
          <label>{t.password}<input type="password" autoComplete="current-password" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} required /></label>
          <button className="admin-button primary" type="submit" disabled={busy}>{busy ? t.busy : t.button}<Icon name="arrow" /></button>
        </form>
        <Link className="admin-login-home" to="/"><Icon name="arrow" />{t.home}</Link>
      </div>
    </section>
  </div>
}
