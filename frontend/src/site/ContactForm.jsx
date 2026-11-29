import { useState } from 'react'
import { toast } from 'sonner'
import api from '../api'
import { pick, usePreferences } from './preferences'
import Icon from '../ui/Icon'

/*
  "Send the team a note". Same submission as before: POST /contact-messages with
  { name, phone, sport, preferredTime, message }; success is confirmed with a toast,
  failure keeps the visitor's text and shows the server's reason inline.
*/
const SPORTS = [
  { value: 'padel', en: 'Padel', ar: 'بادل' },
  { value: 'tennis', en: 'Tennis', ar: 'تنس' },
  { value: 'pickleball', en: 'Pickleball', ar: 'بيكلبول' },
]

const T = {
  title: { en: 'Send the team a note', ar: 'أرسل رسالة إلى الفريق' },
  name: { en: 'Name', ar: 'الاسم' },
  phone: { en: 'Phone', ar: 'رقم الهاتف' },
  sport: { en: 'Sport', ar: 'الرياضة' },
  preferred: { en: 'Preferred day and time', ar: 'اليوم والوقت المفضلان' },
  preferredHint: { en: 'Optional, for example “Thursdays after 8 PM”.', ar: 'اختياري، مثل «أيام الخميس بعد 8 مساءً».' },
  message: { en: 'Message', ar: 'الرسالة' },
  send: { en: 'Send message', ar: 'أرسل الرسالة' },
  sending: { en: 'Sending…', ar: 'جارٍ الإرسال…' },
  sent: { en: 'Message sent', ar: 'تم إرسال الرسالة' },
  sentBody: { en: 'The SERVA team usually replies within a few hours.', ar: 'يرد فريق سيرفا عادةً خلال بضع ساعات.' },
  sendFail: { en: 'We could not send your message. Please try again.', ar: 'تعذر إرسال الرسالة. يرجى المحاولة مرة أخرى.' },
}

export default function ContactForm({ idPrefix = 'c' }) {
  const { locale } = usePreferences()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const t = (key) => pick(locale, T[key])
  const id = (name) => `${idPrefix}-${name}`

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    const form = e.currentTarget
    const fields = new FormData(form)
    const payload = {
      name: String(fields.get('name') || '').trim(),
      phone: String(fields.get('phone') || '').trim(),
      sport: String(fields.get('sport') || 'padel').trim().toLowerCase(),
      preferredTime: String(fields.get('preferredTime') || '').trim(),
      message: String(fields.get('message') || '').trim(),
    }
    try {
      await api.post('/contact-messages', payload)
      form.reset()
      toast.success(t('sent'), { description: t('sentBody') })
    } catch (err) {
      const data = err.response?.data
      setError(data?.detail || data?.message || data?.error || t('sendFail'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="contact" onSubmit={handleSubmit} aria-labelledby={id('title')}>
      <h3 id={id('title')} className="t-h3">{t('title')}</h3>
      <div className="contact__grid">
        <div className="field contact__full"><label className="field__label" htmlFor={id('name')}>{t('name')}</label><input id={id('name')} className="input" name="name" required minLength="2" maxLength="120" autoComplete="name" /></div>
        <div className="field"><label className="field__label" htmlFor={id('phone')}>{t('phone')}</label><input id={id('phone')} className="input" name="phone" required type="tel" maxLength="40" autoComplete="tel" dir="ltr" /></div>
        <div className="field"><label className="field__label" htmlFor={id('sport')}>{t('sport')}</label><select id={id('sport')} className="select" name="sport" defaultValue="padel">{SPORTS.map((s) => <option key={s.value} value={s.value}>{pick(locale, s)}</option>)}</select></div>
        <div className="field contact__full"><label className="field__label" htmlFor={id('time')}>{t('preferred')}</label><input id={id('time')} className="input" name="preferredTime" maxLength="120" aria-describedby={id('time-hint')} /><span id={id('time-hint')} className="field__hint">{t('preferredHint')}</span></div>
        <div className="field contact__full"><label className="field__label" htmlFor={id('msg')}>{t('message')}</label><textarea id={id('msg')} className="textarea" name="message" required minLength="5" maxLength="3000" rows="4" /></div>
      </div>
      {error && <p className="notice notice--error" role="alert"><Icon name="alert" /><span>{error}</span></p>}
      <div><button className="btn btn--primary" type="submit" disabled={submitting}>{submitting ? <><span className="btn__spinner" aria-hidden="true" />{t('sending')}</> : t('send')}</button></div>
    </form>
  )
}
