// src/app/shared/components/toast/toast.component.ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService, ToastMessage } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container">
      <div *ngFor="let toast of toastService.toasts$ | async"
           class="toast toast--{{ toast.type }}"
           (click)="toastService.remove(toast.id)">
        <span class="toast__icon">{{ getIcon(toast.type) }}</span>
        <span class="toast__msg">{{ toast.message }}</span>
        <button class="toast__close">✕</button>
      </div>
    </div>
  `,
  styles: [`
    .toast-container {
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-width: 380px;
    }
    .toast {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 14px 18px;
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-md);
      cursor: pointer;
      animation: fadeIn 0.3s ease;
      color: #fff;
      font-size: 0.875rem;
      font-weight: 500;
    }
    .toast--success { background: var(--color-success); }
    .toast--error   { background: var(--color-danger); }
    .toast--warning { background: var(--color-warning); color: var(--text-dark); }
    .toast--info    { background: var(--color-info); }
    .toast__icon { font-size: 1.1rem; flex-shrink: 0; }
    .toast__msg  { flex: 1; }
    .toast__close { background: none; border: none; color: inherit; font-size: 0.9rem; cursor: pointer; opacity: 0.7; }
    .toast__close:hover { opacity: 1; }
    @media (max-width: 480px) {
      .toast-container { left: 12px; right: 12px; top: 12px; max-width: 100%; }
    }
  `]
})
export class ToastComponent {
  readonly toastService = inject(ToastService);

  getIcon(type: ToastMessage['type']): string {
    const icons: Record<ToastMessage['type'], string> = {
      success: '✅',
      error:   '❌',
      warning: '⚠️',
      info:    'ℹ️'
    };
    return icons[type];
  }
}
