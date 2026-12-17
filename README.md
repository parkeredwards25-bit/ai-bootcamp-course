# Harborline AI Bootcamp

A hands-on course for business owners who want practical AI automation. Module 1 is a free preview. The rest of the bootcamp is a single one-time Holiday Special: $97, regularly $297. That purchase covers six modules, the workshops, the capstone playbook, and a certificate.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:8080.

Production:

```bash
npm run build
npm start
```

The server needs Node 22. The npm scripts set `NODE_OPTIONS=--experimental-sqlite` so local SQLite works. It listens on `0.0.0.0` and `PORT` (default 8080). `GET /api/health` returns 200 when the database answers.

## Accounts and progress

Students can start Module 1 without an account. That work is stored in the browser and copied to the account on signup or sign-in. Lessons, workshop artifacts, quiz scores, purchase status, and certificates are stored in the database.

- Local development uses SQLite (`data/harborline.sqlite`, or `DATABASE_PATH`).
- When `DATABASE_URL` is set, the server uses Postgres instead and ignores the SQLite file. Render’s free web service has no persistent disk, so production needs Postgres.

## Render

`render.yaml` describes a free web service and a free Postgres database. The free database expires 30 days after creation. The service sleeps after about 15 minutes without traffic.

| Setting | Value |
| --- | --- |
| Runtime | Node 22 |
| Build command | `npm install --include=dev && npm run build` |
| Start command | `npm start` |
| Health check | `/api/health` |

Environment variables the service needs:

| Name | Value |
| --- | --- |
| `NODE_VERSION` | `22` |
| `NODE_ENV` | `production` |
| `COOKIE_SECURE` | `1` |
| `DATABASE_URL` | Postgres connection string from the Render database |
| `PUBLIC_URL` | Optional. Custom origin for certificate links, such as `https://courses.example.com`. When unset, a public request host is used, and Render’s `RENDER_EXTERNAL_URL` replaces a loopback host. |
| `STRIPE_SECRET_KEY` | Optional. Leave unset for Demo Checkout / Test Unlock. |
| `STRIPE_WEBHOOK_SECRET` | Optional. Required only for live Stripe webhooks. |
| `STRIPE_PRICE_ID` | Optional. Replaces the inline $97 price. |

`PORT` is set by Render. Do not pin it.

Passwords are hashed with scrypt. The session cookie is `hl_session` (HttpOnly, 30 days). Set `COOKIE_SECURE=1` when the app is served over HTTPS.

## Checkout

The Holiday Special is $97 once (9700 cents). The regular price shown beside it is $297. There are no plans and no subscription.

- With `STRIPE_SECRET_KEY` set, Unlock starts Stripe Checkout for $97. Point the webhook at `POST /api/stripe/webhook` and set `STRIPE_WEBHOOK_SECRET`. Optional `STRIPE_PRICE_ID` replaces the inline $97 price.

- Without Stripe keys, Unlock opens **Demo Checkout / Test Unlock**. It does not charge a card. Demo checkout is unavailable once Stripe is configured.

## Certificate

Finishing all six modules and submitting the capstone issues a certificate. The student can print it or download a PDF. Anyone can confirm it at `/verify/:certificateId`. That page shows the name, course, date, and ID. It does not show an email address.

The PDF and the copyable verification link use `PUBLIC_URL` when it is set. Otherwise they use the request's public host. On Render, `RENDER_EXTERNAL_URL` fills in when that host is loopback, so the link is the public site rather than `127.0.0.1:8080`.

## Checks

```bash
npm test
npm run typecheck
```
