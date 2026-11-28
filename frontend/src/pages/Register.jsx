import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { errorMessage } from '../api'
import { useAuth } from '../auth'
import logo from '../assets/serva-logo.jpg'
import TennisBallBackground from '../TennisBallBackground'
import '../tennis-ball-bg.css'

const COPY = {
    en: {
        titleStart: 'Join the',
        titleAccent: 'club.',
        subtitle: 'Members only. Payment is at the club.',
        fullName: 'Full name',
        email: 'Email',
        phone: 'Phone (optional)',
        password: 'Password (8+ characters)',
        submit: 'Sign up',
        busy: 'Creating…',
        alreadyMember: 'Already a member?',
        login: 'Log in',
        language: 'العربية',
        theme: 'Toggle color theme',
        registerError: 'Unable to create your account. Check your details and try again.',
        emailError: 'Please enter a valid email address.',
        requiredError: 'Please complete all required fields.',
        networkError: 'Could not reach the server. Check your connection and try again.',
        duplicateEmail: 'This email address is already registered.',
    },
    ar: {
        titleStart: 'انضم إلى',
        titleAccent: 'النادي.',
        subtitle: 'للأعضاء فقط. يتم الدفع داخل النادي.',
        fullName: 'الاسم الكامل',
        email: 'البريد الإلكتروني',
        phone: 'رقم الهاتف (اختياري)',
        password: 'كلمة المرور (8 أحرف أو أكثر)',
        submit: 'إنشاء حساب',
        busy: 'جارٍ إنشاء الحساب…',
        alreadyMember: 'لديك حساب بالفعل؟',
        login: 'تسجيل الدخول',
        language: 'English',
        theme: 'تبديل المظهر',
        registerError: 'تعذّر إنشاء الحساب. تحقّق من البيانات وحاول مجددًا.',
        emailError: 'يرجى إدخال بريد إلكتروني صحيح.',
        requiredError: 'يرجى تعبئة جميع الحقول المطلوبة.',
        networkError: 'تعذّر الاتصال بالخادم. تحقّق من اتصالك وحاول مجددًا.',
        duplicateEmail: 'هذا البريد الإلكتروني مسجّل بالفعل.',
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
    if (locale !== 'ar') return message || copy.registerError
    if (/email already registered/i.test(message)) return copy.duplicateEmail
    if (/could not reach the server|network error|failed to fetch|network request failed/i.test(message)) return copy.networkError
    if (/validation failed/i.test(message)) return copy.requiredError
    if (/email/i.test(message) && /well-formed|valid/i.test(message)) return copy.emailError
    if (/must not be blank|must not be empty/i.test(message)) return copy.requiredError
    return copy.registerError
}

const MOON_PATH = 'M20 14.7A8 8 0 019.3 4 8 8 0 1020 14.7z'
const SUN_PATH = 'M12 3v2M12 19v2M3 12h2M19 12h2M5.64 5.64l1.42 1.42M16.94 16.94l1.42 1.42M18.36 5.64l-1.42 1.42M6.64 17.36l-1.42-1.42M12 7a5 5 0 100 10 5 5 0 000-10z'

function ThemeIcon({ dark }) {
    return (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={dark ? SUN_PATH : MOON_PATH} />
        </svg>
    )
}

export default function Register() {
    const { register } = useAuth()
    const navigate = useNavigate()
    const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '' })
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
            await register({ ...form, phone: form.phone || null })
            navigate('/')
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

            <form className="auth auth-form auth-form--register" onSubmit={handleSubmit}>
                <img className="auth-logo" src={logo} alt="Serva Racket Club" />
                <h1>{t.titleStart} <span className="accent">{t.titleAccent}</span></h1>
                <p className="muted">{t.subtitle}</p>
                {error && <div className="error" role="alert" aria-live="polite">{localizedAuthError(error, locale, t)}</div>}
                <input type="text" name="fullName" autoComplete="name" aria-label={t.fullName} placeholder={t.fullName} value={form.fullName} required maxLength={255} onChange={set('fullName')} />
                <input type="email" name="email" autoComplete="email" aria-label={t.email} placeholder={t.email} value={form.email} required onChange={set('email')} dir="ltr" />
                <input type="tel" name="phone" autoComplete="tel" aria-label={t.phone} placeholder={t.phone} value={form.phone} maxLength={20} onChange={set('phone')} dir="ltr" />
                <input type="password" name="password" autoComplete="new-password" aria-label={t.password} placeholder={t.password} value={form.password} required minLength={8} maxLength={72} onChange={set('password')} dir="ltr" />
                <button className="primary" type="submit" disabled={busy}>{busy ? t.busy : t.submit}</button>
                <p className="muted auth-switch-prompt">{t.alreadyMember} <Link to="/login">{t.login}</Link></p>
            </form>
        </div>
    )
}
