// src/app/core/services/report.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { ApiResponse } from '../../shared/models/api-response.model';
import { environment } from '../../../environments/environment';
import {
  DashboardStats, ClientDashboardStats, MonthlyRevenue,
  TopClient, MonthlyActivity, TransactionsByType
} from '../../shared/models/report.model';
import { LoadingService } from './loading.service';

@Injectable({ providedIn: 'root' })
export class ReportService {

  private readonly http = inject(HttpClient);
  private readonly loading = inject(LoadingService);
  private readonly apiUrl = environment.apiUrl;

  /** GET /api/reports/dashboard/stats */
  getAdminDashboardStats(): Observable<DashboardStats> {
    return this.http.get<ApiResponse<DashboardStats>>(`${this.apiUrl}/reports/dashboard/stats`).pipe(
      map(response => response.data),
      catchError(err => throwError(() => err))
    );
  }

  /** GET /api/reports/client/stats */
  getClientDashboardStats(): Observable<ClientDashboardStats> {
    return this.http.get<ApiResponse<ClientDashboardStats>>(`${this.apiUrl}/reports/client/stats`).pipe(
      map(response => response.data),
      catchError(err => throwError(() => err))
    );
  }

  /** GET /api/reports/monthly-revenue */
  getMonthlyRevenue(): Observable<MonthlyRevenue[]> {
    return this.http.get<ApiResponse<MonthlyRevenue[]>>(`${this.apiUrl}/reports/monthly-revenue`).pipe(
      map(response => response.data),
      catchError(err => throwError(() => err))
    );
  }

  /** GET /api/reports/transactions/by-type */
  getTransactionsByType(): Observable<TransactionsByType> {
    return this.http.get<ApiResponse<TransactionsByType>>(`${this.apiUrl}/reports/transactions/by-type`).pipe(
      map(response => response.data),
      catchError(err => throwError(() => err))
    );
  }

  /** GET /api/reports/top-clients */
  getTopClients(): Observable<TopClient[]> {
    return this.http.get<ApiResponse<TopClient[]>>(`${this.apiUrl}/reports/top-clients`).pipe(
      map(response => response.data),
      catchError(err => throwError(() => err))
    );
  }

  /** GET /api/reports/activity/12months */
  getYearlyActivity(): Observable<MonthlyActivity[]> {
    return this.http.get<ApiResponse<MonthlyActivity[]>>(`${this.apiUrl}/reports/activity/12months`).pipe(
      map(response => response.data),
      catchError(err => throwError(() => err))
    );
  }
}
