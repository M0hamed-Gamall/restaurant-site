# Restaurant site

The site for Makani Restaurant (مكاني, "ملوك الطعام الأصلي"): the menu and delivery orders,
cash on delivery.

The menu seeded so far is the first slice of the printed menu: sandwiches, appetizers and drinks.
Everything else on the menu is left for later, because it is priced in two columns (sandwich vs meal,
quarter vs half kilo, pizza sizes) and one price per item is all the schema carries today.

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
│   ├── db/seed.sql                  # placeholder menu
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
│   ├── components/                  # menu section, order form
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

On every start the API brings the schema up to date, inserts the starting menu if the menu table is empty,
and then listens. All three steps are safe to repeat, so a redeploy never duplicates rows.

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
npm run db:seed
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
| `GET` | `/api/menu` | `{ items: [...] }` — available items only, prices in EGP |
| `POST` | `/api/orders` | Creates a delivery order, returns 201 with the order |

Order body:

```json
{
  "customerName": "محمد جمال",
  "phone": "01022004504",
  "address": "شارع الجيش، دكرنس",
  "notes": "من غير شطة",
  "items": [{ "menuItemId": 1, "quantity": 2 }]
}
```

Prices are never taken from the request. The API reads each item's price from the database, inside a
transaction, and calculates the total itself.

## Database

`api/db/migrations/001_init.sql` creates three tables: `menu_items`, `orders` and `order_items`.
`api/src/migrations.ts` applies every `.sql` file in that folder once, in filename order, and records it in
`schema_migrations`. To change the schema, add `002_something.sql`; never edit a migration that already ran
in production.

Boot order lives in `api/src/index.ts`: migrations, then the seed if `menu_items` is empty, then the server.
`npm run db:migrate` and `npm run db:seed` run those two steps by hand; both are safe to run again.

## CI/CD

Two workflows, one per service. Each is filtered by path, so a change in `web/` never rebuilds the API.

**On a pull request:** install, typecheck, build, run the tests. The API job also starts a throwaway
Postgres service container and runs the real migrations and seed against it, so a broken migration fails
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
6. Nothing to seed by hand: the API inserts the starting menu on its first boot, and skips it on every
   deploy after that because the table is no longer empty.

**Wire the deploys to Actions**

1. On each Render service: `Settings` -> `Deploy Hook` -> copy the URL.
2. In GitHub: repository -> `Settings` -> `Secrets and variables` -> `Actions` -> `New repository secret`.
   Add `RENDER_API_DEPLOY_HOOK` and `RENDER_WEB_DEPLOY_HOOK` with those URLs.

From then on: merge to `main` -> tests pass -> Render redeploys. Nothing else to click.

Free-plan facts worth knowing: a free service sleeps after about 15 minutes idle, so the first visit
afterwards takes 30-60 seconds to wake. The web app retries the menu request twice (0.8s, then 2s) before it
gives up, so a cold API usually answers in time; if it does not, the page shows "المنيو مش متاح دلوقتي" and a
refresh fixes it. Free Neon databases also suspend when idle and wake on the next connection.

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

Seeded in `api/db/seed.sql`: `سندوتشات` (7 items), `المقبلات` (11), `المشروبات` (3). Prices come from the
printed menu.

Still to add, in the order they are worth doing:

- The two-price categories: burgers (sandwich vs meal), grilled by weight (quarter vs half kilo), pizzas
  (S/M/L), crepes and trays. These need a variant model (`menu_item_variants` with a name and a price) before
  they can go in.
- Opening hours and the delivery zone, once the restaurant confirms them.
- Photos.
- An admin screen for incoming orders. Orders land in the `orders` table today, and the restaurant has no way
  to see them, so that is the next real piece of work.
