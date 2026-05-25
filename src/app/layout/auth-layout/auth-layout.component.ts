import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="auth-shell">
      <div class="brand">
        <i class="pi pi-prime"></i>
        <span>Pharmacode</span>
      </div>
      <div class="card-wrap">
        <router-outlet />
      </div>
      <p class="footnote">&copy; {{ year }} Pharmacode</p>
    </div>
  `,
  styles: [
    `
      .auth-shell {
        min-height: 100vh;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        background: linear-gradient(135deg, #1d4ed8 0%, #2563eb 50%, #0ea5e9 100%);
        padding: 1.5rem;
      }
      .brand {
        color: #fff;
        font-size: 1.4rem;
        font-weight: 700;
        letter-spacing: 0.5px;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin-bottom: 1.25rem;
        i {
          font-size: 1.8rem;
        }
      }
      .card-wrap {
        width: 100%;
        max-width: 420px;
        background: #fff;
        border-radius: var(--radius-lg);
        box-shadow: 0 12px 40px rgb(0 0 0 / 18%);
        padding: 2rem;
      }
      .footnote {
        color: rgb(255 255 255 / 75%);
        font-size: 0.8rem;
        margin-top: 1rem;
      }
    `,
  ],
})
export class AuthLayoutComponent {
  protected readonly year = new Date().getFullYear();
}
