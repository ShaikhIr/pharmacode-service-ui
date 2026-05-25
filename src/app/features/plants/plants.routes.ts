import { Routes } from '@angular/router';

export const plantsRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/plant-list/plant-list.component').then((m) => m.PlantListComponent),
  },
];
