// src/app/core/interceptors/jwt.interceptor.ts
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

/** Routes publiques ne nécessitant pas de token */
const PUBLIC_URLS = ['/auth/login', '/auth/register'];

/**
 * Intercepteur JWT — ajoute le header Authorization sur toutes
 * les requêtes sauf les routes publiques.
 */
export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const token = auth.getToken();

  // Ne pas ajouter le token sur les routes publiques
  const isPublic = PUBLIC_URLS.some(url => req.url.includes(url));

  if (token && !isPublic) {
    const cloned = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
    return next(cloned);
  }

  return next(req);
};
