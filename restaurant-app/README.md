# Ember & Saffron

A restaurant website built with Next.js 16, React 19, TypeScript, and Tailwind CSS v4. It includes menu browsing, reservations, Google customer sign-in, an admin reservation dashboard, contact forms, and Razorpay checkout.

## Tech stack

- **Frontend and API:** Next.js App Router, React, TypeScript
- **Styling:** Tailwind CSS v4
- **Database:** MongoDB, using the official Node.js driver
- **Validation:** Zod
- **Authentication:** NextAuth with Google sign-in and admin credentials
- **Payments:** Razorpay orders and server-side payment-signature verification
- **Contact notifications:** EmailJS
- **Fonts:** Fraunces and Inter, bundled locally with `@fontsource`

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` in the project root and configure the variables below.
3. Start the development server:

   ```bash
   npm run dev
   ```

Visit [http://localhost:3000](http://localhost:3000). The menu is seeded from `src/lib/seed-data.ts` when the MongoDB `menuItems` collection is empty.

## Environment variables

Configure these values in `.env.local` for local development and in your hosting provider for deployment:

| Variable | Required for | Description |
| --- | --- | --- |
| `MONGODB_URI` | Database-backed features | MongoDB connection string. |
| `MONGODB_DB` | Optional | Database name; defaults to `restaurant`. |
| `AUTH_SECRET` | Authentication | Secret used by NextAuth to secure sessions. |
| `AUTH_GOOGLE_ID` | Google sign-in | Google OAuth client ID. |
| `AUTH_GOOGLE_SECRET` | Google sign-in | Google OAuth client secret. |
| `ADMIN_EMAIL` | Admin login | Email address authorized for the admin dashboard. |
| `ADMIN_PASSWORD` | Admin login | Password for the admin credentials login. Set a strong value. |
| `RAZORPAY_KEY_ID` | Razorpay checkout | Razorpay key ID used by the server to create orders. |
| `RAZORPAY_KEY_SECRET` | Razorpay checkout | Server-only secret used to create orders and verify payment signatures. |
| `EMAILJS_SERVICE_ID` | Contact email notifications | EmailJS service ID. |
| `EMAILJS_CONTACT_TEMPLATE_ID` | Contact email notifications | EmailJS template ID for contact messages. |
| `EMAILJS_PUBLIC_KEY` | Contact email notifications | EmailJS public key. |

Google sign-in and EmailJS notifications need their corresponding provider credentials. Contact messages are still saved in MongoDB if EmailJS is not configured or email delivery fails. Never commit real credentials; keep `RAZORPAY_KEY_SECRET` and other secrets out of client-side code.

## Main features and API

- `GET /api/menu` returns menu items. Add `?featured=true` to return featured items only.
- `POST /api/reservations` validates and saves a reservation; `GET /api/reservations` returns recent reservations for the signed-in customer (or the requested email address).
- `POST /api/contact` validates and saves a contact message, then attempts to send an EmailJS notification.
- `POST /api/razorpay/create-order` creates an INR Razorpay order. The request amount is in rupees and is converted to paise on the server.
- `POST /api/razorpay/verify` verifies the Razorpay payment signature on the server.
- `/api/admin/reservations` provides protected admin reservation listing and confirmation.
- `/api/auth/*` contains the NextAuth handlers.

## Project structure

```text
src/
  app/
    page.tsx                  Home page
    menu/page.tsx             Menu
    reservations/page.tsx     Reservation form and history
    contact/page.tsx          Contact form
    checkout/page.tsx         Razorpay checkout
    admin/                    Admin dashboard and login
    api/                      Menu, reservations, contact, payment, and auth APIs
  components/                 Shared site and UI components
  lib/
    db.ts                     MongoDB connection and menu seeding
    seed-data.ts              Initial menu items
    menu.ts                   Menu data-access helpers
    types.ts                  Shared types
```

## Customizing

- **Menu items:** edit `src/lib/seed-data.ts`. To reseed the menu, clear the MongoDB `menuItems` collection; it is populated again when the menu is next loaded.
- **Colors and fonts:** edit the design tokens in `src/app/globals.css`.
- **Restaurant details:** edit `src/components/site/nav.tsx` and `src/components/site/footer.tsx`.
- **Admin access:** configure `ADMIN_EMAIL` and `ADMIN_PASSWORD` in the environment.

## Deploying

Deploy to a Node.js-compatible host and configure the environment variables above. The deployment must be able to connect to MongoDB; menu items, reservations, and contact messages are stored there, not in a local JSON file. Configure Google OAuth's allowed redirect URLs for the deployed domain if Google sign-in is enabled.

## Available scripts

```bash
npm run dev
npm run lint
npm run build
npm run start
```
