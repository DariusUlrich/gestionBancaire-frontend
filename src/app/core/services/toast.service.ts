// src/app/core/services/toast.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
}

/**
 * Service de notifications toast
 */
@Injectable({ providedIn: 'root' })
export class ToastService {

  private _toasts$ = new BehaviorSubject<ToastMessage[]>([]);
  toasts$ = this._toasts$.asObservable();

  show(message: string, type: ToastMessage['type'] = 'info', duration = 4000): void {
    const toast: ToastMessage = {
      id: Date.now().toString(),
      message,
      type,
      duration
    };

    const current = this._toasts$.getValue();
    this._toasts$.next([...current, toast]);

    setTimeout(() => this.remove(toast.id), duration);
  }

  remove(id: string): void {
    const current = this._toasts$.getValue();
    this._toasts$.next(current.filter(t => t.id !== id));
  }
}
