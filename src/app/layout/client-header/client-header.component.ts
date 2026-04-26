// src/app/layout/client-header/client-header.component.ts
import { Component, inject, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NotificationService } from '../../core/services/notification.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-client-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <header class="client-header">
      <button class="hamburger" (click)="toggleSidebar.emit()">☰</button>

      <div class="header-brand">
        <span class="brand-icon">🏜️</span>
        <span class="brand-name hide-mobile">ENNEDI BANK</span>
      </div>

      <div class="header-actions">
        <a routerLink="/client/notifications" class="header-btn">
          <span>🔔</span>
          <span class="badge-dot" *ngIf="unreadCount > 0">{{ unreadCount }}</span>
        </a>
        <a routerLink="/client/profile" class="header-btn">
          <div class="avatar-circle">C</div>
        </a>
      </div>
    </header>
  `,
  styles: [`
    .client-header {
      height: var(--header-height);
      background: var(--bg-white);
      border-bottom: 1px solid rgba(217,119,6,0.1);
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 0 20px;
      position: sticky;
      top: 0;
      z-index: 50;
      box-shadow: var(--shadow-sm);
    }
    .hamburger {
      width: 38px; height: 38px;
      border-radius: var(--radius-sm);
      display: flex; align-items: center; justify-content: center;
      font-size: 1.1rem;
      color: var(--text-muted);
      background: rgba(217,119,6,0.06);
      border: none; cursor: pointer;
      transition: var(--transition);
    }
    .hamburger:hover { background: rgba(217,119,6,0.15); color: var(--primary-desert); }
    .header-brand {
      display: flex; align-items: center; gap: 8px;
      font-weight: 800; color: var(--primary-desert); font-size: 0.95rem;
    }
    .brand-icon { font-size: 1.4rem; }
    .header-actions { margin-left: auto; display: flex; align-items: center; gap: 8px; }
    .header-btn {
      position: relative; width: 38px; height: 38px;
      border-radius: var(--radius-sm);
      display: flex; align-items: center; justify-content: center;
      color: var(--text-muted); background: rgba(217,119,6,0.06);
      transition: var(--transition); text-decoration: none; font-size: 1.1rem;
    }
    .header-btn:hover { background: rgba(217,119,6,0.15); color: var(--primary-desert); }
    .badge-dot {
      position: absolute; top: 4px; right: 4px;
      background: var(--color-danger); color: #fff;
      font-size: 0.6rem; font-weight: 700;
      min-width: 16px; height: 16px; border-radius: 8px;
      display: flex; align-items: center; justify-content: center; padding: 0 3px;
    }
    .avatar-circle {
      width: 30px; height: 30px; border-radius: 50%;
      background: linear-gradient(135deg, var(--primary-desert), var(--secondary-desert));
      color: #fff; display: flex; align-items: center; justify-content: center;
      font-weight: 700; font-size: 0.8rem;
    }
    @media (min-width: 1024px) { .hamburger { display: none; } }
  `]
})
export class ClientHeaderComponent implements OnInit {
  @Output() toggleSidebar = new EventEmitter<void>();

  private readonly notifService = inject(NotificationService);
  unreadCount = 0;

  ngOnInit(): void {
    this.notifService.getUnreadCount().subscribe({
      next: res => this.unreadCount = res.count,
      error: () => this.unreadCount = 0
    });
  }
}
