// src/app/core/services/audit.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, finalize, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { AuditLog } from '../../shared/models/audit-log.model';
import { ApiResponse, PageResponse } from '../../shared/models/api-response.model';
import { LoadingService } from './loading.service';

@Injectable({ providedIn: 'root' })
export class AuditService {

  private readonly http = inject(HttpClient);
  private readonly loading = inject(LoadingService);
  private readonly apiUrl = environment.apiUrl;

  /** GET /api/audit-logs */
  getAuditLogs(
    page = 0,
    size = 10,
    filters?: { severity?: string; search?: string; startDate?: string; endDate?: string }
  ): Observable<PageResponse<AuditLog>> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (filters?.severity)  params = params.set('severity', filters.severity);
    if (filters?.search)    params = params.set('search', filters.search);
    if (filters?.startDate) params = params.set('startDate', filters.startDate);
    if (filters?.endDate)   params = params.set('endDate', filters.endDate);

    this.loading.show();
    return this.http.get<ApiResponse<PageResponse<any>>>(`${this.apiUrl}/audit-logs`, { params }).pipe(
      map(response => ({
        ...response.data,
        content: response.data.content?.map((log: any) => this.mapBackendToAuditLog(log)) || []
      })),
      catchError(err => throwError(() => err)),
      finalize(() => this.loading.hide())
    );
  }

  /**
   * Mapper les données du backend vers le modèle frontend
   */
  private mapBackendToAuditLog(data: any): AuditLog {
    return {
      id: data.id?.toString() || '',
      user: data.userName || data.userId?.toString() || '',
      action: data.action || '',
      target: data.tableName || '',
      ip: data.ipAddress || '',
      date: data.createdAt || new Date().toISOString(),
      severity: data.severity || 'LOW'
    };
  }
}
