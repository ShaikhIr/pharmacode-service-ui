import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  {
    path: 'auth',
    loadComponent: () =>
      import('@layout/auth-layout/auth-layout.component').then((m) => m.AuthLayoutComponent),
    loadChildren: () => import('@features/auth/auth.routes').then((m) => m.authRoutes),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('@layout/main-layout/main-layout.component').then((m) => m.MainLayoutComponent),
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('@features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
        data: { breadcrumb: 'Dashboard' },
      },
      {
        path: 'users',
        loadChildren: () => import('@features/users/users.routes').then((m) => m.userRoutes),
      },
      {
        path: 'plants',
        loadChildren: () => import('@features/plants/plants.routes').then((m) => m.plantsRoutes),
      },
      {
        path: 'company-codes',
        loadChildren: () =>
          import('@features/company-codes/company-codes.routes').then((m) => m.companyCodesRoutes),
      },
      {
        path: 'materials',
        loadChildren: () =>
          import('@features/materials/materials.routes').then((m) => m.materialsRoutes),
      },
      {
        path: 'pharma-code-groups',
        loadChildren: () =>
          import('@features/pharma-code-groups/pharma-code-groups.routes').then((m) => m.pharmaCodeGroupsRoutes),
      },
      {
        path: 'pharma-codes',
        loadChildren: () =>
          import('@features/pharma-codes/pharma-codes.routes').then((m) => m.pharmaCodesRoutes),
      },
      {
        path: 'audit-logs',
        loadChildren: () =>
          import('@features/audit-logs/audit-logs.routes').then((m) => m.auditLogsRoutes),
      },
    ],
  },
  {
    path: '**',
    loadComponent: () =>
      import('@features/not-found/not-found.component').then((m) => m.NotFoundComponent),
  },
];
