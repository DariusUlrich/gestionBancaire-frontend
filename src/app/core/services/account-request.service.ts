import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, finalize, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../../shared/models/api-response.model';
import { LoadingService } from './loading.service';
import { AccountRequest, CreateAccountRequestPayload } from '../../shared/models/account-request.model';

@Injectable({ providedIn: 'root' })
export class AccountRequestService {
  private readonly http = inject(HttpClient);
  private readonly loading = inject(LoadingService);
  private readonly apiUrl = environment.apiUrl;

  createRequest(payload: CreateAccountRequestPayload): Observable<AccountRequest> {
    this.loading.show();
    return this.http.post<ApiResponse<AccountRequest>>(`${this.apiUrl}/account-requests`, payload).pipe(
      map(response => response.data),
      catchError(err => throwError(() => err)),
      finalize(() => this.loading.hide())
    );
  }

  getMyRequests(): Observable<AccountRequest[]> {
    return this.http.get<ApiResponse<AccountRequest[]>>(`${this.apiUrl}/account-requests/my`).pipe(
      map(response => response.data),
      catchError(err => throwError(() => err))
    );
  }

  getPendingRequests(): Observable<AccountRequest[]> {
    this.loading.show();
    return this.getRequests('PENDING').pipe(
      finalize(() => this.loading.hide())
    );
  }

  getRequests(status?: 'PENDING' | 'APPROVED' | 'REJECTED'): Observable<AccountRequest[]> {
    const params = status ? { status } : undefined;
    return this.http.get<ApiResponse<AccountRequest[]>>(`${this.apiUrl}/account-requests`, { params }).pipe(
      map(response => response.data),
      catchError(err => throwError(() => err))
    );
  }

  approveRequest(id: string): Observable<AccountRequest> {
    this.loading.show();
    return this.http.put<ApiResponse<AccountRequest>>(`${this.apiUrl}/account-requests/${id}/approve`, {}).pipe(
      map(response => response.data),
      catchError(err => throwError(() => err)),
      finalize(() => this.loading.hide())
    );
  }

  rejectRequest(id: string, reason: string): Observable<AccountRequest> {
    this.loading.show();
    return this.http.put<ApiResponse<AccountRequest>>(`${this.apiUrl}/account-requests/${id}/reject`, { reason }).pipe(
      map(response => response.data),
      catchError(err => throwError(() => err)),
      finalize(() => this.loading.hide())
    );
  }
}
