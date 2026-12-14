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
    path: 'auth/login',
    loadComponent: () => import('./page/login/login').then((module) => module.Login),
  },
  {
    path: 'auth/register',
    loadComponent: () => import('./page/register/register').then((module) => module.Register),
  },
  {
    path: 'error',
    component: Error,
  },
  {
    path: '**',
    component: Error,
  },
];
