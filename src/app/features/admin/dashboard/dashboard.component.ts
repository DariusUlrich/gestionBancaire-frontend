// src/app/features/admin/dashboard/dashboard.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { ReportService } from '../../../core/services/report.service';
import { TransactionService } from '../../../core/services/transaction.service';
import { DashboardStats, MonthlyRevenue } from '../../../shared/models/report.model';
import { Transaction } from '../../../shared/models/transaction.model';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { FormatCurrencyPipe } from '../../../shared/pipes/format-currency.pipe';
import { RouterModule } from '@angular/router';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData } from 'chart.js';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, StatCardComponent, SkeletonComponent, FormatCurrencyPipe, RouterModule, BaseChartDirective],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class AdminDashboardComponent implements OnInit {

  private readonly reportService  = inject(ReportService);
  private readonly txService      = inject(TransactionService);

  isLoading = true;
  error: string | null = null;

  stats: DashboardStats | null = null;
  monthlyRevenue: MonthlyRevenue[] = [];
  recentTransactions: Transaction[] = [];

  /* Configuration du Bar Chart — revenus vs dépenses */
  barChartData: ChartData<'bar'> = { labels: [], datasets: [] };
  barChartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' },
      tooltip: { mode: 'index', intersect: false }
    },
    scales: {
      y: { beginAtZero: true, grid: { color: 'rgba(217,119,6,0.08)' } },
      x: { grid: { display: false } }
    }
  };

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.isLoading = true;
    this.error = null;

    forkJoin({
      stats:        this.reportService.getAdminDashboardStats(),
      monthly:      this.reportService.getMonthlyRevenue(),
      transactions: this.txService.getRecentTransactions()
    }).pipe(
      finalize(() => this.isLoading = false)
    ).subscribe({
      next: ({ stats, monthly, transactions }) => {
        this.stats = stats;
        this.monthlyRevenue = monthly;
        this.recentTransactions = transactions;
        this.buildBarChart(monthly);
      },
      error: (err) => {
        this.error = err?.message || 'Erreur de chargement du tableau de bord.';
      }
    });
  }

  private buildBarChart(data: MonthlyRevenue[]): void {
    this.barChartData = {
      labels: data.map(d => d.month),
      datasets: [
        {
          label: 'Revenus',
          data: data.map(d => d.revenus),
          backgroundColor: 'rgba(217,119,6,0.7)',
          borderColor: '#D97706',
          borderWidth: 1,
          borderRadius: 6
        },
        {
          label: 'Dépenses',
          data: data.map(d => d.depenses),
          backgroundColor: 'rgba(239,68,68,0.6)',
          borderColor: '#EF4444',
          borderWidth: 1,
          borderRadius: 6
        }
      ]
    };
  }

  getStatusBadge(status: string): string {
    const map: Record<string, string> = {
      COMPLETED: 'badge-success',
      PENDING:   'badge-warning',
      FAILED:    'badge-danger'
    };
    return map[status] ?? 'badge-muted';
  }

  getStatusLabel(status: string): string {
    const map: Record<string, string> = {
      COMPLETED: 'Complété',
      PENDING:   'En attente',
      FAILED:    'Échoué'
    };
    return map[status] ?? status;
  }
}
