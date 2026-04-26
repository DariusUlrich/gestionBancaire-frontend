// src/app/core/services/account.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, finalize, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Account, CreateAccountRequest } from '../../shared/models/account.model';
import { ApiResponse, PageResponse } from '../../shared/models/api-response.model';
import { LoadingService } from './loading.service';

@Injectable({ providedIn: 'root' })
export class AccountService {

  private readonly http = inject(HttpClient);
  private readonly loading = inject(LoadingService);
  private readonly apiUrl = environment.apiUrl;

  /** GET /api/accounts — Liste paginée (admin) */
  getAllAccounts(page = 0, size = 10, filters?: Record<string, string>): Observable<PageResponse<Account>> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (filters) {
      Object.entries(filters).forEach(([k, v]) => { if (v) params = params.set(k, v); });
    }
    this.loading.show();
    return this.http.get<ApiResponse<PageResponse<Account>>>(`${this.apiUrl}/accounts`, { params }).pipe(
      map(response => response.data),
      catchError(err => throwError(() => err)),
      finalize(() => this.loading.hide())
    );
  }

  /** GET /api/accounts/:id */
  getAccountById(id: string): Observable<Account> {
    return this.http.get<ApiResponse<Account>>(`${this.apiUrl}/accounts/${id}`).pipe(
      map(response => response.data),
      catchError(err => throwError(() => err))
    );
  }

  /** GET /api/accounts/my — Comptes du client connecté */
  getUserAccounts(): Observable<Account[]> {
    this.loading.show();
    return this.http.get<ApiResponse<Account[]>>(`${this.apiUrl}/accounts/my`).pipe(
      map(response => response.data),
      catchError(err => throwError(() => err)),
      finalize(() => this.loading.hide())
    );
  }

  /** POST /api/accounts */
  createAccount(data: CreateAccountRequest): Observable<Account> {
    this.loading.show();
    return this.http.post<ApiResponse<Account>>(`${this.apiUrl}/accounts`, data).pipe(
      map(response => response.data),
      catchError(err => throwError(() => err)),
      finalize(() => this.loading.hide())
    );
  }

  /** PUT /api/accounts/:id */
  updateAccount(id: string, data: Partial<Account>): Observable<Account> {
    this.loading.show();
    return this.http.put<ApiResponse<Account>>(`${this.apiUrl}/accounts/${id}`, data).pipe(
      map(response => response.data),
      catchError(err => throwError(() => err)),
      finalize(() => this.loading.hide())
    );
  }

  /** PUT /api/accounts/:id/suspend */
  suspendAccount(id: string): Observable<Account> {
    this.loading.show();
    return this.http.put<ApiResponse<Account>>(`${this.apiUrl}/accounts/${id}/suspend`, {}).pipe(
      map(response => response.data),
      catchError(err => throwError(() => err)),
      finalize(() => this.loading.hide())
    );
  }

  /** PUT /api/accounts/:id/activate */
  activateAccount(id: string): Observable<Account> {
    this.loading.show();
    return this.http.put<ApiResponse<Account>>(`${this.apiUrl}/accounts/${id}/activate`, {}).pipe(
      map(response => response.data),
      catchError(err => throwError(() => err)),
      finalize(() => this.loading.hide())
    );
  }

  /** DELETE /api/accounts/:id */
  deleteAccount(id: string): Observable<void> {
    this.loading.show();
    return this.http.delete<void>(`${this.apiUrl}/accounts/${id}`).pipe(
      catchError(err => throwError(() => err)),
      finalize(() => this.loading.hide())
    );
  }

  /** GET /api/accounts/:id/balance */
  getAccountBalance(id: string): Observable<{ balance: number }> {
    return this.http.get<ApiResponse<{ balance: number }>>(`${this.apiUrl}/accounts/${id}/balance`).pipe(
      map(response => response.data),
      catchError(err => throwError(() => err))
    );
  }
}
