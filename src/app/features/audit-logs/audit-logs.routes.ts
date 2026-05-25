import { Routes } from '@angular/router';

export const auditLogsRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/audit-log-list/audit-log-list.component').then(
        (m) => m.AuditLogListComponent,
      ),
  },
];
