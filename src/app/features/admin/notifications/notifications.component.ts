// src/app/features/admin/notifications/notifications.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs/operators';
import { NotificationService } from '../../../core/services/notification.service';
import { ToastService } from '../../../core/services/toast.service';
import { Notification } from '../../../shared/models/notification.model';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { ConfirmModalComponent } from '../../../shared/components/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-admin-notifications',
  standalone: true,
  imports: [CommonModule, SkeletonComponent, ConfirmModalComponent],
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.css']
})
export class AdminNotificationsComponent implements OnInit {

  private readonly notifService = inject(NotificationService);
  private readonly toast        = inject(ToastService);

  isLoading = true;
  error: string | null = null;
  notifications: Notification[] = [];
  filteredNotifications: Notification[] = [];
  unreadCount = 0;
  activeFilter = 'ALL';

  showClearConfirm = false;

  ngOnInit(): void { this.loadNotifications(); }

  loadNotifications(): void {
    this.isLoading = true;
    this.error = null;
    this.notifService.getNotifications().pipe(
      finalize(() => this.isLoading = false)
    ).subscribe({
      next: data => {
        this.notifications = data;
        this.unreadCount = data.filter(n => !n.read).length;
        this.applyFilter();
      },
      error: err => this.error = err?.message || 'Erreur de chargement.'
    });
  }

  setFilter(filter: string): void {
    this.activeFilter = filter;
    this.applyFilter();
  }

  private applyFilter(): void {
    if (this.activeFilter === 'ALL') {
      this.filteredNotifications = this.notifications;
    } else {
      this.filteredNotifications = this.notifications.filter(n => n.type === this.activeFilter);
    }
  }

  getFilterCount(type: string): number {
    return this.notifications.filter(n => n.type === type).length;
  }

  markRead(notif: Notification): void {
    if (notif.read) return;
    this.notifService.markAsRead(notif.id).subscribe({
      next: updated => {
        const idx = this.notifications.findIndex(n => n.id === notif.id);
        if (idx !== -1) {
          this.notifications[idx] = updated;
          this.applyFilter();
        }
        this.unreadCount = Math.max(0, this.unreadCount - 1);
      }
    });
  }

  markAllRead(): void {
    this.notifService.markAllAsRead().subscribe({
      next: () => {
        this.notifications = this.notifications.map(n => ({ ...n, read: true }));
        this.applyFilter();
        this.unreadCount = 0;
        this.toast.show('Toutes les notifications marquées comme lues.', 'success');
      }
    });
  }

  deleteNotif(id: string): void {
    this.notifService.deleteNotification(id).subscribe({
      next: () => {
        const n = this.notifications.find(n => n.id === id);
        if (n && !n.read) this.unreadCount = Math.max(0, this.unreadCount - 1);
        this.notifications = this.notifications.filter(n => n.id !== id);
        this.applyFilter();
      }
    });
  }

  clearAll(): void {
    this.notifService.deleteAllNotifications().subscribe({
      next: () => {
        this.notifications = [];
        this.filteredNotifications = [];
        this.unreadCount = 0;
        this.showClearConfirm = false;
        this.toast.show('Toutes les notifications supprimées.', 'success');
      }
    });
  }

  getTypeIcon(type: string): string {
    const m: Record<string, string> = { SUCCESS: '✅', WARNING: '⚠️', ERROR: '❌', INFO: 'ℹ️' };
    return m[type] ?? 'ℹ️';
  }

  getTypeBadge(type: string): string {
    const m: Record<string, string> = { SUCCESS: 'badge-success', WARNING: 'badge-warning', ERROR: 'badge-danger', INFO: 'badge-info' };
    return m[type] ?? 'badge-muted';
  }
}
