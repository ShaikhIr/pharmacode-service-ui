import { Routes } from '@angular/router';
import { roleGuard } from '@core/guards/role.guard';
import { RoleName } from '@core/models/role.model';

export const userRoutes: Routes = [
  {
    path: '',
    canActivate: [roleGuard],
    data: { roles: [RoleName.ADMIN], breadcrumb: 'Users' },
    loadComponent: () =>
      import('./pages/user-list/user-list.component').then((m) => m.UserListComponent),
  },
];
