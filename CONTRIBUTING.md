# Contributing

Thanks for jumping in. This doc covers how to set up, what's enforced, and how PRs flow.

## Setup

```bash
git clone <repo>
cd pharmacode-service-ui
npm install            # also installs Husky hooks via `prepare`
npm start              # http://localhost:4200, proxies /api → :8080
```

Backend runs on `:8080` (`pharmacode-service-api`). The dev server's [proxy.conf.json](proxy.conf.json) forwards `/api/*` so cookies, CORS, and refresh-token rotation behave like production.

## Day-to-day

```bash
npm start              # dev server with HMR
npm run lint           # ESLint over src/
npm run format         # Prettier write
npm run format:check   # Prettier check (CI does this)
npm test               # Karma + Jasmine in watch mode
npm run test:ci        # Headless single-shot run with coverage
npm run build          # dist/ (default = production)
npm run build:prod     # explicit production build
```

## Pre-commit hook

Husky runs `lint-staged` on every commit:
- `*.ts` / `*.html` — ESLint `--fix --max-warnings=0`, then Prettier
- `*.scss` / `*.json` / `*.md` — Prettier

If you see Husky doing nothing, you probably cloned without running `npm install`. Run it.

To bypass in a true emergency: `git commit --no-verify`. Don't make a habit of it; the hook stays out of the way for compliant code.

## Branching & commits

- **Branch from `main`.** Use a topical name: `feat/users-table`, `fix/refresh-loop`, `chore/upgrade-primeng`.
- **One concern per PR.** A "feature + drive-by refactor" PR is two PRs.
- **Commit prefix** mirrors the conventional-commits subset our Dependabot uses:
  - `feat:` user-facing change
  - `fix:` bug fix
  - `refactor:` no behavior change
  - `chore:` tooling, deps, config
  - `test:` tests only
  - `docs:` docs only
  - `ci:` CI config
- **Keep messages tight.** Subject explains what changed; body explains *why* if non-obvious.

## What CI runs

Every push and PR runs [`.github/workflows/ci.yml`](.github/workflows/ci.yml):
1. `npm ci`
2. `npm run lint`
3. `npm run format:check`
4. `npm run test:ci` (with coverage)
5. `npm run build:prod`

A push to `main` additionally builds (no push) the Docker image to validate the multi-stage Dockerfile.

PRs are merged when CI is green and one reviewer approves. No merging your own PR.

## Architecture rules

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/STANDARDS.md](docs/STANDARDS.md). Highlights:

- **Layer imports go one way:** `features/` → `shared/` → `layout/` → `core/`. Don't reach across.
- **Components don't call HTTP.** Always go through a `*Facade`.
- **Signals own state. RxJS owns streams.** Don't pipe through a `BehaviorSubject` when a signal will do.
- **No NgModules.** Standalone everywhere.
- **OnPush is the default.** Don't downgrade it.
- **Path aliases only:** `@core/*`, `@shared/*`, `@layout/*`, `@features/*`, `@config/*`, `@env/*`, `@testing/*`. No `../../../` spaghetti.

## Tests

- **Services and facades:** unit-tested with `TestBed.inject()`.
- **Components:** focus on user-visible behavior — fire DOM events, assert rendered output.
- **HTTP:** mock with `HttpTestingController` against `ApiService`.
- **Translations in tests:** use `provideTranslateStub()` from [`@testing/translate-stub`](src/app/testing/translate-stub.ts) — don't wire `TranslateModule.forRoot` in every spec.

A failing test is a blocker. If a flake bites you, fix the root cause; don't `xit` it. If it's truly someone else's flake, open an issue and tag the area owner.

## Adding a feature

1. Create a folder under `src/app/features/<feature>/`.
2. Lazy-load it in [`app.routes.ts`](src/app/app.routes.ts) via `loadChildren`.
3. Add a `<feature>.facade.ts` for state + side-effects; a `<feature>.service.ts` for HTTP.
4. Add menu entry in [`navigation.config.ts`](src/app/config/navigation.config.ts) with the right `roles` if access is gated.
5. Add translation keys to both `en.json` and `fr.json` — missing keys render as the raw key in production.

## Adding a translation

1. Add the key in `src/assets/i18n/en.json` and `src/assets/i18n/fr.json`.
2. Use `{{ 'your.key' | translate }}` in templates or `t.instant('your.key')` in TS.
3. For interpolation: `'foo.greeting' | translate: { name: user.name }`.
4. **Both files must have every key.** A missing translation renders as the raw key — ugly and an immediate review reject.

## Releasing

The Docker image is built on every merge to `main`. Tagged releases (vX.Y.Z) push to the registry — that workflow lives in the infra repo, not here.

## Getting unstuck

- `npm run lint` shouts at you — look at the rule, fix the cause.
- Husky says "command not found" on commit — re-run `npm install`.
- Dev server proxy returns 502 — backend isn't on `:8080`.
- Tests pass locally, fail in CI — likely date/locale; CI is `en-US` on UTC. Use ISO strings.
- Theme assets 404 in dev — check `angular.json` `assets` array and restart the dev server (it doesn't watch its own config).
