// src/app/core/services/notification.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, finalize, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Notification } from '../../shared/models/notification.model';
import { ApiResponse } from '../../shared/models/api-response.model';
import { LoadingService } from './loading.service';

@Injectable({ providedIn: 'root' })
export class NotificationService {

  private readonly http = inject(HttpClient);
  private readonly loading = inject(LoadingService);
  private readonly apiUrl = environment.apiUrl;

  /** GET /api/notifications (admin) */
  getNotifications(): Observable<Notification[]> {
    this.loading.show();
    return this.http.get<ApiResponse<Notification[]>>(`${this.apiUrl}/notifications`).pipe(
      map(response => response.data),
      catchError(err => throwError(() => err)),
      finalize(() => this.loading.hide())
    );
  }

  /** GET /api/notifications/my (client) */
  getUserNotifications(): Observable<Notification[]> {
    this.loading.show();
    return this.http.get<ApiResponse<Notification[]>>(`${this.apiUrl}/notifications/my`).pipe(
      map(response => response.data),
      catchError(err => throwError(() => err)),
      finalize(() => this.loading.hide())
    );
  }

  /** GET /api/notifications/count/unread */
  getUnreadCount(): Observable<{ count: number }> {
    return this.http.get<ApiResponse<{ count: number }>>(`${this.apiUrl}/notifications/count/unread`).pipe(
      map(response => response.data),
      catchError(err => throwError(() => err))
    );
  }

  /** PUT /api/notifications/:id/read */
  markAsRead(id: string): Observable<Notification> {
    return this.http.put<ApiResponse<Notification>>(`${this.apiUrl}/notifications/${id}/read`, {}).pipe(
      map(response => response.data),
      catchError(err => throwError(() => err))
    );
  }

  /** PUT /api/notifications/read-all */
  markAllAsRead(): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/notifications/read-all`, {}).pipe(
      catchError(err => throwError(() => err))
    );
  }

  /** DELETE /api/notifications/:id */
  deleteNotification(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/notifications/${id}`).pipe(
      catchError(err => throwError(() => err))
    );
  }

  /** DELETE /api/notifications/all */
  deleteAllNotifications(): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/notifications/all`).pipe(
      catchError(err => throwError(() => err))
    );
  }
}
