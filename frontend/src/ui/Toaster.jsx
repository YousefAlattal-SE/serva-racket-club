import { Toaster as SonnerToaster } from 'sonner'
import { usePreferences } from '../site/preferences'
import './toaster.css'

/*
  One toast region for the app (booking confirmed, sent, could not reach the club).
  Follows the visitor's scheme and reading direction; colours come from tokens via toaster.css.
*/
export default function Toaster() {
  const { theme, isArabic } = usePreferences()
  return (
    <SonnerToaster
      theme={theme}
      dir={isArabic ? 'rtl' : 'ltr'}
      position={isArabic ? 'bottom-left' : 'bottom-right'}
      mobileOffset={{ bottom: 88 }}
      closeButton
      toastOptions={{ className: 'toast', duration: 5000 }}
    />
  )
}
