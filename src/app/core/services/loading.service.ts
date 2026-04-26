// src/app/core/services/loading.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * Service de gestion du loader global
 */
@Injectable({ providedIn: 'root' })
export class LoadingService {

  private _isLoading$ = new BehaviorSubject<boolean>(false);

  /** Observable public du statut de chargement */
  get isLoading$(): Observable<boolean> {
    return this._isLoading$.asObservable();
  }

  /** Afficher le loader */
  show(): void {
    this._isLoading$.next(true);
  }

  /** Masquer le loader */
  hide(): void {
    this._isLoading$.next(false);
  }
}
