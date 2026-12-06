# Restaurant site

The site for Makani Restaurant (مكاني, "ملوك الطعام الأصلي"): the menu and delivery orders,
cash on delivery.

The menu is the full printed one: trays, appetizers, grilled meat by weight, rice meals, sandwiches,
pizza, beef and chicken burgers, strips, crepes and drinks. Most dishes are sold in more than one size
(quarter/half/kilo, S/M/L, single/double patty), so a price belongs to a variant of an item.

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
│   ├── db/migrations/002_menu.sql   # categories, sizes, and the printed menu itself
│   ├── src/app.ts                   # builds the Express app (the pool is injected)
│   ├── src/server.ts                # starts it
│   ├── src/migrate.ts               # applies db/migrations/*.sql in order
│   ├── src/routes/                  # health, menu, orders
│   ├── src/repositories/            # all SQL lives here
│   └── test/                        # API tests against an in-memory Postgres
├── web/
│   ├── app/page.tsx                 # home page: the menu, fetched from the API
│   ├── app/order/page.tsx           # order page
│   ├── app/api/orders/route.ts      # forwards an order to the API
│   ├── components/                  # hero, category strip, menu rows, order form
│   └── lib/                         # API client, types, price formatting
├── .github/workflows/api.yml        # CI/CD for api/
├── .github/workflows/web.yml        # CI/CD for web/
└── docker-compose.yml               # Postgres + api + web for local work
```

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
migration file, so `npm test` works on a fresh clone.

## Environment variables

| Name | Used by | Meaning |
| --- | --- | --- |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` | compose, db | Credentials for the local Postgres container |
| `DATABASE_URL` | api | Full Postgres connection string |
| `PORT` | api | API port, default 4000 |
| `CORS_ORIGINS` | api | Comma-separated origins allowed to call the API directly |
| `API_URL` | web | Where the web app finds the API (`http://api:4000` inside compose) |

`.env` is ignored by git. `.env.example` is the committed template.

## API

| Method | Path | What it does |
| --- | --- | --- |
| `GET` | `/health` | `{ status: "ok", database: "up" }`, or 503 if the database is unreachable |
| `GET` | `/api/menu` | `{ categories: [...] }` — categories in menu order, each with its items and a price per variant |
| `POST` | `/api/orders` | Creates a delivery order, returns 201 with the order. A customer session links it to that account |
| `POST` | `/api/customer/register` | Creates a customer account from a phone number and password, returns a session token |
| `POST` | `/api/customer/login` | Signs a customer in, returns a session token |
| `POST` | `/api/customer/logout` | Revokes the session behind the token |
| `GET` | `/api/customer/me` | The signed-in customer |
| `GET` | `/api/customer/orders` | Only the orders placed while signed in to that account |

Order body:

```json
{
  "customerName": "محمد جمال",
  "phone": "01022004504",
  "address": "شارع الجيش، دكرنس",
  "notes": "من غير شطة",
  "items": [{ "variantId": 1, "quantity": 2 }]
}
```

Prices are never taken from the request. The API reads the price of each chosen variant from the database,
inside a transaction, and calculates the total itself. `variantId` is the id from `GET /api/menu`.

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
revokes access and a password change signs out every other device.

The first admin is created on boot from `ADMIN_EMAIL` and `ADMIN_PASSWORD`, and only while no admin exists.
With either variable missing, or a password shorter than 10 characters, the API logs a warning and creates
nothing; it never invents a default password.

## Database

`001_init.sql` creates `menu_items`, `orders` and `order_items`. `002_menu.sql` adds `menu_categories` and
`menu_item_variants`, moves the price onto the variant, and inserts the printed menu. `003_users.sql` adds
staff accounts and sessions, `004_order_abuse.sql` adds the phone digits and the flag the staff board shows,
and `005_customer_accounts.sql` widens the roles, lets an account hold a phone instead of an email, and links
an order to the account that placed it.

