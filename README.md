# Crowd Management System

Responsive single-page dashboard for monitoring live occupancy, footfall, dwell time, demographics and entry/exit records across sites.

**Live demo:** https://kloudspot-crowd-management-nu.vercel.app

## Stack

React 19, TypeScript, Vite, React Router, Recharts, Socket.IO client, plain CSS.

## Run locally

Requires Node 22+.

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # unit tests for date, time and formatting logic
npm run build    # type-check and production build
```

The API base URL defaults to the staging server. Override it with `VITE_API_URL` (see `.env.example`). Sign in with the staging test account supplied with the assignment.

## Features

- Login with password visibility toggle, inline errors and protected routes
- Live occupancy, footfall and average dwell time, each compared with the previous day
- Occupancy and male/female time-series charts, plus a gender split donut
- Paginated entry/exit records with dwell time
- Real-time alerts drawer and live occupancy over Socket.IO
- Site selector, date picker, responsive layout

## Project structure

```
src/
  api/          typed REST client and response types
  context/      auth, selected site/date, live socket data
  components/   layout, charts, cards, alerts drawer
  pages/        Login, Overview, Entries
  utils/        timezone and formatting helpers, data-loading hook, tests
```

## Implementation notes

- **Timezones:** "Today" and all displayed times follow the selected site's timezone, not the browser's.
- **Fair comparison:** today's metrics are compared with the same elapsed time yesterday.
- **Real time:** live occupancy and alerts come from the `live_occupancy` and `alert` socket events. Footfall, dwell time and chart history refresh over REST once a minute, skipping a cycle while a request is still pending.
- **Slow responses:** the last result for each view is cached for the session and shown while it reloads.
- **Stable pagination:** the entries table is a snapshot, so new arrivals do not shift rows between pages. Use Refresh to update it.
- **Session:** the JWT is kept in `sessionStorage` and is never logged. An expired or rejected token (`401`, or the API's `403 Invalid or expired token`) signs the user out.
- **Performance:** dashboard pages are code-split so the login screen loads without the chart library.

## Deployment

Static build output is in `dist/`. SPA rewrites are included for Vercel (`vercel.json`) and Netlify (`public/_redirects`).
