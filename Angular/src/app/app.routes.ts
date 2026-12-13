import { Routes } from '@angular/router';

import { Error } from './page/error/error';
import { AuthGuard } from './shared/services/auth.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'scan',
  },
  {
    path: 'scan',
    loadComponent: () => import('./page/scan/scan').then((module) => module.Scan),
  },
  {
    path: 'admin',
    canActivate: [AuthGuard],
    loadComponent: () => import('./page/admin/admin').then((module) => module.Admin),
  },
  {
    path: '**',
    component: Error,
  },
];
