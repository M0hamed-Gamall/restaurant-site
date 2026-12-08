# Restaurant ordering site

A restaurant ordering platform: a public menu site and a delivery ordering flow, paid cash on delivery.
Two services in one repository — a Next.js storefront and an Express + Postgres API — plus the CI/CD that
ships them.

Most dishes are sold in more than one size (quarter/half/kilo, S/M/L, single/double patty), so a price
belongs to a variant of an item rather than to the item itself.

## How it is split

Two services, each deployed on its own, in one repository:

| Folder | What it is | Runs on |
| --- | --- | --- |
| `api/` | Node + Express + Postgres. Serves the menu and takes delivery orders. | Port 4000 |
| `web/` | Next.js + Tailwind. The customer-facing site. | Port 3000 |

The web app asks the API for the menu on every page request, so the menu is never stale.
Order submissions go from the browser to a small route inside the web app, which forwards them to the API.
Keeping that call on the same origin means no CORS setup and no API URL baked into the browser bundle.

Payment is cash on delivery, so there is no payment provider anywhere in the code.

## Layout

```
.
├── api/
│   ├── db/migrations/001_init.sql   # the schema
│   ├── db/migrations/002_menu.sql   # categories, sizes, and the menu itself
│   ├── src/app.ts                   # builds the Express app (the pool is injected)
│   ├── src/index.ts                 # boot: migrations, first admin, then listen
│   ├── src/server.ts                # starts the HTTP server and handles shutdown
│   ├── src/migrate.ts               # applies db/migrations/*.sql by hand
│   ├── src/migrations.ts            # the migration runner
│   ├── src/routes/                  # health, menu, orders, staff auth, customer accounts
│   ├── src/repositories/            # all SQL lives here
│   ├── src/auth/                    # passwords, sessions, rate limiting, permissions
│   └── test/                        # API tests against an in-memory Postgres
├── web/
│   ├── app/page.tsx                 # home page: the menu, fetched from the API
│   ├── app/order/page.tsx           # order page
│   ├── app/staff/                   # staff order board, admin menu desk, sign-in, password change
│   ├── app/account/                 # customer sign-in, sign-up, own orders
│   ├── app/api/                     # same-origin routes that forward to the API
│   ├── components/                  # hero, category nav, menu rows, order form, order board
│   └── lib/                         # API client, types, price formatting, delivery window, hours
├── docs/PHOTOS.md                   # where every dish photo came from and its licence
├── .github/workflows/api.yml        # CI/CD for api/
├── .github/workflows/web.yml        # CI/CD for web/
└── docker-compose.yml               # Postgres + api + web for local work
```

Everything the site says about the restaurant itself — name, phone number, opening hours — lives in
`web/lib/restaurant.ts`, so the components never hardcode it.

## Run it locally

```bash
cp .env.example .env          # then change POSTGRES_PASSWORD if you like
docker compose up --build     # first start takes a couple of minutes
```

- Site: http://localhost:3000
- API: http://localhost:4000/api/menu and http://localhost:4000/health

On every start the API brings the schema up to date and then listens. The menu ships inside the
migrations, so a fresh database has the whole menu as soon as the schema is in.

Useful commands:

```bash
docker compose logs -f api     # follow the API logs
docker compose down            # stop everything (the database volume is kept)
docker compose down -v         # stop and wipe the database
```

## Run it without Docker

Needs Node 22+ and a Postgres you can reach.

```bash
# API
cd api
npm install
cp ../.env.example .env        # DATABASE_URL must point at your Postgres
npm run db:migrate
npm run dev                    # http://localhost:4000

# Web, in a second terminal
cd web
npm install
API_URL=http://localhost:4000 npm run dev   # http://localhost:3000
```

Tests do not need a database. The API tests run against an in-memory Postgres (`pg-mem`) built from the same
migration files, so `npm test` works on a fresh clone. Both services have tests; run them with `npm test`.

## Environment variables

| Name | Used by | Meaning |
| --- | --- | --- |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` | compose, db | Credentials for the local Postgres container |
| `DATABASE_URL` | api | Full Postgres connection string |
| `PORT` | api | API port, default 4000 |
| `CORS_ORIGINS` | api | Comma-separated origins allowed to call the API directly |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | api | The first admin account, created on boot while no admin exists |
| `API_URL` | web | Where the web app finds the API (`http://api:4000` inside compose) |

`.env` is ignored by git. `.env.example` is the committed template.

## API

