import { Routes } from '@angular/router';

export const pharmaCodesRoutes: Routes = [
  { path: '', loadComponent: () => import('./pages/allocation-list/allocation-list.component').then((m) => m.AllocationListComponent) },
];
