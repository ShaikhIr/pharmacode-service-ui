# Coding standards

Short, practical rules. Follow them; deviate only with a comment explaining why.

## TypeScript

- **Strict on.** No implicit `any`. Don't suppress with `any` — model the type properly or use `unknown` and narrow.
- **Discriminated unions** over optional fields when state is mutually exclusive.
- **`readonly`** on signal fields, on every facade-exposed property, and on injected services.
- **`as const`** for fixed lists (e.g. `RoleName`) so consumers get literal types.
- **No barrel files** at folder roots. They wreck tree-shaking and circular-dep diagnosis.

## Angular

- **Standalone everywhere.** No `NgModule`.
- **Signals for state. RxJS for streams.** Don't pipe through `BehaviorSubject` when a signal will do.
- **`inject()` over constructor injection** in modern code. Easier to refactor and reorder.
- **OnPush by default.** It's the schematic default — don't downgrade it.
- **`input()` / `output()` signal APIs** for new components. Keep `@Input` only when interop with reactive forms requires it.
- **Lazy-load every feature.** `loadComponent` / `loadChildren`.

## State (signals + facade)

- The facade owns the state. Components own form state and ephemeral UI flags only.
- Expose state as `Signal<T>` (read) + intent methods (write). Never expose the underlying `WritableSignal`.
- Side-effects (toast, navigate, persist) live in the facade method, not the component subscribe block.

```ts
// good
class UsersFacade {
  private readonly _users = signal<User[]>([]);
  readonly users = this._users.asReadonly();
  load() { /* fetch + set */ }
}

// bad — leaks the writable handle, mixes side-effects
class UsersFacade {
  users = signal<User[]>([]);
}
```

## HTTP

- Don't call `HttpClient` from components. Go through a feature `*Service` and a `*Facade`.
- Don't subscribe and not unsubscribe. Use `takeUntilDestroyed()` if you must subscribe in a component.
- Use `HttpContext` tokens to opt out of cross-cutting interceptors — never write per-call retry/auth logic.

## Forms

- **Reactive forms only.** Template-driven forms don't scale.
- Use `FormBuilder.nonNullable.group()` so controls are non-null by default.
- Validators are reusable functions in `shared/validators/` — never inline regex inside a component.
- Surface validation errors through a single component (`shared/components/field-error`) once Phase 2 is in.

## Templates

- New control flow only: `@if`, `@for`, `@switch`. No `*ngIf`.
- Keep templates thin — derive in `computed()`, not in template expressions.
- `track` keys on every `@for`. Use a stable id, not `$index`.
- Accessibility: every interactive element has a label; icons in buttons get `aria-label`.

## Styles

- Component styles are scoped — don't add global rules from inside a component.
- Use CSS variables from `src/app/themes/_tokens.scss`. No hard-coded hex in component SCSS.
- Avoid deep selectors (`::ng-deep`) except for PrimeNG style overrides — and isolate those to a single override file.

## Naming

| Thing            | Rule                                                            | Example                       |
| ---------------- | --------------------------------------------------------------- | ----------------------------- |
| File             | kebab-case + concern suffix                                     | `auth.facade.ts`              |
| Class            | PascalCase + concern suffix                                     | `AuthFacade`                  |
| Selector         | `app-` prefix, kebab-case                                       | `app-page-header`             |
| Directive        | `app` prefix, camelCase                                         | `appHasRole`                  |
| Signal field     | noun, no `$` suffix                                             | `users`, not `users$`         |
| Observable field | noun + `$`                                                      | `users$`                      |
| Boolean          | `is*` / `has*` / `can*`                                         | `isLoading`, `canEdit`        |

## Comments

Default to none. Add a comment only when the *why* is non-obvious — a workaround, a non-trivial invariant, or something a reader would otherwise assume is wrong.

```ts
// Theme service is constructed eagerly so the persisted theme is applied
// to <body> before the first route renders, avoiding a light→dark flash.
protected readonly theme = inject(ThemeService);
```

Code that says *what* is redundant. Rename the symbol instead.
