// src/app/features/client/dashboard/dashboard.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { forkJoin } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { ReportService } from '../../../core/services/report.service';
import { TransactionService } from '../../../core/services/transaction.service';
import { ClientDashboardStats } from '../../../shared/models/report.model';
import { Transaction } from '../../../shared/models/transaction.model';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { FormatCurrencyPipe } from '../../../shared/pipes/format-currency.pipe';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData } from 'chart.js';

@Component({
  selector: 'app-client-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, StatCardComponent, SkeletonComponent, FormatCurrencyPipe, BaseChartDirective],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class ClientDashboardComponent implements OnInit {

  private readonly reportService  = inject(ReportService);
  private readonly txService      = inject(TransactionService);

  isLoading = true;
  error: string | null = null;

  stats: ClientDashboardStats | null = null;
  recentTx: Transaction[] = [];

  lineChartData: ChartData<'line'> = { labels: [], datasets: [] };
  lineChartOptions: ChartConfiguration<'line'>['options'] = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { position: 'top' } },
    scales: { y: { beginAtZero: true } }
  };

  ngOnInit(): void { this.loadData(); }

  loadData(): void {
    this.isLoading = true;
    this.error = null;

    forkJoin({
      stats:   this.reportService.getClientDashboardStats(),
      recent:  this.txService.getUserRecentTransactions()
    }).pipe(finalize(() => this.isLoading = false)).subscribe({
      next: ({ stats, recent }) => {
        this.stats = stats;
        this.recentTx = recent;
        this.buildChart(recent);
      },
      error: err => this.error = err?.message || 'Erreur de chargement.'
    });
  }

  private buildChart(transactions: Transaction[]): void {
    const monthlyMap = new Map<string, { revenus: number; depenses: number }>();
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthKey = `${monthDate.getFullYear()}-${String(monthDate.getMonth() + 1).padStart(2, '0')}`;
      monthlyMap.set(monthKey, { revenus: 0, depenses: 0 });
    }

    transactions.forEach(tx => {
      const txDate = new Date(tx.date);
      if (Number.isNaN(txDate.getTime())) {
        return;
      }

      const monthKey = `${txDate.getFullYear()}-${String(txDate.getMonth() + 1).padStart(2, '0')}`;
      const monthData = monthlyMap.get(monthKey);
      if (!monthData) {
        return;
      }

      if (tx.type === 'CREDIT') {
        monthData.revenus += tx.amount;
      } else {
        monthData.depenses += tx.amount;
      }
    });

    const last6 = Array.from(monthlyMap.entries()).map(([month, values]) => ({
      month,
      ...values
    }));

    this.lineChartData = {
      labels: last6.map(d => d.month),
      datasets: [
        {
          label: 'Dépenses',
          data: last6.map(d => d.depenses),
          borderColor: '#EF4444',
          backgroundColor: 'rgba(239,68,68,0.1)',
          fill: true, tension: 0.4
        },
        {
          label: 'Revenus',
          data: last6.map(d => d.revenus),
          borderColor: '#10B981',
          backgroundColor: 'rgba(16,185,129,0.1)',
          fill: true, tension: 0.4
        }
      ]
    };
  }

  getStatusBadge(status: string): string {
    const m: Record<string, string> = { COMPLETED: 'badge-success', PENDING: 'badge-warning', FAILED: 'badge-danger' };
    return m[status] ?? 'badge-muted';
  }
}
