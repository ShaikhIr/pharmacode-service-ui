import { Routes } from '@angular/router';

export const pharmaCodeGroupsRoutes: Routes = [
  { path: '', loadComponent: () => import('./pages/group-list/group-list.component').then((m) => m.GroupListComponent) },
];
