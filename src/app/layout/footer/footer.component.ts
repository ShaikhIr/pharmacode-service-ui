import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="footer">
      <span>&copy; {{ year }} Pharmacode &middot; v0.1.0</span>
    </footer>
  `,
  styles: [
    `
      .footer {
        text-align: center;
        padding: 0.75rem 1rem;
        font-size: 0.8rem;
        color: var(--app-muted);
        border-top: 1px solid var(--app-topbar-border);
      }
    `,
  ],
})
export class FooterComponent {
  protected readonly year = new Date().getFullYear();
}
