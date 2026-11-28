import { useSyncExternalStore } from 'react'

/*
  Language and colour-scheme preference, shared by every screen. Same storage keys as before
  ('serva-locale', 'serva-theme-v2'), so returning visitors keep their choice. Night is the
  default scheme for new visitors. UI state only: no data, auth or routing lives here.
*/

const LOCALE_KEY = 'serva-locale'
const THEME_KEY = 'serva-theme-v2'

function read(key, fallback, allowed) {
  try {
    const value = localStorage.getItem(key)
    return allowed.includes(value) ? value : fallback
  } catch {
    return fallback
  }
}

let state = {
  locale: read(LOCALE_KEY, 'en', ['en', 'ar']),
  theme: read(THEME_KEY, 'dark', ['dark', 'light']),
}
const listeners = new Set()

function apply() {
  const root = document.documentElement
  root.dataset.theme = state.theme
  root.lang = state.locale
  root.dir = state.locale === 'ar' ? 'rtl' : 'ltr'
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.content = state.theme === 'dark' ? '#070f1b' : '#f6f4ef'
}

function set(patch) {
  state = { ...state, ...patch }
  try {
    localStorage.setItem(LOCALE_KEY, state.locale)
    localStorage.setItem(THEME_KEY, state.theme)
  } catch { /* private mode: keep the in-memory choice */ }
  apply()
  window.dispatchEvent(new Event('serva-locale-change'))
  listeners.forEach((listener) => listener())
}

if (typeof document !== 'undefined') apply()

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const getSnapshot = () => state

export function usePreferences() {
  const prefs = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  return {
    locale: prefs.locale,
    theme: prefs.theme,
    isArabic: prefs.locale === 'ar',
    setLocale: (locale) => set({ locale }),
    toggleLocale: () => set({ locale: prefs.locale === 'ar' ? 'en' : 'ar' }),
    toggleTheme: () => set({ theme: prefs.theme === 'dark' ? 'light' : 'dark' }),
  }
}

/* Pick the string for the current language from an { en, ar } pair (or return plain values). */
export const pick = (locale, value) => (value && typeof value === 'object' && 'en' in value ? (value[locale] ?? value.en) : value)
