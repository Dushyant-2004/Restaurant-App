# Ember & Saffron

A modern Indian restaurant website built with Next.js 16, React 19, TypeScript, and Tailwind CSS v4. It includes menu browsing, reservations, customer authentication, Razorpay checkout, contact forms, and protected admin reservation management.

## Stack

- **Frontend:** Next.js (App Router), React 19, TypeScript, Tailwind CSS v4
- **Backend:** Next.js API routes, validated with Zod
- **Database:** MongoDB, accessed through the official `mongodb` driver
- **Fonts:** Fraunces (display) + Inter (body), bundled via `@fontsource` (no external font requests)
- **Authentication:** NextAuth with Google OAuth
- **Payments:** Razorpay test/live checkout with server-side order verification

## Getting started

```bash
npm install
npm run dev
```

Visit http://localhost:3000. The MongoDB database is seeded with the menu automatically when the `menuItems` collection is empty.

## Environment variables

Create `.env.local` in the project root. Configure the values required for the features you use:

```env
AUTH_SECRET=your-random-secret
AUTH_GOOGLE_ID=your-google-client-id
AUTH_GOOGLE_SECRET=your-google-client-secret
NEXT_PUBLIC_RAZORPAY_KEY_ID=your-razorpay-key-id
RAZORPAY_KEY_ID=your-razorpay-key-id
RAZORPAY_KEY_SECRET=your-razorpay-key-secret
EMAILJS_SERVICE_ID=your-emailjs-service-id
EMAILJS_CONTACT_TEMPLATE_ID=your-emailjs-template-id
EMAILJS_PUBLIC_KEY=your-emailjs-public-key
MONGODB_URI=your-mongodb-connection-string
MONGODB_DB=restaurant
```

Never commit real credentials to the repository. Add the MongoDB variables to the deployment environment as well as local `.env.local`.

## Why a JSON file instead of SQLite/Postgres?

Native SQLite drivers (like `better-sqlite3`) ship a C++ addon that has to
be compiled for your exact OS/CPU/Node version. On Windows that means
installing the full Visual Studio "Desktop development with C++" workload
just to run `npm install` — a multi-gigabyte download most people don't
want for a restaurant site. A flat JSON file has **zero native
dependencies**, so install never fails on any platform.

This is fine for a small site like this. If you outgrow it due to concurrent
reservations, advanced querying, or multi-server deployment, replace
`src/lib/db.ts` with a hosted database such as Postgres, Turso, or Supabase.

## Project structure

```
src/
  app/
    page.tsx              Home page (hero, carousel, story, menu preview, reservation CTA)
    menu/page.tsx          Full menu page
    reservations/page.tsx  Reservation form page
    contact/page.tsx       Contact form page
    checkout/page.tsx      Razorpay checkout page
    admin/page.tsx         Protected admin dashboard
    admin/login/page.tsx   Admin login page
    api/
      menu/route.ts         GET  /api/menu
      reservations/route.ts GET/POST /api/reservations
      contact/route.ts      GET/POST /api/contact
      razorpay/             Create and verify payment orders
      auth/                 NextAuth route handlers
      admin/reservations/   Protected reservation management API
  components/
    ui/coverflow-carousel.tsx   3D coverflow carousel component
    site/                       Nav, footer, forms, menu list
  lib/
    db.ts          JSON file store: read/write + auto-seed
    seed-data.ts    Starting menu content
    menu.ts         Menu data-access helpers
    types.ts        Shared types
data/
  db.json           Created automatically on first run — your live data
```

## Customizing

- **Menu items:** edit `src/lib/seed-data.ts`, then delete `data/db.json` and restart the dev server to reseed. Or edit `data/db.json` directly while the server isn't running.
- **Colors/fonts:** design tokens live in `src/app/globals.css` under `:root` and `@theme inline`.
- **Restaurant name, address, hours:** `src/components/site/nav.tsx` and `src/components/site/footer.tsx`.
- **Admin access:** set the authorized admin email in `src/auth.ts`.

## Viewing stored reservations/messages

- `GET /api/reservations` — most recent 50 reservations, as JSON
- `GET /api/contact` — most recent 50 contact messages, as JSON
- `GET /api/admin/reservations` — recent reservations for the authorized admin

Or just open `data/db.json` directly.

## Deploying

`data/db.json` needs a writable, persistent filesystem, so deploy this to a
normal Node server or a platform with persistent disk, such as a VPS,
Railway, Render, or Fly.io. Serverless platforms with ephemeral filesystems
may reset the database on cold starts; use a hosted database for those
platforms.

## Production build

```bash
npm run build
npm run start
```
