// src/app/shared/components/confirm-modal/confirm-modal.component.ts
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="modal-backdrop" (click)="onCancel()">
      <div class="modal-box" (click)="$event.stopPropagation()">
        <div class="modal-icon" [class]="'icon--' + type">{{ getIcon() }}</div>
        <h3 class="modal-title">{{ title }}</h3>
        <p class="modal-message">{{ message }}</p>
        <div class="modal-actions">
          <button class="btn btn-outline" (click)="onCancel()">Annuler</button>
          <button class="btn" [class]="type === 'danger' ? 'btn-danger' : 'btn-primary'"
                  (click)="onConfirm()">
            {{ confirmLabel }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.55);
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      backdrop-filter: blur(4px);
      animation: fadeIn 0.2s ease;
    }
    .modal-box {
      background: var(--bg-white);
      border-radius: var(--radius-lg);
      padding: 32px;
      max-width: 420px;
      width: 100%;
      text-align: center;
      box-shadow: var(--shadow-lg);
      animation: fadeIn 0.25s ease;
    }
    .modal-icon {
      font-size: 3rem;
      margin-bottom: 16px;
    }
    .modal-title {
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--text-dark);
      margin-bottom: 10px;
    }
    .modal-message {
      color: var(--text-muted);
      font-size: 0.9rem;
      margin-bottom: 24px;
      line-height: 1.6;
    }
    .modal-actions {
      display: flex;
      gap: 12px;
      justify-content: center;
    }
  `]
})
export class ConfirmModalComponent {
  @Input() title = 'Confirmation';
  @Input() message = 'Êtes-vous sûr de vouloir effectuer cette action ?';
  @Input() confirmLabel = 'Confirmer';
  @Input() type: 'danger' | 'primary' = 'danger';

  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  onConfirm(): void { this.confirmed.emit(); }
  onCancel(): void  { this.cancelled.emit(); }

  getIcon(): string {
    return this.type === 'danger' ? '⚠️' : '❓';
  }
}
