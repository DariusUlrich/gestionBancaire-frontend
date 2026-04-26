// src/app/features/admin/audit-logs/audit-logs.component.ts
import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, finalize, takeUntil } from 'rxjs/operators';
import { AuditService } from '../../../core/services/audit.service';
import { AuditLog } from '../../../shared/models/audit-log.model';
import { PageResponse } from '../../../shared/models/api-response.model';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';

@Component({
  selector: 'app-audit-logs',
  standalone: true,
  imports: [CommonModule, FormsModule, SkeletonComponent],
  templateUrl: './audit-logs.component.html',
  styleUrls: ['./audit-logs.component.css']
})
export class AuditLogsComponent implements OnInit, OnDestroy {

  private readonly auditService = inject(AuditService);
  private readonly destroy$     = new Subject<void>();
  private readonly search$      = new Subject<string>();

  isLoading = true;
  error: string | null = null;

  page: PageResponse<AuditLog> | null = null;
  currentPage = 0;
  pageSize = 15;

  filters = { severity: '', search: '', startDate: '', endDate: '' };

  ngOnInit(): void {
    this.search$.pipe(
      debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy$)
    ).subscribe(val => {
      this.filters.search = val;
      this.currentPage = 0;
      this.loadLogs();
    });
    this.loadLogs();
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }

  loadLogs(): void {
    this.isLoading = true;
    this.error = null;
    this.auditService.getAuditLogs(this.currentPage, this.pageSize, this.filters).pipe(
      finalize(() => this.isLoading = false)
    ).subscribe({
      next: data => this.page = data,
      error: err => this.error = err?.message || 'Erreur de chargement.'
    });
  }

  onSearchInput(val: string): void { this.search$.next(val); }
  onFilterChange(): void { this.currentPage = 0; this.loadLogs(); }

  goToPage(p: number): void {
    if (!this.page || p < 0 || p >= this.page.totalPages) return;
    this.currentPage = p;
    this.loadLogs();
  }

  get pages(): number[] {
    return this.page ? Array.from({ length: this.page.totalPages }, (_, i) => i) : [];
  }

  getSeverityBadge(s: string): string {
    const m: Record<string, string> = { LOW: 'badge-success', MEDIUM: 'badge-warning', HIGH: 'badge-danger' };
    return m[s] ?? 'badge-muted';
  }
}
