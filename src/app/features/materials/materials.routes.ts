import { Routes } from '@angular/router';

export const materialsRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/material-list/material-list.component').then((m) => m.MaterialListComponent),
  },
];
