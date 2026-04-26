// src/app/shared/components/skeleton/skeleton.component.ts
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-skeleton',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="skeleton-wrapper">
      <ng-container *ngIf="type === 'cards'">
        <div class="skeleton-grid">
          <div class="skeleton-card" *ngFor="let i of items">
            <div class="skeleton-line short"></div>
            <div class="skeleton-line tall"></div>
            <div class="skeleton-line medium"></div>
          </div>
        </div>
      </ng-container>

      <ng-container *ngIf="type === 'table'">
        <div class="skeleton-table">
          <div class="skeleton-row header"></div>
          <div class="skeleton-row" *ngFor="let i of items"></div>
        </div>
      </ng-container>

      <ng-container *ngIf="type === 'list'">
        <div class="skeleton-list">
          <div class="skeleton-list-item" *ngFor="let i of items">
            <div class="skeleton-avatar"></div>
            <div class="skeleton-lines">
              <div class="skeleton-line medium"></div>
              <div class="skeleton-line short"></div>
            </div>
          </div>
        </div>
      </ng-container>
    </div>
  `,
  styles: [`
    .skeleton-wrapper { padding: 8px 0; }

    /* Animation shimmer */
    .skeleton-line, .skeleton-card, .skeleton-row,
    .skeleton-avatar, .skeleton-list-item {
      background: linear-gradient(90deg,
        rgba(217,119,6,0.08) 25%,
        rgba(217,119,6,0.16) 50%,
        rgba(217,119,6,0.08) 75%);
      background-size: 200% 100%;
      animation: shimmer 1.4s infinite;
      border-radius: var(--radius-sm);
    }

    @keyframes shimmer {
      0%   { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }

    /* Cards */
    .skeleton-grid {
      display: grid;
      gap: 16px;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    }
    .skeleton-card {
      height: 120px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      background: var(--bg-white);
      border-radius: var(--radius-lg);
    }

    /* Lines */
    .skeleton-line {
      height: 14px;
      border-radius: 4px;
    }
    .skeleton-line.short  { width: 40%; }
    .skeleton-line.medium { width: 70%; }
    .skeleton-line.tall   { height: 28px; width: 60%; }

    /* Table */
    .skeleton-table { display: flex; flex-direction: column; gap: 8px; }
    .skeleton-row { height: 44px; border-radius: var(--radius-sm); }
    .skeleton-row.header { height: 36px; opacity: 0.5; }

    /* List */
    .skeleton-list { display: flex; flex-direction: column; gap: 12px; }
    .skeleton-list-item { display: flex; gap: 12px; align-items: center; background: none !important; animation: none !important; }
    .skeleton-avatar { width: 40px; height: 40px; border-radius: 50%; flex-shrink: 0; }
    .skeleton-lines { flex: 1; display: flex; flex-direction: column; gap: 6px; }
  `]
})
export class SkeletonComponent {
  @Input() type: 'cards' | 'table' | 'list' = 'table';
  @Input() count = 5;

  get items(): number[] {
    return Array.from({ length: this.count }, (_, i) => i);
  }
}
