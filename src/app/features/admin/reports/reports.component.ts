// src/app/features/admin/reports/reports.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { ReportService } from '../../../core/services/report.service';
import { DashboardStats, MonthlyActivity, TopClient, TransactionsByType } from '../../../shared/models/report.model';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { FormatCurrencyPipe } from '../../../shared/pipes/format-currency.pipe';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData } from 'chart.js';

@Component({
  selector: 'app-admin-reports',
  standalone: true,
  imports: [CommonModule, SkeletonComponent, FormatCurrencyPipe, BaseChartDirective],
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.css']
})
export class AdminReportsComponent implements OnInit {

  private readonly reportService = inject(ReportService);

  isLoading = true;
  error: string | null = null;

  stats: DashboardStats | null = null;

  /* Line chart — activité 12 mois */
  lineChartData: ChartData<'line'> = { labels: [], datasets: [] };
  lineChartOptions: ChartConfiguration<'line'>['options'] = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { position: 'top' } },
    scales: { y: { beginAtZero: true } }
  };

  /* Doughnut chart — DEBIT vs CREDIT */
  doughnutData: ChartData<'doughnut'> = { labels: [], datasets: [] };
  doughnutOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom' } }
  };

  /* Bar chart horizontal — top clients */
  topClientsData: ChartData<'bar'> = { labels: [], datasets: [] };
  topClientsOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true, maintainAspectRatio: false,
    indexAxis: 'y',
    plugins: { legend: { display: false } },
    scales: { x: { beginAtZero: true } }
  };

  ngOnInit(): void { this.loadData(); }

  loadData(): void {
    this.isLoading = true;
    this.error = null;

    forkJoin({
      activity:    this.reportService.getYearlyActivity(),
      byType:      this.reportService.getTransactionsByType(),
      topClients:  this.reportService.getTopClients(),
      stats:       this.reportService.getAdminDashboardStats()
    }).pipe(finalize(() => this.isLoading = false)).subscribe({
      next: ({ activity, byType, topClients, stats }) => {
        this.stats = stats;
        this.buildLineChart(activity);
        this.buildDoughnut(byType);
        this.buildTopClients(topClients);
      },
      error: err => this.error = err?.message || 'Erreur de chargement des rapports.'
    });
  }

  private buildLineChart(data: MonthlyActivity[]): void {
    this.lineChartData = {
      labels: data.map(d => d.month),
      datasets: [{
        label: 'Transactions',
        data: data.map(d => d.count),
        borderColor: '#D97706',
        backgroundColor: 'rgba(217,119,6,0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#D97706'
      }]
    };
  }

  private buildDoughnut(data: TransactionsByType): void {
    this.doughnutData = {
      labels: ['Débits', 'Crédits'],
      datasets: [{
        data: [data.debit, data.credit],
        backgroundColor: ['rgba(239,68,68,0.8)', 'rgba(16,185,129,0.8)'],
        borderColor: ['#EF4444', '#10B981'],
        borderWidth: 2
      }]
    };
  }

  private buildTopClients(data: TopClient[]): void {
    this.topClientsData = {
      labels: data.map(c => c.name),
      datasets: [{
        data: data.map(c => c.volume),
        backgroundColor: 'rgba(217,119,6,0.7)',
        borderColor: '#D97706',
        borderWidth: 1,
        borderRadius: 4
      }]
    };
  }

  get successRate(): string {
    if (!this.stats) return '—';
    const total = this.stats.transactionCount;
    if (total === 0) return '100%';
    const rate = ((total - this.stats.failedTransactions) / total) * 100;
    return `${rate.toFixed(1)}%`;
  }
}
