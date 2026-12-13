import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const AuthGuard: CanActivateFn = (route) => {
  const router = inject(Router);

  if (sessionStorage.getItem('adminAccess') === 'true') {
    return true;
  }

  if (route.queryParamMap.get('auth') === '1') {
    return true;
  }

  return router.createUrlTree(['/admin'], {
    queryParams: { auth: '1' },
  });
};
