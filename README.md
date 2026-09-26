# AMS

An asset management system (AMS) built with Vue 3, wiring together a REST API, Vue Router, Pinia and vue-i18n.

- **Vue 3** (`<script setup>`) + **Vite**
- **REST API**: axios instance with interceptors, JWT auth, automatic token refresh, full CRUD
- **Vue Router**: lazy routes, auth guards, nested layout, URL-driven filters, unsaved-changes guard
- **Pinia**: setup stores for auth, products and toasts
- **vue-i18n**: English, French, Spanish; lazy-loaded locales, plurals, currency and date formats


## setup project
npm install
copy .env.example ->.env 
add VITE_BASE_URL=http://127.0.0.1:8000/api

## Run it

```bash
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
```
## How the pieces connect

**REST layer.** Every request goes through `api/http.js`. The request interceptor adds
`Authorization: Bearer <token>` and an `Accept-Language` header. The response interceptor catches a
401, refreshes the token once (parallel requests share the same refresh call), and replays the
original request. If the refresh fails, the user is sent to the login page. All failures become an
`ApiError` with a `code` (`HTTP_404`, `NETWORK`, `TIMEOUT`, ...) that `translateError()` maps to a
message in the current language.

`http.js` cannot import the auth store (the store imports the API), so `main.js` passes the store,
router and i18n in through `setupHttp()`.

**Router.** Routes carry `meta` flags. `beforeEach` sends guests to `/login?redirect=...` and signed-in
users away from `/login`. The products list keeps `q`, `category`, `sort` and `page` in the query
string, so a filtered view survives a reload and can be shared.

**Pinia.** Stores use the setup syntax. The products store aborts an in-flight list request when a
newer one starts, so fast typing never shows stale results.

**i18n.** English ships in the main bundle; other languages load on first use. The chosen language is
saved, sets `<html lang>`, and is sent to the API as `Accept-Language`.

## Use your own API

Set the base URL in `.env` (see `.env.example`):

```
VITE_API_BASE_URL=https://api.example.com
VITE_LOCAL_OVERLAY=false
```
## Add a language

1. Copy `src/i18n/locales/en.json` to `xx.json` and translate it.
2. Add `{ code: 'xx', label: 'Name' }` to `SUPPORTED_LOCALES` in `src/i18n/index.js`.

## Good to know

- **Writes on the demo API are not saved.** DummyJSON answers create, edit and delete requests but
  forgets them. With `VITE_LOCAL_OVERLAY=true` (default) the products store remembers your changes
  in memory so the UI behaves as if they were saved. A full page reload clears them. Turn the overlay
  off when you use a real backend.
- **Token storage.** Tokens are kept in `localStorage` for simplicity. For production, prefer
  httpOnly cookies issued by your backend.
