# Pharmacode Service UI

Enterprise Angular 18 frontend for the Pharmacode Service API. Built with **Signals + Facade**, **standalone components**, **PrimeNG**, **ngx-translate** and **PWA**.

---

## Quick start

```bash
cd pharmacode-service-ui
npm install
npm start          # http://localhost:4200 — proxies /api → http://localhost:8080
```

Run the backend (`pharmacode-service-api`) on `:8080` first. The dev server proxies `/api/*` to it via [proxy.conf.json](proxy.conf.json), so cookies, CORS and refresh-token flow all behave like production.

### Useful scripts

| Script              | What it does                                |
| ------------------- | ------------------------------------------- |
| `npm start`         | Dev server with proxy                       |
| `npm run build`     | Production build (`dist/`)                  |
| `npm test`          | Karma + Jasmine in watch mode               |
| `npm run test:ci`   | Headless Chrome run with coverage           |
| `npm run lint`      | ESLint over `src/`                          |
| `npm run format`    | Prettier write                              |

---

## Architecture at a glance

```text
src/app/
├── core/                       Singleton services, models, http, guards, auth
│   ├── auth/                   AuthService (HTTP) + AuthFacade (signals) + TokenStorage
│   ├── http/                   ApiService, interceptors (auth, error, loading), context tokens
│   ├── guards/                 authGuard, roleGuard, publicGuard
│   ├── models/                 ApiResponse, Page, User, Role, Auth — typed exact-match to backend DTOs
│   └── services/               LoadingService, NotificationService, LoggerService, ThemeService, StorageService
├── shared/                     Reusable, presentational, no business logic
│   ├── components/             page-header, breadcrumbs
│   └── directives/             *appHasRole — structural directive driven by AuthFacade
├── layout/                     Shell components — main, auth, sidebar, topbar, footer
├── features/                   Lazy-loaded feature islands (auth, dashboard, …)
├── config/                     Centralized navigation + app constants
└── themes/                     Design tokens (CSS vars), dark mode
```

### Core principles

- **Signals first.** State lives in services exposed via `Signal<T>` / `computed()`. Components subscribe by calling the signal in templates — no manual `subscribe`, no `async` pipe boilerplate, OnPush by default.
- **Facade pattern.** Components depend on a single `AuthFacade` (or future `UsersFacade`, etc.) — never on raw HTTP services. Facades own state, orchestrate side-effects (toasts, navigation), and expose a thin signal-based API.
- **Smart vs dumb.** Layout/feature components are smart. `shared/` components are presentational and take inputs only.
- **Typed end-to-end.** `ApiService<T>` unwraps the backend's `ApiResponse<T>` envelope. Models in `core/models` match Java DTOs 1:1.
- **Config-driven.** Sidebar nav, breadcrumbs, page titles all flow from config + route data — no per-feature wiring.

---

## Authentication & RBAC

```text
Login form ──▶ AuthFacade.login()
                 │
                 ├─▶ AuthService.login()  ──▶ POST /api/auth/login
                 │
                 ├─▶ TokenStorageService.save(session)  (localStorage, prefixed)
                 ├─▶ signal _session ← session         (drives whole UI)
                 └─▶ Router.navigateByUrl(returnUrl)

Any 401 from API ──▶ errorInterceptor
                       │
                       ├─ pause request, gate concurrent 401s
                       ├─ AuthFacade.refresh() → POST /api/auth/refresh
                       ├─ retry original request with new token
                       └─ on refresh failure → clear session + redirect to /auth/login
```

- **Token injection** via `authInterceptor` — opt-out per call with `HttpContext.set(SKIP_AUTH, true)`.
- **Concurrent 401s** are coalesced via a `BehaviorSubject` gate so only one refresh fires.
- **RBAC** at three levels:
  - Route: `roleGuard` reads `data: { roles: [RoleName.ADMIN] }`.
  - Template: `*appHasRole="[RoleName.ADMIN]"` structural directive.
  - Navigation config: items declare `roles` and the sidebar filters automatically.

---

## HTTP layer

`ApiService` wraps `HttpClient` with three responsibilities:

1. Prefix every URL with `environment.apiBaseUrl`.
2. Unwrap `ApiResponse<T>` so callers receive `T`, not the envelope.
3. Normalize query params (records, arrays, `null`/`undefined` skipped).

Three interceptors run in order:

| Interceptor          | Responsibility                                    | Opt-out token            |
| -------------------- | ------------------------------------------------- | ------------------------ |
| `authInterceptor`    | Attach `Authorization: Bearer <token>`            | `SKIP_AUTH`              |
| `errorInterceptor`   | Toast non-401s, refresh-then-retry on 401, logout | `SKIP_ERROR_TOAST`       |
| `loadingInterceptor` | Increment global loading signal                   | `SKIP_LOADING`           |

---

## Theming

CSS variables live in [src/app/themes/_tokens.scss](src/app/themes/_tokens.scss); the dark override is a sibling. The `ThemeService` toggles a body class **and** swaps the PrimeNG theme stylesheet at runtime — both are persisted in `localStorage` and pre-seeded from `prefers-color-scheme`. To add a brand, copy the tokens partial and gate it with a body class.

---

## Coding standards (enforced)

- **TS strict + Angular strict templates.** No implicit `any`, no nullish access, exact paths.
- **Path aliases.** Use `@core/*`, `@shared/*`, `@layout/*`, `@features/*`, `@config/*`, `@env/*` — never relative spaghetti.
- **OnPush everywhere.** Schematic default is set in `angular.json`.
- **No business logic in components.** Move it to a facade or service.
- **One concern per file.** Components colocate `.ts` / `.html` / `.scss` only; everything else gets its own file.
- **Comments are rare.** Code that needs explaining is code that needs renaming.

ESLint catches selector style, naming, unused vars, and accessibility on templates. Prettier owns formatting.

---

## What's included

- **Auth + RBAC** — JWT login/register/refresh, route guards, `*appHasRole` directive, single-flight refresh, role-filtered nav.
- **HTTP layer** — `ApiService` envelope unwrap, three interceptors (auth/error/loading), per-call opt-outs via `HttpContext` tokens.
- **Data table** — `<app-data-table>` server-side paging/sort/search, RBAC actions, custom column templates, CSV/Excel/PDF export.
- **Dynamic forms** — JSON schema → reactive `FormGroup`, 11 field types, conditional `visibleIf`, custom validators, sectioned layout.
- **i18n** — ngx-translate, en + fr, language switcher, on-the-fly retranslation of tables and forms.
- **Charts** — Chart.js wrapper component, dashboard demo (line + doughnut), input-driven re-render.
- **PWA** — manifest + service-worker config, asset prefetch, `freshness` strategy on `/api`, enabled in production only.
- **Theming** — light/dark mode + multi-brand (Default Blue / Emerald), CSS variables, runtime PrimeNG theme swap.
- **Docker** — multi-stage Dockerfile (node 22 build → nginx 1.27 alpine), security headers, gzip, SPA fallback, API proxy.
- **DevOps** — ESLint + Prettier + Husky pre-commit, GitHub Actions CI (lint/test/build/docker), grouped Dependabot.

---

## Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — folder rationale, data-flow diagrams, layer rules
- [docs/STANDARDS.md](docs/STANDARDS.md) — coding standards (TS, Angular, signals, naming)
- [CONTRIBUTING.md](CONTRIBUTING.md) — setup, day-to-day, branching, CI, releasing
