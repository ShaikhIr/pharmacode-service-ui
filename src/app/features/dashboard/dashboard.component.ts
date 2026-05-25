import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { TranslateModule } from '@ngx-translate/core';
import { ChartData, ChartOptions } from 'chart.js';
import { AuthFacade } from '@core/auth/auth.facade';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { HasRoleDirective } from '@shared/directives/has-role.directive';
import { ChartComponent } from '@shared/components/chart/chart.component';
import { RoleName } from '@core/models/role.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    CardModule,
    TagModule,
    TranslateModule,
    PageHeaderComponent,
    HasRoleDirective,
    ChartComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent {
  private readonly auth = inject(AuthFacade);

  protected readonly user = this.auth.user;
  protected readonly displayName = this.auth.displayName;
  protected readonly roles = this.auth.roles;
  protected readonly adminRoles: RoleName[] = [RoleName.ADMIN];

  protected readonly stats = computed(() => [
    {
      labelKey: 'dashboard.stats.sessions',
      value: 1,
      icon: 'pi pi-bolt',
      tone: 'success' as const,
    },
    {
      labelKey: 'dashboard.stats.roles',
      value: this.roles().length,
      icon: 'pi pi-key',
      tone: 'info' as const,
    },
    {
      labelKey: 'dashboard.stats.status',
      value: this.user()?.enabled ? 'Active' : 'Disabled',
      icon: 'pi pi-shield',
      tone: this.user()?.enabled ? ('success' as const) : ('danger' as const),
    },
  ]);

  // Demo data — wire to /api/metrics later.
  protected readonly loginsChart: ChartData<'line'> = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Logins',
        data: [12, 19, 15, 22, 28, 9, 14],
        borderColor: '#1d4ed8',
        backgroundColor: 'rgba(29, 78, 216, 0.15)',
        tension: 0.3,
        fill: true,
      },
    ],
  };

  protected readonly rolesChart: ChartData<'doughnut'> = {
    labels: ['Admin', 'User'],
    datasets: [
      {
        data: [3, 47],
        backgroundColor: ['#f59e0b', '#1d4ed8'],
        borderWidth: 0,
      },
    ],
  };

  protected readonly chartOptions: ChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom' } },
  };
}
