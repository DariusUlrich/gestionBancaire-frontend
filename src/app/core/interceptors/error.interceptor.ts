// src/app/core/interceptors/error.interceptor.ts
import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { ToastService } from '../services/toast.service';
import { LoadingService } from '../services/loading.service';

/**
 * Intercepteur d'erreurs globales HTTP
 * Gère les codes 0, 400, 401, 403, 404, 500
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast   = inject(ToastService);
  const router  = inject(Router);
  const loading = inject(LoadingService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      // Toujours masquer le loader en cas d'erreur
      loading.hide();

      switch (error.status) {
        case 0:
          toast.show('Pas de connexion internet. Vérifiez votre réseau.', 'warning');
          break;

        case 400:
          toast.show(
            error.error?.message || 'Requête invalide. Vérifiez les données saisies.',
            'warning'
          );
          break;

        case 401:
          toast.show('Session expirée. Veuillez vous reconnecter.', 'error');
          localStorage.clear();
          router.navigate(['/login']);
          break;

        case 403:
          toast.show('Accès non autorisé. Vous n\'avez pas les droits nécessaires.', 'error');
          {
            const role = localStorage.getItem('role');
            if (role === 'ADMIN' || role === 'SUPER_ADMIN') {
              router.navigate(['/admin/dashboard']);
            } else if (role === 'USER') {
              router.navigate(['/client/dashboard']);
            }
          }
          break;

        case 404:
          toast.show('Ressource introuvable.', 'warning');
          break;

        case 500:
        default:
          toast.show('Erreur serveur. Veuillez réessayer dans quelques instants.', 'error');
          break;
      }

      return throwError(() => error);
    })
  );
};
