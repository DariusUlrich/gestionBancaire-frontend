// src/app/shared/components/loader/loader.component.ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoadingService } from '../../../core/services/loading.service';

@Component({
  selector: 'app-loader',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="loader-overlay" *ngIf="loading.isLoading$ | async">
      <div class="loader-spinner">
        <div class="spinner"></div>
        <p>Chargement...</p>
      </div>
    </div>
  `,
  styles: [`
    .loader-overlay {
      position: fixed;
      inset: 0;
      background: rgba(255,247,237,0.85);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9998;
      backdrop-filter: blur(2px);
    }
    .loader-spinner {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
    }
    .spinner {
      width: 48px;
      height: 48px;
      border: 4px solid rgba(217,119,6,0.2);
      border-top-color: var(--primary-desert);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    .loader-spinner p {
      font-size: 0.875rem;
      color: var(--text-muted);
      font-weight: 500;
    }
  `]
})
export class LoaderComponent {
  readonly loading = inject(LoadingService);
}
