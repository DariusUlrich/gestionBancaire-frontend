// src/app/core/services/transaction.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, finalize, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Transaction, TransferRequest, TransactionFilters } from '../../shared/models/transaction.model';
import { ApiResponse, PageResponse } from '../../shared/models/api-response.model';
import { LoadingService } from './loading.service';

@Injectable({ providedIn: 'root' })
export class TransactionService {

  private readonly http = inject(HttpClient);
  private readonly loading = inject(LoadingService);
  private readonly apiUrl = environment.apiUrl;

  /** Construire les paramètres HTTP depuis les filtres */
  private buildParams(filters: TransactionFilters): HttpParams {
    let params = new HttpParams();
    if (filters.type)      params = params.set('type', filters.type);
    if (filters.status)    params = params.set('status', filters.status);
    if (filters.startDate) params = params.set('startDate', filters.startDate);
    if (filters.endDate)   params = params.set('endDate', filters.endDate);
    if (filters.search)    params = params.set('search', filters.search);
    if (filters.accountId) params = params.set('accountId', filters.accountId);
    params = params.set('page', filters.page ?? 0);
    params = params.set('size', filters.size ?? 10);
    return params;
  }

  /** GET /api/transactions (admin) */
  getAllTransactions(filters: TransactionFilters): Observable<PageResponse<Transaction>> {
    this.loading.show();
    return this.http.get<ApiResponse<PageResponse<any>>>(
      `${this.apiUrl}/transactions`, { params: this.buildParams(filters) }
    ).pipe(
      map(response => ({
        ...response.data,
        content: response.data.content?.map((tx: any) => this.mapBackendToTransaction(tx)) || []
      })),
      catchError(err => throwError(() => err)),
      finalize(() => this.loading.hide())
    );
  }

  /** GET /api/transactions/:id */
  getTransactionById(id: string): Observable<Transaction> {
    return this.http.get<ApiResponse<any>>(`${this.apiUrl}/transactions/${id}`).pipe(
      map(response => this.mapBackendToTransaction(response.data)),
      catchError(err => throwError(() => err))
    );
  }

  /** GET /api/transactions/my (client) */
  getUserTransactions(filters: TransactionFilters): Observable<PageResponse<Transaction>> {
    this.loading.show();
    return this.http.get<ApiResponse<PageResponse<any>>>(
      `${this.apiUrl}/transactions/my`, { params: this.buildParams(filters) }
    ).pipe(
      map(response => ({
        ...response.data,
        content: response.data.content?.map((tx: any) => this.mapBackendToTransaction(tx)) || []
      })),
      catchError(err => throwError(() => err)),
      finalize(() => this.loading.hide())
    );
  }

  /** GET /api/transactions/recent (admin — 5 dernières) */
  getRecentTransactions(): Observable<Transaction[]> {
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/transactions/recent`).pipe(
      map(response => response.data.map((tx: any) => this.mapBackendToTransaction(tx))),
      catchError(err => throwError(() => err))
    );
  }

  /** GET /api/transactions/my/recent (client — 5 dernières) */
  getUserRecentTransactions(): Observable<Transaction[]> {
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/transactions/my/recent`).pipe(
      map(response => response.data.map((tx: any) => this.mapBackendToTransaction(tx))),
      catchError(err => throwError(() => err))
    );
  }

  /** POST /api/transactions/transfer */
  transferMoney(data: TransferRequest): Observable<Transaction> {
    this.loading.show();
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/transactions/transfer`, data).pipe(
      map(response => this.mapBackendToTransaction(response.data)),
      catchError(err => throwError(() => err)),
      finalize(() => this.loading.hide())
    );
  }

  /** GET /api/transactions/export/csv → Blob */
  exportCsv(filters: TransactionFilters): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/transactions/export/csv`, {
      params: this.buildParams(filters),
      responseType: 'blob'
    }).pipe(
      catchError(err => throwError(() => err))
    );
  }

  /** GET /api/transactions/export/pdf → Blob */
  exportPdf(filters: TransactionFilters): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/transactions/export/pdf`, {
      params: this.buildParams(filters),
      responseType: 'blob'
    }).pipe(
      catchError(err => throwError(() => err))
    );
  }

  /**
   * Mapper les données du backend vers le modèle frontend
   */
  private mapBackendToTransaction(data: any): Transaction {
    return {
      id: data.id?.toString() || '',
      reference: data.reference || '',
      type: data.type === 'TRANSFER' ? 'DEBIT' : data.type || 'DEBIT',
      amount: data.amount || 0,
      currency: data.currency || 'XAF',
      status: data.status || 'PENDING',
      description: data.description || '',
      date: data.processedAt || data.transactionDate || new Date().toISOString(),
      counterpartName: data.counterpartName || '',
      counterpartAccount: data.counterpartAccount || '',
      sourceAccountId: data.sourceAccountId?.toString() || ''
    };
  }

  /**
   * Déclencher le téléchargement d'un Blob côté navigateur
   */
  downloadBlob(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}
