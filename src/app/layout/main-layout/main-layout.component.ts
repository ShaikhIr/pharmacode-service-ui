import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { ProgressBarModule } from 'primeng/progressbar';
import { LoadingService } from '@core/services/loading.service';
import { SidebarComponent } from '@layout/sidebar/sidebar.component';
import { TopbarComponent } from '@layout/topbar/topbar.component';
import { FooterComponent } from '@layout/footer/footer.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    ProgressBarModule,
    SidebarComponent,
    TopbarComponent,
    FooterComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="layout" [class.collapsed]="collapsed()">
      <app-sidebar [collapsed]="collapsed()" />
      <div class="layout-content">
        <app-topbar (toggleSidebar)="onToggleSidebar()" />
        @if (loading.isLoading()) {
          <p-progressBar mode="indeterminate" styleClass="top-loader" [style]="{ height: '2px' }" />
        }
        <main class="content">
          <router-outlet />
        </main>
        <app-footer />
      </div>
    </div>
  `,
  styles: [
    `
      .layout {
        display: flex;
        min-height: 100vh;
        background: var(--app-bg);
      }
      .layout-content {
        flex: 1;
        display: flex;
        flex-direction: column;
        min-width: 0;
      }
      .content {
        flex: 1;
        padding: 1.25rem;
      }
      ::ng-deep .top-loader .p-progressbar-value {
        background: var(--app-sidebar-active);
      }
    `,
  ],
})
export class MainLayoutComponent {
  protected readonly loading = inject(LoadingService);
  protected readonly collapsed = signal(false);

  protected onToggleSidebar(): void {
    this.collapsed.update((v) => !v);
  }
}
