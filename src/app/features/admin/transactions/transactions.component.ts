// src/app/features/admin/transactions/transactions.component.ts
import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, finalize, takeUntil } from 'rxjs/operators';
import { TransactionService } from '../../../core/services/transaction.service';
import { ToastService } from '../../../core/services/toast.service';
import { Transaction, TransactionFilters } from '../../../shared/models/transaction.model';
import { PageResponse } from '../../../shared/models/api-response.model';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { FormatCurrencyPipe } from '../../../shared/pipes/format-currency.pipe';

@Component({
  selector: 'app-admin-transactions',
  standalone: true,
  imports: [CommonModule, FormsModule, SkeletonComponent, FormatCurrencyPipe],
  templateUrl: './transactions.component.html',
  styleUrls: ['./transactions.component.css']
})
export class AdminTransactionsComponent implements OnInit, OnDestroy {

  private readonly txService = inject(TransactionService);
  private readonly toast     = inject(ToastService);
  private readonly destroy$  = new Subject<void>();
  private readonly search$   = new Subject<string>();

  isLoading = true;
  error: string | null = null;

  page: PageResponse<Transaction> | null = null;
  currentPage = 0;
  pageSize = 10;

  filters: TransactionFilters = {
    type: '', status: '', startDate: '', endDate: '', search: '',
    page: 0, size: 10
  };

  ngOnInit(): void {
    /* Debounce sur la recherche texte */
    this.search$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(val => {
      this.filters.search = val;
      this.filters.page = 0;
      this.loadTransactions();
    });

    this.loadTransactions();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadTransactions(): void {
    this.isLoading = true;
    this.error = null;

    this.txService.getAllTransactions({ ...this.filters, page: this.currentPage, size: this.pageSize }).pipe(
      finalize(() => this.isLoading = false)
    ).subscribe({
      next: data => this.page = data,
      error: err => this.error = err?.message || 'Erreur de chargement.'
    });
  }

  onSearchInput(value: string): void {
    this.search$.next(value);
  }

  onFilterChange(): void {
    this.currentPage = 0;
    this.loadTransactions();
  }

  goToPage(p: number): void {
    if (p < 0 || !this.page || p >= this.page.totalPages) return;
    this.currentPage = p;
    this.loadTransactions();
  }

  get pages(): number[] {
    if (!this.page) return [];
    return Array.from({ length: this.page.totalPages }, (_, i) => i);
  }

  exportCsv(): void {
    this.txService.exportCsv(this.filters).subscribe({
      next: blob => this.txService.downloadBlob(blob, `transactions_${Date.now()}.csv`),
      error: () => this.toast.show('Erreur lors de l\'export CSV.', 'error')
    });
  }

  exportPdf(): void {
    this.txService.exportPdf(this.filters).subscribe({
      next: blob => this.txService.downloadBlob(blob, `transactions_${Date.now()}.pdf`),
      error: () => this.toast.show('Erreur lors de l\'export PDF.', 'error')
    });
  }

  getStatusBadge(status: string): string {
    const m: Record<string, string> = { COMPLETED: 'badge-success', PENDING: 'badge-warning', FAILED: 'badge-danger' };
    return m[status] ?? 'badge-muted';
  }

  getStatusLabel(status: string): string {
    const m: Record<string, string> = { COMPLETED: 'Complété', PENDING: 'En attente', FAILED: 'Échoué' };
    return m[status] ?? status;
  }
}
