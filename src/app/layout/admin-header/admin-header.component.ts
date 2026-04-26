// src/app/layout/admin-header/admin-header.component.ts
import { Component, inject, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subscription, timer } from 'rxjs';
import { NavigationService, PageConfig } from '../../core/services/navigation.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { User } from '../../shared/models/user.model';

@Component({
  selector: 'app-admin-header',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './admin-header.component.html',
  styleUrls: ['./admin-header.component.css']
})
export class AdminHeaderComponent implements OnInit, OnDestroy {
  @Input() sidebarCollapsed = false;
  @Output() toggleSidebar = new EventEmitter<void>();
  @Output() toggleMobileSidebar = new EventEmitter<void>();

  private readonly navService = inject(NavigationService);
  private readonly authService = inject(AuthService);
  private readonly notifService = inject(NotificationService);

  page: PageConfig = this.navService.getCurrentConfig();
  showText = true;

  searchQuery = '';
  user: User | null = null;
  unreadCount = 0;
  profileOpen = false;

  private sub: Subscription | null = null;

  ngOnInit(): void {
    const initial = this.navService.getCurrentConfig();
    if (initial) {
      this.page = initial;
    }

    this.sub = this.navService.page$.subscribe(cfg => {
      this.crossfadeTo(cfg);
    });

    this.loadUser();
    this.loadUnreadCount();
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  private crossfadeTo(cfg: PageConfig): void {
    this.showText = false;
    const t = timer(160).subscribe(() => {
      this.page = cfg;
      this.showText = true;
      t.unsubscribe();
    });
  }

  loadUser(): void {
    if (!this.authService.isLoggedIn()) {
      return;
    }
    this.authService.getCurrentUser().subscribe({
      next: u => this.user = u,
      error: () => {
        const email = localStorage.getItem('email') || '';
        this.user = {
          id: localStorage.getItem('userId') || '',
          firstName: email.split('@')[0] || 'Utilisateur',
          lastName: '',
          email: email,
          phone: '',
          address: '',
          birthDate: '',
          role: this.authService.getRole() || 'USER',
          status: 'ACTIVE',
          avatar: null,
          createdAt: ''
        };
      }
    });
  }

  loadUnreadCount(): void {
    this.notifService.getUnreadCount().subscribe({
      next: res => this.unreadCount = res.count,
      error: () => this.unreadCount = 0
    });
  }

  onSearch(): void {
    console.log('Recherche:', this.searchQuery);
  }

  logout(): void {
    this.authService.logout();
  }

  toggleProfile(): void {
    this.profileOpen = !this.profileOpen;
  }

  get notifLink(): string {
    return this.user?.role === 'ADMIN' ? '/admin/notifications' : '/client/notifications';
  }

  get settingsLink(): string {
    return this.user?.role === 'ADMIN' ? '/admin/settings' : '/client/profile';
  }

  get userInitials(): string {
    if (!this.user) return '?';
    const firstName = (this.user.firstName ?? '').trim();
    const lastName = (this.user.lastName ?? '').trim();
    const first = firstName ? firstName.charAt(0).toUpperCase() : '';
    const last = lastName ? lastName.charAt(0).toUpperCase() : '';
    const initials = `${first}${last}`.trim();
    if (initials) return initials;
    const email = (this.user.email ?? '').trim();
    return email ? email.charAt(0).toUpperCase() : '?';
  }

  get userDisplayName(): string {
    if (!this.user) return 'Utilisateur';
    const firstName = (this.user.firstName ?? '').trim();
    const lastName = (this.user.lastName ?? '').trim();
    const full = `${firstName} ${lastName}`.trim();
    return full || this.user.email || 'Utilisateur';
  }

  get userEmail(): string {
    return this.user?.email || '';
  }

  get bgStyle(): { [key: string]: string } {
    return {
      'background-image': `url('${this.page.bgImage}')`,
      'background-size': 'cover',
      'background-position': 'center',
      'background-repeat': 'no-repeat'
    };
  }
}
