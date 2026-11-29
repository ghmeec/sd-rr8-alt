# ShopDash

A production-style React Router 8 SPA built through Lessons 1–5 of the course:
SPA mode, a typed data layer, URL-driven filters, token auth with silent refresh,
and forms/mutations with optimistic UI. It talks to the public [DummyJSON](https://dummyjson.com) API.

**Demo login:** `emilys` / `emilyspass`

---

## 1. Prerequisites

| Tool    | Version                                           | Check                                                          |
| ------- | ------------------------------------------------- | -------------------------------------------------------------- |
| Node.js | **22.22+ or 24 LTS** (React Router 8 requirement) | `node -v`                                                      |
| pnpm    | 10+ (recommended)                                 | `pnpm -v`, or install with `npm i -g pnpm` / `corepack enable` |
| Git     | any                                               | needed for the lint hooks                                      |

npm works too: replace `pnpm x` with `npm run x`, and `pnpm install` with `npm install`.

## 2. Install and run

```bash
pnpm install
pnpm dev                 # http://localhost:3000
```

Optional (installs Git hooks that lint on commit and type-check on push):

```bash
git init && pnpm exec lefthook install
```

### No internet, or DummyJSON is down? Use the offline API

```bash
pnpm mock:api            # terminal 1: local DummyJSON stand-in on :4010
pnpm dev:mock            # terminal 2: app pointed at it (.env.mock)
```

## 3. Scripts

| Script                            | What it does                                                              |
| --------------------------------- | ------------------------------------------------------------------------- |
| `pnpm dev`                        | Dev server with HMR on :3000                                              |
| `pnpm dev:mock` / `pnpm mock:api` | Run against the local mock API                                            |
| `pnpm typecheck`                  | Generate route types and run `tsc`                                        |
| `pnpm check` / `pnpm check:fix`   | Lint and format (Biome)                                                   |
| `pnpm build`                      | Production build → `build/client` (static files)                          |
| `pnpm build:staging`              | Build with `.env.staging`                                                 |
| `pnpm preview`                    | Serve `build/client` like a real static host (with SPA fallback) on :4173 |

Always run `pnpm build && pnpm preview` before deploying: some bugs only appear in the production build.

## 4. Manual test plan (what each lesson added)

Open DevTools (Network tab) while testing.

**Lesson 1: SPA foundations**

- [ ] `pnpm build`, then open `build/client/index.html` in an editor and find "Loading ShopDash…" (the pre-rendered loading screen).
- [ ] `pnpm preview` → visit `http://localhost:4173/does/not/exist` → your 404 page, not the host's.
- [ ] Set `VITE_API_URL=not-a-url` in `.env.development` and run `pnpm dev`: startup fails with a clear message. Then revert it.

**Lesson 2: Data layer**

- [ ] `/products`: grid with pagination. Hover a card, and `/products/:id` is fetched before you click.
- [ ] Go to page 2, then press Back: instant, no request (served from cache).
- [ ] `/products/abc` and `/products/999999`: "Not found" inside the app (header still visible).
- [ ] DevTools → Network → Offline, then navigate: "Connection problem" + **Try again**. Go back online and click it.
- [ ] Slow API: in `app/shared/lib/http/client.ts` add `searchParams: { delay: 1500 }` to `publicHttp` (DummyJSON supports it). Watch the top progress bar and the dimmed grid. Remove it afterwards.

**Lesson 3: URL as state**

- [ ] Type in search: results update after a short pause, and the URL gets `?q=` without one history entry per keystroke.
- [ ] Pick a category or sort, then press Back: the previous view is restored.
- [ ] "Copy link to this view", then paste it into a new tab: identical view.
- [ ] `/products?sort=hack&page=-3&pageSize=1000`: renders normally with defaults.
- [ ] `/products?page=99`: redirects to the last page. `?category=nope`: the category is dropped.
- [ ] With search active, the category select is disabled (DummyJSON can't combine the two, see ADR-0004).

**Lesson 4: Auth**

- [ ] Logged out, open `/products?category=laptops`: redirected to login, then straight back after signing in.
- [ ] A wrong password shows a generic "Invalid username or password."
- [ ] Application tab → Local Storage: only `shopdash.refresh` is stored (the access token lives in memory).
- [ ] Reload the page: you stay signed in (one `/auth/refresh` on startup, then `/auth/me`).
- [ ] Open two tabs and sign out in one: the other jumps to "You were signed out in another tab."
- [ ] `/login?redirectTo=//evil.com`: after login you land on `/` (open redirect blocked).
- [ ] Force expiry: in `features/auth/api/auth.api.ts` set `TOKEN_MINUTES = 1`, sign in, wait about 1 minute, navigate: one silent refresh, no logout.

**Lesson 5: Mutations and forms**

- [ ] `/products/new`: submit empty and see field errors. Use an existing title (e.g. "Essence Mascara Lash Princess") to get the server-side "already exists" error. A valid submit shows a toast and redirects.
- [ ] Edit a product and change only the price: in Network, the `PATCH` body contains only `{"price":…}`.
- [ ] Change a field, then click "Dashboard": the "Discard unsaved changes?" dialog appears. Reloading the tab shows the browser's warning.
- [ ] Product page: click **+** several times quickly. The number updates instantly and ends at the right value. Offline, it reverts with an error toast.
- [ ] Delete → confirm → toast → back to the list, and the card is gone from the cached page.

> **DummyJSON doesn't save changes.** Creates, edits and deletes return realistic responses, but nothing is stored. After a list refetches (e.g. a reload), the original data comes back. That's expected. Lesson 10 adds MSW with in-memory persistence.

## 5. Project structure

```
app/
├── root.tsx              HTML shell, loading screen, providers, root error boundary
├── routes.ts             route table
├── routes/               thin route modules (loaders/actions/middleware + page composition)
├── features/
│   ├── auth/             tokens, session, refresh, guards, middleware context
│   └── products/         API + DTOs, query factory, URL parsers, mutations, components
└── shared/               config, HTTP client, query client, UI primitives (no business logic)
docs/adr/                 architecture decision records
scripts/mock-api.mjs      offline DummyJSON stand-in
```

Dependency rule: `routes → features → shared`. Features never import each other.

## 6. Deploy (static hosting)

The output is `build/client`. Every unknown path must serve `index.html`, and hashed assets can be cached forever:

- **Netlify:** `public/_redirects` and `public/_headers` are included. Build `pnpm build`, publish `build/client`.
- **Vercel:** `vercel.json` is included.
- **Nginx:**

  ```nginx
  location /assets/ { add_header Cache-Control "public, max-age=31536000, immutable"; try_files $uri =404; }
  location = /index.html { add_header Cache-Control "no-cache"; }
  location / { try_files $uri $uri/ /index.html; }
  ```

## 7. Troubleshooting

| Symptom                                       | Fix                                                                                  |
| --------------------------------------------- | ------------------------------------------------------------------------------------ |
| `Unsupported engine` / odd build errors       | Use Node 22.22+ or 24 (`nvm use` reads `.nvmrc`)                                     |
| `Invalid environment variables` on start      | Check `.env.development` values (`VITE_API_URL` must be a URL)                       |
| Port 3000 in use                              | `pnpm dev --port 3001`                                                               |
| Blank page / 404 on JS after deploy           | Host missing the SPA fallback, or a wrong `base`/`basename` for sub-path hosting     |
| Every request fails with "Connection problem" | DummyJSON is down or blocked on your network → use `pnpm mock:api` + `pnpm dev:mock` |
| Edits "disappear" after reload                | Expected with DummyJSON (see note above)                                             |
