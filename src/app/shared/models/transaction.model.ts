// src/app/shared/models/transaction.model.ts
export interface Transaction {
  id: string;
  reference: string;
  type: 'DEBIT' | 'CREDIT';
  amount: number;
  currency: string;
  status: 'COMPLETED' | 'PENDING' | 'FAILED';
  description: string;
  date: string;
  counterpartName: string;
  counterpartAccount: string;
  sourceAccountId: string;
}

export interface TransferRequest {
  fromAccountId: string;
  toAccountNumber: string;
  beneficiaryName: string;
  amount: number;
  description: string;
}

export interface TransactionFilters {
  type?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
  page?: number;
  size?: number;
  accountId?: string;
}
