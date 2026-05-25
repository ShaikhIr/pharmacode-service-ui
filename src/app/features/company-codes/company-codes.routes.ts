import { Routes } from '@angular/router';

export const companyCodesRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/company-code-list/company-code-list.component').then(
        (m) => m.CompanyCodeListComponent,
      ),
  },
];
