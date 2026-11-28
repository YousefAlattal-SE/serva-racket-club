import { SERVA_CONTENT as C } from '../content'

/* Shared outbound links and the site navigation. */
export const MAP_URL = 'https://www.google.com/maps/search/?api=1&query=SERVA+Racket+Club+Othman+Naseef+Street+Dahyet+Al-Nakheel+Amman+Jordan'
export const PHONE_HREF = 'tel:+962799086077'
export const WHATSAPP_HREF = `https://wa.me/962${C.contact.whatsapp.slice(1)}`

export const SITE_NAV = [
  { to: '/courts', en: 'Courts', ar: 'الملاعب' },
  { to: '/pricing', en: 'Pricing', ar: 'الأسعار' },
  { to: '/matchmaking', en: 'Matches', ar: 'المباريات' },
  { to: '/membership', en: 'Membership', ar: 'العضوية' },
  { to: '/contact', en: 'Visit', ar: 'الزيارة' },
]

