// src/app/layout/bottom-nav/bottom-nav.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-bottom-nav',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="bottom-nav">
      <a routerLink="/client/dashboard"     routerLinkActive="active" class="bottom-nav__item">
        <span class="bottom-nav__icon">🏠</span>
        <span class="bottom-nav__label">Accueil</span>
      </a>
      <a routerLink="/client/accounts"      routerLinkActive="active" class="bottom-nav__item">
        <span class="bottom-nav__icon">🏦</span>
        <span class="bottom-nav__label">Comptes</span>
      </a>
      <a routerLink="/client/transfer"      routerLinkActive="active" class="bottom-nav__item bottom-nav__item--center">
        <span class="bottom-nav__icon center-icon">💸</span>
      </a>
      <a routerLink="/client/transactions"  routerLinkActive="active" class="bottom-nav__item">
        <span class="bottom-nav__icon">📄</span>
        <span class="bottom-nav__label">Historique</span>
      </a>
      <a routerLink="/client/profile"       routerLinkActive="active" class="bottom-nav__item">
        <span class="bottom-nav__icon">👤</span>
        <span class="bottom-nav__label">Profil</span>
      </a>
    </nav>
  `,
  styles: [`
    .bottom-nav {
      display: none;
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      background: var(--bg-white);
      border-top: 1px solid rgba(217,119,6,0.12);
      height: 64px;
      z-index: 100;
      box-shadow: 0 -4px 12px rgba(0,0,0,0.08);
      justify-content: space-around;
      align-items: center;
      padding: 0 8px;
    }
    .bottom-nav__item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 3px;
      color: var(--text-muted);
      text-decoration: none;
      font-size: 0.65rem;
      font-weight: 500;
      padding: 6px 12px;
      border-radius: var(--radius-sm);
      transition: var(--transition);
      flex: 1;
    }
    .bottom-nav__item.active {
      color: var(--primary-desert);
    }
    .bottom-nav__icon { font-size: 1.3rem; }
    .bottom-nav__item--center {
      position: relative;
      top: -14px;
    }
    .center-icon {
      background: linear-gradient(135deg, var(--primary-desert), var(--secondary-desert));
      border-radius: 50%;
      width: 52px;
      height: 52px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
      box-shadow: 0 4px 16px rgba(217,119,6,0.4);
    }
    @media (max-width: 1023px) {
      .bottom-nav { display: flex; }
    }
  `]
})
export class BottomNavComponent {}
