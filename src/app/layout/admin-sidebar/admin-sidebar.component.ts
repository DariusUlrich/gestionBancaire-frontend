// src/app/layout/admin-sidebar/admin-sidebar.component.ts
import { Component, inject, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

interface NavItem {
  icon: string;
  label: string;
  route: string;
}

@Component({
  selector: 'app-admin-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin-sidebar.component.html',
  styleUrls: ['./admin-sidebar.component.css']
})
export class AdminSidebarComponent {
  @Input() collapsed = false;
  @Input() mobileOpen = false;
  @Output() closeMobile = new EventEmitter<void>();
  @Output() toggle = new EventEmitter<void>();

  private readonly auth = inject(AuthService);

  navItems: NavItem[] = [
    { icon: '📊', label: 'Tableau de bord', route: '/admin/dashboard' },
    { icon: '💸', label: 'Transactions',     route: '/admin/transactions' },
    { icon: '🏦', label: 'Comptes',          route: '/admin/accounts' },
    { icon: '👥', label: 'Utilisateurs',     route: '/admin/users' },
    { icon: '📈', label: 'Rapports',         route: '/admin/reports' },
    { icon: '🔔', label: 'Notifications',    route: '/admin/notifications' },
    { icon: '🔍', label: 'Audit Logs',       route: '/admin/audit' },
    { icon: '⚙️', label: 'Paramètres',      route: '/admin/settings' },
  ];

  toggleSidebar(): void {
    this.toggle.emit();
  }

  logout(): void {
    this.auth.logout();
  }
}
