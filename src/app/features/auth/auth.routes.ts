import { Routes } from '@angular/router';
import { publicGuard } from '@core/guards/public.guard';

export const authRoutes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  {
    path: 'login',
    canActivate: [publicGuard],
    loadComponent: () => import('./login/login.component').then((m) => m.LoginComponent),
    data: { title: 'Sign in' },
  },
  {
    path: 'register',
    canActivate: [publicGuard],
    loadComponent: () => import('./register/register.component').then((m) => m.RegisterComponent),
    data: { title: 'Create account' },
  },
];
