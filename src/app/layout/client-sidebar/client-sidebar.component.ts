// src/app/layout/client-sidebar/client-sidebar.component.ts
import { Component, inject, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

interface NavItem {
  icon: string;
  label: string;
  route: string;
}

@Component({
  selector: 'app-client-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './client-sidebar.component.html',
  styleUrls: ['./client-sidebar.component.css']
})
export class ClientSidebarComponent {
  @Input() mobileOpen = false;
  @Output() closeMobile = new EventEmitter<void>();

  private readonly auth = inject(AuthService);

  navItems: NavItem[] = [
    { icon: '🏠', label: 'Tableau de bord', route: '/client/dashboard' },
    { icon: '🏦', label: 'Mes comptes',      route: '/client/accounts' },
    { icon: '💸', label: 'Virement',         route: '/client/transfer' },
    { icon: '📄', label: 'Transactions',     route: '/client/transactions' },
    { icon: '🔔', label: 'Notifications',    route: '/client/notifications' },
    { icon: '👤', label: 'Profil',           route: '/client/profile' },
  ];

  logout(): void {
    this.auth.logout();
  }
}
