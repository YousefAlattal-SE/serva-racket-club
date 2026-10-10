# SERVA Frontend

React + Vite frontend for the SERVA Racket Club website and booking system.

## Stack

- React 19
- Vite
- Tailwind CSS 4 via `@tailwindcss/vite`
- Framer Motion
- React Router
- Axios
- date-fns

## Commands

```bash
npm install
npm run dev
npm run build
npm run lint
```

## Main routes

`/` — public SERVA premium homepage.

`/book` — authenticated court availability and booking flow.

`/bookings` — authenticated member booking history.

`/login` and `/register` — existing member authentication pages.

## Content config

Edit `src/content.js` to change brand copy, EN/AR content, opening hours, contact information, pricing, membership tiers, FAQs, testimonials and gallery assets.
