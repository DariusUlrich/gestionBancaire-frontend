// src/app/core/guards/role.guard.ts
import { inject } from '@angular/core';
import { CanActivateFn, Router, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * Guard de rôle — vérifie que l'utilisateur possède le rôle requis.
 * Usage dans les routes : canActivate: [roleGuard('ADMIN')]
 */
export const roleGuard = (requiredRole: 'ADMIN' | 'USER'): CanActivateFn => {
  return () => {
    const auth   = inject(AuthService);
    const router = inject(Router);

    if (!auth.isLoggedIn()) {
      router.navigate(['/login']);
      return false;
    }

    const role = auth.getRole();
    if (role === requiredRole || (requiredRole === 'ADMIN' && role === 'SUPER_ADMIN')) {
      return true;
    }

    // Redirection intelligente pour éviter les boucles d'accès refusé
    router.navigate([role === 'ADMIN' || role === 'SUPER_ADMIN' ? '/admin/dashboard' : '/client/dashboard']);
    return false;
  };
};
