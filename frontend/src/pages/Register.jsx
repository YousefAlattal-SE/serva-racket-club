import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { errorMessage } from '../api'
import { useAuth } from '../auth'
import AuthShell from '../site/AuthShell'
import { usePreferences } from '../site/preferences'
import Icon from '../ui/Icon'

const COPY = {
    en: {
        titleStart: 'Create your',
        titleAccent: 'account.',
        subtitle: 'A free account to book courts and join matches. You pay at the club.',
        fullName: 'Full name',
        email: 'Email',
        phone: 'Phone (optional)',
        password: 'Password (8+ characters)',
        submit: 'Sign up',
        busy: 'Creating…',
        alreadyMember: 'Already have an account?',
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
        titleStart: 'أنشئ',
        titleAccent: 'حسابك.',
        subtitle: 'حساب مجاني لحجز الملاعب والانضمام إلى المباريات. الدفع في النادي.',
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


export default function Register() {
    const { register } = useAuth()
    const navigate = useNavigate()
    const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '' })
    const [error, setError] = useState(null)
    const [busy, setBusy] = useState(false)
    const { locale } = usePreferences()
    const location = useLocation()
    const from = location.state?.from
    const returnTo = from?.pathname?.startsWith('/') && !from.pathname.startsWith('//') ? `${from.pathname}${from.search || ''}` : null
    const t = COPY[locale] || COPY.en

    const set = (field) => (e) => setForm((current) => ({ ...current, [field]: e.target.value }))

    async function handleSubmit(e) {
        e.preventDefault()
        setError(null)
        setBusy(true)
        try {
            await register({ ...form, phone: form.phone || null })
            navigate(returnTo || '/', { replace: Boolean(returnTo) })
        } catch (err) {
            setError(err)
        } finally {
            setBusy(false)
        }
    }

    return (
        <AuthShell>
            <form className="auth-form" onSubmit={handleSubmit}>
                <div className="auth-form__head">
                    <h1 className="t-h1">{t.titleStart} {t.titleAccent}</h1>
                    <p className="muted">{t.subtitle}</p>
                </div>
                {error && <p className="notice notice--error" role="alert"><Icon name="alert" /><span>{localizedAuthError(error, locale, t)}</span></p>}
                <div className="auth-form__fields">
                    <div className="field">
                        <label className="field__label" htmlFor="reg-name">{t.fullName}</label>
                        <input id="reg-name" className="input" type="text" name="fullName" autoComplete="name" value={form.fullName} required maxLength={255} onChange={set('fullName')} />
                    </div>
                    <div className="field">
                        <label className="field__label" htmlFor="reg-email">{t.email}</label>
                        <input id="reg-email" className="input" type="email" name="email" autoComplete="email" value={form.email} required onChange={set('email')} dir="ltr" />
                    </div>
                    <div className="field">
                        <label className="field__label" htmlFor="reg-phone">{t.phone}</label>
                        <input id="reg-phone" className="input" type="tel" name="phone" autoComplete="tel" value={form.phone} maxLength={20} onChange={set('phone')} dir="ltr" />
                    </div>
                    <div className="field">
                        <label className="field__label" htmlFor="reg-password">{t.password}</label>
                        <input id="reg-password" className="input" type="password" name="password" autoComplete="new-password" value={form.password} required minLength={8} maxLength={72} onChange={set('password')} dir="ltr" />
                    </div>
                </div>
                <button className="btn btn--primary btn--lg btn--block" type="submit" disabled={busy}>{busy ? <><span className="btn__spinner" aria-hidden="true" />{t.busy}</> : t.submit}</button>
                <p className="auth-form__switch">{t.alreadyMember} <Link className="link" to="/login" state={from ? { from } : undefined}>{t.login}</Link></p>
            </form>
        </AuthShell>
    )
}
