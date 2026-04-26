// src/app/features/client/transactions/transactions.component.ts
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
  selector: 'app-client-transactions',
  standalone: true,
  imports: [CommonModule, FormsModule, SkeletonComponent, FormatCurrencyPipe],
  templateUrl: './transactions.component.html',
  styleUrls: ['./transactions.component.css']
})
export class ClientTransactionsComponent implements OnInit, OnDestroy {

  private readonly txService = inject(TransactionService);
  private readonly toast     = inject(ToastService);
  private readonly destroy$  = new Subject<void>();
  private readonly search$   = new Subject<string>();

  isLoading = true;
  error: string | null = null;

  page: PageResponse<Transaction> | null = null;
  currentPage = 0;
  pageSize = 10;

  filters: TransactionFilters = { type: '', status: '', startDate: '', endDate: '', search: '' };

  /* Bottom sheet détail (mobile) */
  selectedTx: Transaction | null = null;
  isLoadingDetail = false;

  ngOnInit(): void {
    this.search$.pipe(
      debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy$)
    ).subscribe(val => { this.filters.search = val; this.currentPage = 0; this.loadTransactions(); });
    this.loadTransactions();
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }

  loadTransactions(): void {
    this.isLoading = true;
    this.error = null;
    this.txService.getUserTransactions({ ...this.filters, page: this.currentPage, size: this.pageSize }).pipe(
      finalize(() => this.isLoading = false)
    ).subscribe({
      next: data => this.page = data,
      error: err => this.error = err?.message || 'Erreur de chargement.'
    });
  }

  onSearchInput(val: string): void { this.search$.next(val); }
  onFilterChange(): void { this.currentPage = 0; this.loadTransactions(); }

  goToPage(p: number): void {
    if (!this.page || p < 0 || p >= this.page.totalPages) return;
    this.currentPage = p;
    this.loadTransactions();
  }

  get pages(): number[] {
    return this.page ? Array.from({ length: this.page.totalPages }, (_, i) => i) : [];
  }

  openDetail(tx: Transaction): void {
    this.isLoadingDetail = true;
    this.selectedTx = tx; // affichage optimiste
    this.txService.getTransactionById(tx.id).subscribe({
      next: full => { this.selectedTx = full; this.isLoadingDetail = false; },
      error: () => { this.isLoadingDetail = false; }
    });
  }

  closeDetail(): void { this.selectedTx = null; }

  exportCsv(): void {
    this.txService.exportCsv(this.filters).subscribe({
      next: blob => this.txService.downloadBlob(blob, `mes-transactions-${Date.now()}.csv`),
      error: () => this.toast.show('Erreur export CSV.', 'error')
    });
  }

  getStatusBadge(s: string): string {
    const m: Record<string, string> = { COMPLETED: 'badge-success', PENDING: 'badge-warning', FAILED: 'badge-danger' };
    return m[s] ?? 'badge-muted';
  }

  getStatusLabel(s: string): string {
    const m: Record<string, string> = { COMPLETED: 'Complété', PENDING: 'En attente', FAILED: 'Échoué' };
    return m[s] ?? s;
  }
}
