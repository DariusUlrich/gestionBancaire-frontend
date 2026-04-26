// src/app/core/services/user.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, finalize, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
  User, CreateUserRequest, UpdateProfileRequest, ChangePasswordRequest
} from '../../shared/models/user.model';
import { ApiResponse, PageResponse } from '../../shared/models/api-response.model';
import { LoadingService } from './loading.service';

@Injectable({ providedIn: 'root' })
export class UserService {

  private readonly http = inject(HttpClient);
  private readonly loading = inject(LoadingService);
  private readonly apiUrl = environment.apiUrl;

  /** GET /api/users */
  getAllUsers(page = 0, size = 10, filters?: Record<string, string>): Observable<PageResponse<User>> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (filters) {
      Object.entries(filters).forEach(([k, v]) => { if (v) params = params.set(k, v); });
    }
    this.loading.show();
    return this.http.get<ApiResponse<PageResponse<User>>>(`${this.apiUrl}/users`, { params }).pipe(
      map(response => response.data),
      catchError(err => throwError(() => err)),
      finalize(() => this.loading.hide())
    );
  }

  /** GET /api/users/:id */
  getUserById(id: string): Observable<User> {
    return this.http.get<ApiResponse<User>>(`${this.apiUrl}/users/${id}`).pipe(
      map(response => response.data),
      catchError(err => throwError(() => err))
    );
  }

  /** GET /api/users/profile */
  getProfile(): Observable<User> {
    this.loading.show();
    return this.http.get<ApiResponse<User>>(`${this.apiUrl}/users/profile`).pipe(
      map(response => response.data),
      catchError(err => throwError(() => err)),
      finalize(() => this.loading.hide())
    );
  }

  /** POST /api/users */
  createUser(data: CreateUserRequest): Observable<User> {
    this.loading.show();
    return this.http.post<ApiResponse<User>>(`${this.apiUrl}/users`, data).pipe(
      map(response => response.data),
      catchError(err => throwError(() => err)),
      finalize(() => this.loading.hide())
    );
  }

  /** PUT /api/users/:id */
  updateUser(id: string, data: Partial<User>): Observable<User> {
    this.loading.show();
    return this.http.put<ApiResponse<User>>(`${this.apiUrl}/users/${id}`, data).pipe(
      map(response => response.data),
      catchError(err => throwError(() => err)),
      finalize(() => this.loading.hide())
    );
  }

  /** PUT /api/users/profile */
  updateProfile(data: UpdateProfileRequest): Observable<User> {
    this.loading.show();
    return this.http.put<ApiResponse<User>>(`${this.apiUrl}/users/profile`, data).pipe(
      map(response => response.data),
      catchError(err => throwError(() => err)),
      finalize(() => this.loading.hide())
    );
  }

  /** PUT /api/users/password */
  changePassword(data: ChangePasswordRequest): Observable<void> {
    this.loading.show();
    return this.http.put<void>(`${this.apiUrl}/users/password`, data).pipe(
      catchError(err => throwError(() => err)),
      finalize(() => this.loading.hide())
    );
  }

  /** PUT /api/users/:id/block */
  blockUser(id: string): Observable<User> {
    this.loading.show();
    return this.http.put<ApiResponse<User>>(`${this.apiUrl}/users/${id}/block`, {}).pipe(
      map(response => response.data),
      catchError(err => throwError(() => err)),
      finalize(() => this.loading.hide())
    );
  }

  /** PUT /api/users/:id/activate */
  activateUser(id: string): Observable<User> {
    this.loading.show();
    return this.http.put<ApiResponse<User>>(`${this.apiUrl}/users/${id}/activate`, {}).pipe(
      map(response => response.data),
      catchError(err => throwError(() => err)),
      finalize(() => this.loading.hide())
    );
  }

  /** DELETE /api/users/:id */
  deleteUser(id: string): Observable<void> {
    this.loading.show();
    return this.http.delete<void>(`${this.apiUrl}/users/${id}`).pipe(
      catchError(err => throwError(() => err)),
      finalize(() => this.loading.hide())
    );
  }

  /** POST /api/users/avatar — multipart/form-data */
  uploadAvatar(file: File): Observable<{ avatarUrl: string }> {
    const formData = new FormData();
    formData.append('avatar', file);
    this.loading.show();
    return this.http.post<ApiResponse<{ avatarUrl: string }>>(`${this.apiUrl}/users/avatar`, formData).pipe(
      map(response => response.data),
      catchError(err => throwError(() => err)),
      finalize(() => this.loading.hide())
    );
  }
}