`api/src/migrations.ts` applies every `.sql` file in that folder once, in filename order, and records it in
`schema_migrations`. To change the schema, add `003_something.sql`; never edit a migration that already ran
in production.

Boot order lives in `api/src/index.ts`: migrations, then the server. `npm run db:migrate` runs them by hand
and is safe to run again.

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

Two free Render web services (Docker, built from this repo) and one free Neon Postgres.

### One-time setup

**Neon (database)**

1. Go to neon.tech and sign up with GitHub.
2. Create a project: name `makani`, region AWS `eu-central-1` (Frankfurt, closest to Egypt), Postgres 17.
3. Open the project's Dashboard, copy the **pooled** connection string (the one with `-pooler` in the host).
4. Add `?sslmode=require` to the end of it. That string is the API's `DATABASE_URL`.

**Render (the two services)**

1. Go to render.com and sign up with GitHub.
2. `New +` -> `Blueprint`, pick the `restaurant-site` repository. Render reads `render.yaml` and offers both
   services.
3. When it asks for values: paste the Neon string into `DATABASE_URL`. Leave `CORS_ORIGINS` and `API_URL` for
   a moment; you need the service URLs first.
4. `Apply`. Wait for both services to go live. Note the two URLs Render gives them, usually
   `https://makani-api.onrender.com` and `https://makani-web.onrender.com`.
5. On `makani-api` -> Environment: set `CORS_ORIGINS` to the web URL. On `makani-web` -> Environment: set
   `API_URL` to the API URL. Saving redeploys the service.
6. Nothing to seed by hand: the menu is part of the migrations, so the first boot inserts it.

**Wire the deploys to Actions**

1. On each Render service: `Settings` -> `Deploy Hook` -> copy the URL.
2. In GitHub: repository -> `Settings` -> `Secrets and variables` -> `Actions` -> `New repository secret`.
   Add `RENDER_API_DEPLOY_HOOK` and `RENDER_WEB_DEPLOY_HOOK` with those URLs.

From then on: merge to `main` -> tests pass -> Render redeploys. Nothing else to click.

Free-plan facts worth knowing: a free service sleeps after about 15 minutes idle, so the first visit
afterwards takes 30-60 seconds to wake. The web app retries the menu request three times (0.8s, then 2s)
before it gives up, so a cold API usually answers in time; if it does not, the page shows
"المنيو مش متاح دلوقتي" and a refresh fixes it. Free Neon databases also suspend when idle and wake on the
next connection.

### Environment variables on Render

| Service | Key | Value |
| --- | --- | --- |
| `makani-api` | `DATABASE_URL` | Neon pooled connection string with `?sslmode=require` |
| `makani-api` | `CORS_ORIGINS` | The web service URL |
| `makani-web` | `API_URL` | The API service URL, read by the server on every request |

`API_URL` is read at runtime, not baked into the build, so changing it only needs a restart, not a rebuild.

## Working on the repo

- `main` is always deployable. Every change goes through a pull request, even your own.
- Branch names: `feat/order-form`, `fix/menu-price`, `chore/update-deps`.
- A PR should be small enough to read in one sitting, and the checks have to be green before merging.
- Commits: a short imperative subject line ("Add delivery address validation"), then a body only if the
  reason is not obvious from the diff.

## Menu coverage

The whole printed menu is in `api/db/migrations/002_menu.sql`: 11 categories, 94 items, 154 prices. Items the
menu marks as new carry `is_new`, which the site shows as a "جديد" badge. `api/test/menuContent.test.ts`
checks the counts and a sample of prices, so a typo in that file fails CI.

Still to add, in the order they are worth doing:

- Photos of the dishes.
- The delivery zone and any delivery fee, once the restaurant decides them.
- An admin screen for incoming orders. Orders land in the `orders` table today, and the restaurant has no way
  to see them, so that is the next real piece of work.
