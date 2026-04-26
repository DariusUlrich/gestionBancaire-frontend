// src/app/shared/models/report.model.ts
export interface MonthlyRevenue {
  month: string;
  revenus: number;
  depenses: number;
}

export interface DashboardStats {
  totalBalance: number;
  transactionCount: number;
  clientCount: number;
  failedTransactions: number;
  balanceGrowth: number;
  transactionGrowth: number;
  clientGrowth: number;
  failedGrowth: number;
}

export interface ClientDashboardStats {
  totalBalance: number;
  accountsCount: number;
  monthlyTransactions: number;
  lastTransactionAmount: number;
  lastTransactionDate: string;
}

export interface TopClient {
  name: string;
  volume: number;
}

export interface MonthlyActivity {
  month: string;
  count: number;
}

export interface TransactionsByType {
  debit: number;
  credit: number;
}
