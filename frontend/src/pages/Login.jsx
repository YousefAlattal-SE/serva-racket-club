import { useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { errorMessage } from '../api'
import { useAuth } from '../auth'
import AuthShell from '../site/AuthShell'
import { usePreferences } from '../site/preferences'
import Icon from '../ui/Icon'

const COPY = {
    en: {
        titleStart: 'Welcome',
        titleAccent: 'back.',
        subtitle: 'Log in to book courts and manage your bookings.',
        subtitleBook: 'Log in to finish booking your court. You will land back on the same day and sport.',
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
        subtitle: 'سجّل الدخول لحجز الملاعب وإدارة حجوزاتك.',
        subtitleBook: 'سجّل الدخول لإكمال حجز ملعبك. ستعود إلى اليوم والرياضة نفسها.',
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

// Only same-site paths are followed after login (never //host or full URLs).
function safeReturnPath(value) {
    if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//')) return null
    if (value.startsWith('/login') || value.startsWith('/register')) return null
    return value
}

export default function Login() {
    const { login } = useAuth()
    const navigate = useNavigate()
    const [form, setForm] = useState({ email: '', password: '' })
    const [error, setError] = useState(null)
    const [busy, setBusy] = useState(false)
    const { locale } = usePreferences()
    const location = useLocation()
    const [searchParams] = useSearchParams()
    const from = location.state?.from
    const returnTo = safeReturnPath(from ? `${from.pathname}${from.search || ''}` : searchParams.get('redirect'))
    const goingToBook = returnTo?.startsWith('/book')
    const t = COPY[locale] || COPY.en

    const set = (field) => (e) => setForm((current) => ({ ...current, [field]: e.target.value }))

    async function handleSubmit(e) {
        e.preventDefault()
        setError(null)
        setBusy(true)
        try {
            const signedIn = await login(form.email, form.password)
            navigate(signedIn?.role === 'admin' ? '/admin' : (returnTo || '/'), { replace: Boolean(returnTo) })
        } catch (err) {
            setError(err)
        } finally {
            setBusy(false)
        }
    }

    return (
        <AuthShell>
            <form className="auth-form" onSubmit={handleSubmit} noValidate={false}>
                <div className="auth-form__head">
                    <h1 className="t-h1">{t.titleStart} {t.titleAccent}</h1>
                    <p className="muted">{goingToBook ? t.subtitleBook : t.subtitle}</p>
                </div>
                {error && <p className="notice notice--error" role="alert"><Icon name="alert" /><span>{localizedAuthError(error, locale, t)}</span></p>}
                <div className="auth-form__fields">
                    <div className="field">
                        <label className="field__label" htmlFor="login-email">{t.email}</label>
                        <input id="login-email" className="input" type="email" name="email" autoComplete="username" value={form.email} required onChange={set('email')} dir="ltr" />
                    </div>
                    <div className="field">
                        <label className="field__label" htmlFor="login-password">{t.password}</label>
                        <input id="login-password" className="input" type="password" name="password" autoComplete="current-password" value={form.password} required onChange={set('password')} dir="ltr" />
                    </div>
                </div>
                <button className="btn btn--primary btn--lg btn--block" type="submit" disabled={busy}>{busy ? <><span className="btn__spinner" aria-hidden="true" />{t.busy}</> : t.submit}</button>
                <p className="auth-form__switch">{t.newHere} <Link className="link" to="/register" state={from ? { from } : undefined}>{t.register}</Link></p>
            </form>
        </AuthShell>
    )
}
