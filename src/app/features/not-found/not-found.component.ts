import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink, ButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="wrap">
      <h1>404</h1>
      <p>The page you are looking for does not exist.</p>
      <a pButton routerLink="/dashboard" icon="pi pi-home" label="Back to dashboard"></a>
    </div>
  `,
  styles: [
    `
      .wrap {
        min-height: 70vh;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 1rem;
      }
      h1 {
        font-size: 4rem;
        margin: 0;
        color: var(--app-sidebar-active);
      }
      p {
        color: var(--app-muted);
      }
    `,
  ],
})
export class NotFoundComponent {}
