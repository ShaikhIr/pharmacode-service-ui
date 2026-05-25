import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

interface Crumb {
  label: string;
  url: string;
}

@Component({
  selector: 'app-breadcrumbs',
  standalone: true,
  imports: [CommonModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav aria-label="Breadcrumb" class="breadcrumbs">
      <ol>
        <li>
          <a routerLink="/dashboard">Home</a>
        </li>
        @for (c of crumbs(); track c.url; let last = $last) {
          <li aria-hidden="true" class="sep">/</li>
          <li [attr.aria-current]="last ? 'page' : null">
            @if (last) {
              <span>{{ c.label }}</span>
            } @else {
              <a [routerLink]="c.url">{{ c.label }}</a>
            }
          </li>
        }
      </ol>
    </nav>
  `,
  styles: [
    `
      .breadcrumbs ol {
        display: flex;
        gap: 0.4rem;
        list-style: none;
        margin: 0;
        padding: 0;
        font-size: 0.9rem;
        color: var(--app-muted);
        align-items: center;
      }
      .breadcrumbs a {
        color: var(--app-muted);
      }
      .breadcrumbs .sep {
        color: var(--app-muted);
      }
      .breadcrumbs li[aria-current='page'] {
        color: var(--app-text);
        font-weight: 500;
      }
    `,
  ],
})
export class BreadcrumbsComponent {
  private readonly router = inject(Router);
  private readonly root = inject(ActivatedRoute);
  protected readonly crumbs = signal<Crumb[]>([]);

  constructor() {
    this.refresh();
    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.refresh());
  }

  private refresh(): void {
    this.crumbs.set(this.build(this.root.root, '', []));
  }

  private build(route: ActivatedRoute, url: string, acc: Crumb[]): Crumb[] {
    const children = route.children;
    if (!children.length) return acc;

    for (const child of children) {
      const segment = child.snapshot?.url?.map((u) => u.path).join('/') || '';
      const next = segment ? `${url}/${segment}` : url;
      const label = child.snapshot?.data?.['breadcrumb'] as string | undefined;
      if (label) acc.push({ label, url: next });
      return this.build(child, next, acc);
    }
    return acc;
  }
}

