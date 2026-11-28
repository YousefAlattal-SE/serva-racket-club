import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { errorMessage } from '../api'
import { useAuth } from '../auth'
import logo from '../assets/serva-logo.jpg'
import TennisBallBackground from '../TennisBallBackground'
import '../tennis-ball-bg.css'

const COPY = {
    en: {
        titleStart: 'Welcome',
        titleAccent: 'back.',
        subtitle: 'Log in to manage your bookings.',
        email: 'Email',
        password: 'Password',
        submit: 'Log in',
        busy: 'Logging in…',
        newHere: 'New here?',
        register: 'Create an account',
        language: 'العربية',
        theme: 'Toggle color theme',
        loginError: 'Unable to log in. Check your email and password, then try again.',
        emailError: 'Please enter a valid email address.',
        requiredError: 'Please complete all required fields.',
        networkError: 'Could not reach the server. Check your connection and try again.',
    },
    ar: {
        titleStart: 'أهلًا',
        titleAccent: 'بعودتك.',
        subtitle: 'سجّل الدخول لإدارة حجوزاتك.',
        email: 'البريد الإلكتروني',
        password: 'كلمة المرور',
        submit: 'تسجيل الدخول',
        busy: 'جارٍ تسجيل الدخول…',
        newHere: 'جديد هنا؟',
        register: 'أنشئ حسابًا',
        language: 'English',
        theme: 'تبديل المظهر',
        loginError: 'تعذّر تسجيل الدخول. تحقّق من البريد الإلكتروني وكلمة المرور ثم حاول مجددًا.',
        emailError: 'يرجى إدخال بريد إلكتروني صحيح.',
        requiredError: 'يرجى تعبئة جميع الحقول المطلوبة.',
        networkError: 'تعذّر الاتصال بالخادم. تحقّق من اتصالك وحاول مجددًا.',
    },
}

const AR_FIELD_NAMES = {
    email: 'البريد الإلكتروني',
    password: 'كلمة المرور',
    fullName: 'الاسم الكامل',
    phone: 'رقم الهاتف',
}

function localizeValidationMessage(message, locale) {
    if (locale !== 'ar') return message
    const text = String(message || '').toLowerCase()
    if (/well-formed email|valid email/.test(text)) return 'يرجى إدخال بريد إلكتروني صحيح.'
    if (/must not be blank|must not be empty/.test(text)) return 'هذا الحقل مطلوب.'
    if (/must be 8 to 72 characters|size must be between 8 and 72/.test(text)) return 'يجب أن تتراوح كلمة المرور بين 8 و72 حرفًا.'
    if (/size must be between 0 and 255|size must be between 0 and 20/.test(text)) return 'تجاوز النص الحد المسموح به من الأحرف.'
    return 'يرجى التحقق من البيانات المدخلة.'
}

function localizedAuthError(err, locale, copy) {
    const data = err?.response?.data
    if (locale === 'ar' && data?.fields && typeof data.fields === 'object') {
        return Object.entries(data.fields)
            .map(([field, message]) => `${AR_FIELD_NAMES[field] || field}: ${localizeValidationMessage(message, locale)}`)
            .join('، ')
    }

    const message = typeof err === 'string' ? err : (data?.error || errorMessage(err) || '')
    if (locale !== 'ar') return message || copy.loginError
    if (/invalid email or password|bad credentials/i.test(message)) return copy.loginError
    if (/could not reach the server|network error|failed to fetch|network request failed/i.test(message)) return copy.networkError
    if (/validation failed/i.test(message)) return copy.requiredError
    if (/email already registered/i.test(message)) return 'هذا البريد الإلكتروني مسجّل بالفعل.'
    if (/email/i.test(message) && /well-formed|valid/i.test(message)) return copy.emailError
    if (/must not be blank|must not be empty/i.test(message)) return copy.requiredError
    return copy.loginError
}

