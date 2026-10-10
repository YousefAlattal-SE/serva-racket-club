# SERVA Racket Club — Booking System

SERVA is a premium racket-sports club website and booking system for Amman, Jordan.

## Frontend

The frontend now has two layers:

- A public, single-page SERVA marketing homepage at `/`.
- The existing authenticated booking experience at `/book` plus `/bookings`.

### Homepage features

- SERVA blue-and-white visual system with coordinated light and dark themes.
- Responsive sticky glass navbar and mobile drawer.
- EN / AR language toggle with RTL layout switching.
- Dark / light theme toggle.
- Live Amman opening-status badge using `Asia/Amman` timezone logic.
- Hero parallax image, dual CTAs and quick-booking bar.
- Animated statistics, court cards, pricing switcher, membership tiers and bento feature grid.
- Gallery lightbox, rotating testimonials, events/community section and FAQ accordion.
- Location/contact area with Google Maps directions link, WhatsApp action and contact form placeholder.
- Floating mobile Book Now CTA after scrolling.
- SEO title, description, Open Graph metadata and favicon.
- Framer Motion animations throughout the marketing page.

## Editable content

All homepage copy, pricing, opening hours, contact details, membership tiers, FAQ content and image URLs are centralized in:

`frontend/src/content.js`

This is the main file to edit before launch.

## Booking connection

All marketing CTAs route to `/book`. The current `/book` page is the existing authenticated availability/booking flow, copied from the previous homepage implementation so the backend booking system remains intact.

The homepage quick-booking bar passes `sport`, `date` and `time` as query parameters. The booking page reads `sport` and `date` from the URL.

## Install and run

From `frontend/`:

```bash
npm install
npm run dev
```

The project uses Tailwind CSS v4 through the official Vite plugin and Framer Motion for React animations.

## Notes

The homepage uses external Unsplash image URLs as easily swappable placeholders. Replace the URLs in `frontend/src/content.js` (and the hero image in `frontend/src/landing.css`) with final SERVA photography before launch.

The contact form and map are intentionally frontend placeholders until the production backend endpoints / map embed are connected.


## Admin dashboard

The admin dashboard is part of the existing React + Spring Boot application. It reuses the existing PostgreSQL tables and JWT authentication; it does not require a second backend or database.

### Admin pages

- `/admin/login` — dedicated administrator sign-in
- `/admin` — operational summary, bookings today, upcoming bookings, customer count, court availability and recorded revenue
- `/admin/bookings` — search bookings, update status and record / undo front-desk payments
- `/admin/courts` — turn a court's availability on or off
- `/admin/pricing` — update peak and off-peak hourly rates
- `/admin/customers` — customer list and booking activity

The `/api/admin/**` backend routes are protected with `ROLE_ADMIN` in Spring Security. Public site pricing reads from `GET /api/pricing`; only admin users can change the database rates. The booking calculator already reads the same `pricing` table, so future booking quotes use the saved rates. The homepage and public pricing/courts pages load those rates from the backend, with config defaults used only if the API is unavailable.

### Set up your first administrator

1. Start PostgreSQL and the Spring Boot backend as you normally do.
2. Register a normal account on the website using the email you want for the administrator. Public registration intentionally creates `member` accounts, not admins.
3. In your existing `serva` PostgreSQL database, promote only your own account. Replace the example email with your actual account email:

   ```sql
   UPDATE users
   SET role = 'admin'
   WHERE email = lower('admin@example.com');
   ```

4. Log out and log in again at `/admin/login`. Signing in again is important because the role is also placed in the JWT token.
5. Open `/admin`. If you already had a member token, sign out before trying the admin login.

Do not add a public admin registration endpoint or share the admin credentials. Keep your database password and `JWT_SECRET` private; use a unique `JWT_SECRET` environment variable before deploying outside local development.

### Run locally

Terminal 1 (backend), from `backend/`:

```powershell
.\gradlew.bat bootRun
```

Terminal 2 (frontend), from `frontend/`:

```powershell
npm install
npm run dev
```

The frontend Vite proxy forwards `/api` requests to `http://localhost:8080`.
