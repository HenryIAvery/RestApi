import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from '../services/auth';

// Se ejecuta después de authGuard: comprueba si el rol actual está en route.data['roles']
export const rolGuard: CanActivateFn = (route) => {
  const auth = inject(Auth);
  const router = inject(Router);

  const roles = (route.data['roles'] as string[] | undefined) ?? [];
  if (auth.tieneRol(...roles)) {
    return true;
  }

  return router.createUrlTree(['/sin-permiso']);
};