/* Tiny sun/moon icon for the theme toggle */
const MOON_PATH = 'M20 14.7A8 8 0 019.3 4 8 8 0 1020 14.7z'
const SUN_PATH = 'M12 3v2M12 19v2M3 12h2M19 12h2M5.64 5.64l1.42 1.42M16.94 16.94l1.42 1.42M18.36 5.64l-1.42 1.42M6.64 17.36l-1.42-1.42M12 7a5 5 0 100 10 5 5 0 000-10z'

function ThemeIcon({ dark }) {
    return (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={dark ? SUN_PATH : MOON_PATH} />
        </svg>
    )
}

export default function Login() {
    const { login } = useAuth()
    const navigate = useNavigate()
    const [form, setForm] = useState({ email: '', password: '' })
    const [error, setError] = useState(null)
    const [busy, setBusy] = useState(false)
    const [locale, setLocale] = useState(() => localStorage.getItem('serva-locale') === 'ar' ? 'ar' : 'en')
    const [theme, setTheme] = useState(() => localStorage.getItem('serva-theme-v2') || 'light')
    const ar = locale === 'ar'
    const t = COPY[locale] || COPY.en

    useEffect(() => {
        document.documentElement.dataset.theme = theme
        document.documentElement.lang = locale
        document.documentElement.dir = ar ? 'rtl' : 'ltr'
        localStorage.setItem('serva-theme-v2', theme)
        localStorage.setItem('serva-locale', locale)
    }, [theme, locale, ar])

    const set = (field) => (e) => setForm((current) => ({ ...current, [field]: e.target.value }))

    function toggleTheme() {
        setTheme((current) => current === 'dark' ? 'light' : 'dark')
    }

    function toggleLocale() {
        const next = ar ? 'en' : 'ar'
        setLocale(next)
        localStorage.setItem('serva-locale', next)
        document.documentElement.lang = next
        document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr'
        window.dispatchEvent(new Event('serva-locale-change'))
    }

    async function handleSubmit(e) {
        e.preventDefault()
        setError(null)
        setBusy(true)
        try {
            const signedIn = await login(form.email, form.password)
            navigate(signedIn?.role === 'admin' ? '/admin' : '/')
        } catch (err) {
            setError(err)
        } finally {
            setBusy(false)
        }
    }

    return (
        <div className={`auth-bg-page tennis-bg-wrap${ar ? ' auth-bg-page--rtl' : ''}`} dir={ar ? 'rtl' : 'ltr'}>
            <TennisBallBackground />

            <div className="auth-page-controls" dir="ltr">
                <button type="button" className="auth-control auth-language-toggle" onClick={toggleLocale} aria-label={ar ? 'Switch to English' : 'التبديل إلى العربية'}>
                    {t.language}
                </button>
                <button type="button" className="auth-control auth-theme-toggle" onClick={toggleTheme} aria-label={t.theme}>
                    <ThemeIcon dark={theme === 'dark'} />
                </button>
            </div>

            <form className="auth auth-form" onSubmit={handleSubmit}>
                <img className="auth-logo" src={logo} alt="Serva Racket Club" />
                <h1>{t.titleStart} <span className="accent">{t.titleAccent}</span></h1>
                <p className="muted">{t.subtitle}</p>
                {error && <div className="error" role="alert" aria-live="polite">{localizedAuthError(error, locale, t)}</div>}
                <input type="email" name="email" autoComplete="username" aria-label={t.email} placeholder={t.email} value={form.email} required onChange={set('email')} dir="ltr" />
                <input type="password" name="password" autoComplete="current-password" aria-label={t.password} placeholder={t.password} value={form.password} required onChange={set('password')} dir="ltr" />
                <button className="primary" type="submit" disabled={busy}>{busy ? t.busy : t.submit}</button>
                <p className="muted auth-switch-prompt">{t.newHere} <Link to="/register">{t.register}</Link></p>
            </form>
        </div>
    )
}
