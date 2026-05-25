import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ThemeService } from '@core/services/theme.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ToastModule, ConfirmDialogModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p-toast position="top-right" />
    <p-confirmDialog acceptIcon="pi pi-check" rejectIcon="pi pi-times" />
    <router-outlet />
  `,
})
export class AppComponent {
  // Theme service is constructed eagerly so the persisted/system theme
  // is applied to <body> before the first route renders.
  protected readonly theme = inject(ThemeService);
}