| Method | Path | What it does |
| --- | --- | --- |
| `GET` | `/health` | `{ status: "ok", database: "up" }`, or 503 if the database is unreachable |
| `GET` | `/api/menu` | `{ categories: [...] }` — categories in menu order, each with its items and a price per variant |
| `GET` | `/api/menu/admin` | Admin only: the whole menu, hidden dishes and dishes with no price included |
| `POST` | `/api/menu/categories` | Admin only: add a category (`slug`, `name`, `note`) |
| `PATCH` | `/api/menu/categories/:id` | Admin only: rename a category, change its note or position |
| `DELETE` | `/api/menu/categories/:id` | Admin only: delete a category, only while it has no dishes (409 otherwise) |
| `POST` | `/api/menu/categories/:id/items` | Admin only: add a dish with its sizes and prices |
| `PATCH` | `/api/menu/items/:id` | Admin only: rename a dish, change its description, mark it new, hide or show it |
| `DELETE` | `/api/menu/items/:id` | Admin only: delete a dish; one an order already points at is hidden instead, so order history keeps working |
| `POST` | `/api/menu/items/:id/variants` | Admin only: add a size and price to a dish |
| `PATCH` | `/api/menu/variants/:id` | Admin only: change a size's label or price |
| `DELETE` | `/api/menu/variants/:id` | Admin only: delete a size, only while no order used it (409 otherwise) |
| `POST` | `/api/orders` | Creates a delivery order, returns 201 with the order. A customer session links it to that account |
| `GET` | `/api/orders` | Staff only: the order list, filterable by status and paged by id |
| `PATCH` | `/api/orders/:id/status` | Staff only: move an order to `confirmed`, `preparing`, `out_for_delivery`, `delivered` or `cancelled` |
| `POST` | `/api/customer/register` | Creates a customer account from a phone number and password, returns a session token |
| `POST` | `/api/customer/login` | Signs a customer in, returns a session token |
| `POST` | `/api/customer/logout` | Revokes the session behind the token |
| `GET` | `/api/customer/me` | The signed-in customer |
| `GET` | `/api/customer/orders` | Only the orders placed while signed in to that account |
| `POST` | `/api/auth/login` | Signs a staff member in with an email and password |
| `POST` | `/api/auth/logout` | Revokes the session behind the token |
| `GET` | `/api/auth/me` | The signed-in staff member |
| `POST` | `/api/auth/password` | Changes the signed-in staff member's password and signs out their other sessions |

Order body:

```json
{
  "customerName": "Example Customer",
  "phone": "+201000000000",
  "address": "12 Example Street, Example City",
  "notes": "no chilli",
  "items": [{ "variantId": 1, "quantity": 2 }]
}
```

Prices are never taken from the request. The API reads the price of each chosen variant from the database,
inside a transaction, and calculates the total itself. `variantId` is the id from `GET /api/menu`.

Guest orders are rate limited per phone number and per address, and an order that looks abusive is stored
with a flag the staff board shows (`api/src/orders/abuse.ts`).

## Accounts

Ordering stays guest checkout by default: a customer can order without any account, and most will. Customers
may also make one, signing in with a phone number and a password, to see the orders they placed while signed
in. That account is additive; it never gates ordering.

Staff accounts live in `users` with one of three roles. `admin` can read orders, move their status and manage
the menu; `staff` can read orders and move their status; `customer` can only read their own orders. What a
role may do lives in `api/src/auth/permissions.ts`, so adding another role is one entry there and one
migration line for the `CHECK` constraint.

An order carries a nullable `user_id`, filled only when the customer was signed in as they ordered. Customer
history is read by that id and never by phone number: without OTP verification a phone number proves nothing
about who is asking, and matching on it would hand a stranger another customer's address.

Passwords are hashed with scrypt (`api/src/auth/passwords.ts`); nothing is stored or logged in clear. Signing
in returns a random token, and the database keeps only its SHA-256 hash in `sessions`, so logging out really
revokes access and a password change signs out every other device. Sign-in and sign-up endpoints are rate
limited by address, and a customer sign-in is limited by phone number too.

The first admin is created on boot from `ADMIN_EMAIL` and `ADMIN_PASSWORD`, and only while no admin exists.
With either variable missing, or a password shorter than 10 characters, the API logs a warning and creates
nothing; it never invents a default password.

## What the site does

The storefront shows the menu grouped by category with a photo per dish, a short list of featured picks, and
a light/dark theme that follows the device unless the visitor picks one. The order page builds a cart and
posts it through the web app's own route; when the kitchen is closed, the page says so from the opening hours
in `web/lib/restaurant.ts` instead of taking an order it cannot deliver.

The staff board lists the day's orders, moves them through their statuses, refreshes itself and alerts on new
ones. Once an order is confirmed the customer sees a countdown to the delivery promise, which is one constant
(`DELIVERY_WINDOW_MINUTES` in `web/lib/delivery.ts`).

An admin also gets a menu desk at `/staff/menu`: add a category or a dish, change a price, add a size, hide a
dish for the day. It talks to the admin endpoints above through the web app's own routes, so the browser never
calls the API directly. A staff login sees the orders board only — the menu desk says so plainly instead of
showing an empty page. No migration was needed for this: the tables already held everything the desk edits.

## Database

`001_init.sql` creates `menu_items`, `orders` and `order_items`. `002_menu.sql` adds `menu_categories` and
`menu_item_variants`, moves the price onto the variant, and inserts the menu. `003_users.sql` adds staff
accounts and sessions, `004_order_abuse.sql` adds the normalized phone digits and the flag the staff board
shows, and `005_customer_accounts.sql` widens the roles, lets an account hold a phone instead of an email,
and links an order to the account that placed it.

