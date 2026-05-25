# Architecture

## Layering rules

```
┌──────────────────────────────────────────────────────────────────┐
│ features/      Smart, lazy-loaded. Orchestrate facades + UI.     │
├──────────────────────────────────────────────────────────────────┤
│ shared/        Pure presentational. No services beyond DI.       │
├──────────────────────────────────────────────────────────────────┤
│ layout/        Shell. Owns navigation chrome.                    │
├──────────────────────────────────────────────────────────────────┤
│ core/          Singletons: HTTP, auth, models, guards, services. │
└──────────────────────────────────────────────────────────────────┘
```

**Rule of imports:** a layer imports only from layers below it. Features may import shared, layout, core. Shared may only import core. Core depends on Angular and third-party libs only.

This rule is not enforced by tooling yet — when feature count grows past ~5 we'll add `eslint-plugin-boundaries` to enforce it mechanically.

## Why facade?

A facade is a thin service that:

1. **Owns the state.** State lives in `signal()` / `computed()` inside the facade.
2. **Orchestrates side-effects.** Toast on success, navigate on logout, persist tokens — all in the facade, not the component.
3. **Exposes a small public surface.** Read-only signals + intent methods. The underlying `*Service` (HTTP) is a private dependency.

Components stay dumb: they wire form inputs, call a method, and bind signals. Tests target the facade directly.

```
Component  ──▶  Facade  ──▶  Service (HTTP)  ──▶  Backend
   ▲             │                                    │
   └─ signals ───┘                                    │
                 ▲              storage               │
                 └── TokenStorageService ◀────────────┘
```

## Why signals over RxJS state?

- **Synchronous reads.** Templates call `user()` directly. No async pipe, no flicker.
- **Cheaper change detection.** Only signal-bound expressions are dirty-checked under OnPush.
- **Less surface area.** No `BehaviorSubject` + `asObservable()` ceremony.

RxJS still shines for streams (HTTP, router events, debounced inputs) — we use it there. Signals are for **state**.

## State boundaries

| Scope            | Where                              | Example                        |
| ---------------- | ---------------------------------- | ------------------------------ |
| Global / session | Facade with `providedIn: 'root'`   | `AuthFacade`                   |
| Per-feature      | Facade scoped to feature route     | (planned: `UsersFacade`)       |
| Component-local  | Local `signal()` inside component  | sidebar collapse, form state   |
| Persistent       | `StorageService` (localStorage)    | session, theme                 |

Features should not call HTTP services directly — always through their facade. This keeps testability and keeps cache/optimistic-update logic in one place.

## HTTP envelope handling

Backend wraps every response in `ApiResponse<T>`. `ApiService` unwraps:

```ts
http.get<ApiResponse<User>>(url).pipe(map(r => r.data));  // returns User
```

Errors come back as `ApiErrorResponse` in `HttpErrorResponse.error`. The `errorInterceptor` extracts `.message` and surfaces a toast unless the caller opts out via `SKIP_ERROR_TOAST`.

## Refresh token flow

```
                 ┌─ if /auth/* endpoint → bubble up
HTTP 401 ────────┤
                 │              ┌─ already refreshing? ──▶ wait on gate, retry with new token
                 └─ otherwise ──┤
                                └─ start refresh ──▶ AuthFacade.refresh()
                                                     │
                                                     ├─ success → publish new token, retry
                                                     └─ failure → clear session, redirect /auth/login
```

The single-flight guard is a `BehaviorSubject<string|null>` outside Angular's DI on purpose — it survives across requests without leaking subscriptions.

## RBAC enforcement points

```
            ┌── route guard (roleGuard reads data.roles)
            ├── nav config (sidebar filters items by roles)
            ├── *appHasRole (template-level gate)
            └── server (PreAuthorize) — source of truth
```

Client-side is UX only; the backend `@PreAuthorize` is what actually protects data. We mirror the same role names (`ROLE_ADMIN`, `ROLE_USER`) so navigation never offers what the API would refuse.

## Lazy loading & preloading

All features are lazy. Module preloading is set to `PreloadAllModules` because the bundle is small and snappy nav matters more than initial KB savings. Switch to `withPreloading(QuicklinkStrategy)` once the app is large enough to care.

## Testing strategy

- **Services / facades:** unit-tested with `TestBed.inject()`. Cheap and fast.
- **Components:** component tests focus on user-visible behavior — fire DOM events, assert rendered output.
- **HTTP:** mock with `HttpTestingController` against `ApiService`.

Karma + Jasmine is the default; we picked it over Jest to avoid the custom-builder maintenance tax in Angular 18+. Migrate later if/when Jest support stabilizes.

## File-naming conventions

| Concern             | Suffix              | Example                          |
| ------------------- | ------------------- | -------------------------------- |
| Smart component     | `*.component.ts`    | `dashboard.component.ts`         |
| Presentational      | `*.component.ts`    | `page-header.component.ts`       |
| Facade              | `*.facade.ts`       | `auth.facade.ts`                 |
| HTTP service        | `*.service.ts`      | `auth.service.ts`                |
| Guard               | `*.guard.ts`        | `auth.guard.ts`                  |
| Interceptor         | `*.interceptor.ts`  | `error.interceptor.ts`           |
| Directive           | `*.directive.ts`    | `has-role.directive.ts`          |
| Pipe                | `*.pipe.ts`         | `currency-symbol.pipe.ts`        |
| Model               | `*.model.ts`        | `user.model.ts`                  |
| Routes file         | `*.routes.ts`       | `auth.routes.ts`                 |

## Anti-patterns to avoid

- **Subscribing in templates with `async`** when a signal would do.
- **NgModules.** This project is fully standalone. Don't add `NgModule` shells.
- **Smart `shared/` components.** If it injects a facade, it doesn't belong in shared.
- **Direct HTTP from components.** Always go through a facade.
- **Long relative paths** (`../../../core/...`). Use `@core/*` aliases.
- **`any`.** ESLint warns; reviewers reject.
