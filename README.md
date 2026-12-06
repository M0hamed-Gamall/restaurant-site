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

The API runs its migrations on every start. The menu starts empty, so seed the placeholder menu once:

```bash
docker compose exec api node dist/seed.js
```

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
`api/src/migrate.ts` applies every `.sql` file in that folder once, in filename order, and records it in
`schema_migrations`. To change the schema, add `002_something.sql`; never edit a migration that already ran
in production.

## CI/CD

Two workflows, one per service. Each is filtered by path, so a change in `web/` never rebuilds the API.

**On a pull request** (`pull_request`): install, typecheck, build, run the tests. The API job also starts a
throwaway Postgres service container and runs the real migrations and seed against it, so a broken migration
fails the PR instead of production. Nothing is deployed from a PR.

**On a merge to `main`** (`push`): the same checks run again, then a second job builds a Docker image and
pushes it to GitHub Container Registry as `ghcr.io/<owner>/<repo>/api` (and `/web`), tagged both `latest` and
with the commit SHA. The SHA tag is what makes a deploy traceable back to an exact commit.

**Deploy** is a third job in each workflow. It is present and ready but switched off: it only runs when the
repository variable `DEPLOY_ENABLED` is `true`, which does not exist yet. It SSHes to the server, pulls the
new image and restarts that one service with `docker compose`.

Why it is split this way: the test job runs on every PR so a mistake never reaches `main`; the image job only
runs on `main` because there is no point publishing an image for code that was never merged; the deploy job
waits on the image because it has nothing to deploy until the image exists.

### Turning deploys on later

On the server, keep a `docker-compose.yml` (or `compose.yaml`) in a folder such as `/opt/restaurant` that runs
`db`, `api` and `web` from the GHCR images, with the real `DATABASE_URL` in its `.env`.

In the repository settings add:

- Secret `DEPLOY_HOST`: server hostname or IP
- Secret `DEPLOY_USER`: the SSH user
- Secret `DEPLOY_SSH_KEY`: a private key whose public half is in that user's `~/.ssh/authorized_keys`
- Variable `DEPLOY_PATH`: the folder on the server, for example `/opt/restaurant`
- Variable `DEPLOY_ENABLED`: `true` when you want the deploy job to run

The first time the server pulls from GHCR it needs its own login (`docker login ghcr.io` with a token that
has `read:packages`).

## Working on the repo

- `main` is always deployable. Every change goes through a pull request, even your own.
- Branch names: `feat/order-form`, `fix/menu-price`, `chore/update-deps`.
- The PR should be small enough to read in one sitting, and the checks have to be green before merging.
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