`api/src/migrations.ts` applies every `.sql` file in that folder once, in filename order, and records it in
`schema_migrations`. To change the schema, add the next numbered file; never edit a migration that already
ran in production.

Boot order lives in `api/src/index.ts`: migrations, then the first admin, then the server. `npm run db:migrate`
runs the migrations by hand and is safe to run again.

The menu is data, not code: `002_menu.sql` seeds the categories, the items and one price per variant. A test
(`api/test/menuContent.test.ts`) checks the seeded counts and a sample of prices, so a typo in the seed fails
CI instead of reaching a customer.

## CI/CD

Two workflows, one per service. Each is filtered by path, so a change in `web/` never rebuilds the API.

**On a pull request:** install, typecheck, build, run the tests. The API job also starts a throwaway
Postgres service container and runs the real migrations against it, so a broken migration fails
the PR instead of production. Then a Docker build check: the image is built but not pushed, so a broken
Dockerfile fails the PR too. Nothing deploys from a pull request.

**On a merge to `main`:** the same checks run again, then the deploy job asks Render to redeploy that one
service by calling its deploy hook. Render's own auto-deploy is turned off, so Render only deploys when
GitHub Actions says the tests passed.

Why it is split this way: the test job runs on every PR so a mistake never reaches `main`; the Docker check
proves the image Render will build actually builds; the deploy job runs last because it is the only step that
touches the running site.

The deploy step is safe to have switched on before the secrets exist: if the hook secret is missing it logs a
notice and skips instead of failing.

## Deploying: Render + Neon, all free

Two free Render web services (Docker, built from this repo) and one free Neon Postgres. `render.yaml` is the
blueprint for the two services.

### One-time setup

**Neon (database)**

1. Go to neon.tech and sign up with GitHub.
2. Create a project, and pick the region closest to your users (the blueprint's Render services are in
   Frankfurt, so a European region keeps the two close).
3. Open the project's Dashboard, copy the **pooled** connection string (the one with `-pooler` in the host).
4. Add `?sslmode=require` to the end of it. That string is the API's `DATABASE_URL`.

**Render (the two services)**

1. Go to render.com and sign up with GitHub.
2. `New +` -> `Blueprint`, pick this repository. Render reads `render.yaml` and offers both services.
3. When it asks for values: paste the Neon string into `DATABASE_URL`, and set `ADMIN_EMAIL` and
   `ADMIN_PASSWORD` if you want the first admin created on the first boot. Leave `CORS_ORIGINS` and `API_URL`
   for a moment; you need the service URLs first.
4. `Apply`. Wait for both services to go live. Note the two URLs Render gives them, usually
   `https://<api-service>.onrender.com` and `https://<web-service>.onrender.com`.
5. On the API service -> Environment: set `CORS_ORIGINS` to the web URL. On the web service -> Environment:
   set `API_URL` to the API URL. Saving redeploys the service.
6. Nothing to seed by hand: the menu is part of the migrations, so the first boot inserts it.

**Wire the deploys to Actions**

1. On each Render service: `Settings` -> `Deploy Hook` -> copy the URL.
2. In GitHub: repository -> `Settings` -> `Secrets and variables` -> `Actions` -> `New repository secret`.
   Add `RENDER_API_DEPLOY_HOOK` and `RENDER_WEB_DEPLOY_HOOK` with those URLs.

From then on: merge to `main` -> tests pass -> Render redeploys. Nothing else to click.

Free-plan facts worth knowing: a free service sleeps after about 15 minutes idle, so the first visit
afterwards takes 30-60 seconds to wake. The web app retries the menu request three times with growing
timeouts before it gives up, so a cold API usually answers in time; if it does not, the page says the menu is
unavailable and a refresh fixes it. Free Neon databases also suspend when idle and wake on the next
connection.

`render.yaml` pins `plan: free` on both services (leaving it out would default to a paid instance type) and
`region: frankfurt`; change the region if your users are somewhere else.

### Environment variables on Render

| Service | Key | Value |
| --- | --- | --- |
| API | `DATABASE_URL` | Neon pooled connection string with `?sslmode=require` |
| API | `CORS_ORIGINS` | The web service URL |
| API | `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Optional: the first admin, created on the first boot |
| Web | `API_URL` | The API service URL, read by the server on every request |

`API_URL` is read at runtime, not baked into the build, so changing it only needs a restart, not a rebuild.

## Working on the repo

- `main` is always deployable. Every change goes through a pull request, even your own.
- Branch names: `feat/order-form`, `fix/menu-price`, `chore/update-deps`.
- A PR should be small enough to read in one sitting, and the checks have to be green before merging.
- Commits: a short imperative subject line ("Add delivery address validation"), then a body only if the
  reason is not obvious from the diff.

## Not built yet

- Delivery zones and a delivery fee: every order is currently assumed deliverable at no charge.
- Staff management endpoints: `users:manage` is defined in the permission list but no route uses it yet.
- Online payment: cash on delivery is the only option.
