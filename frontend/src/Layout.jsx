import { Outlet } from 'react-router-dom'
import { SiteFooter, SiteHeader } from './site/SiteChrome'

/*
  Shell for the member screens (book, my bookings, matches). Same header and footer as the
  public site, so moving from browsing to booking never feels like changing websites.
*/
export default function Layout() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="page app-main">
        <Outlet />
      </main>
      <SiteFooter cta={false} />
    </>
  )
}
