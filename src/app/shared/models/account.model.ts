// src/app/shared/models/account.model.ts
export interface Account {
  id: string;
  accountNumber: string;
  type: 'COURANT' | 'EPARGNE';
  balance: number;
  currency: 'FCFA' | 'EUR' | 'USD';
  status: 'ACTIVE' | 'SUSPENDED' | 'CLOSED';
  clientName: string;
  clientEmail: string;
  clientId: string;
  createdAt: string;
}

export interface CreateAccountRequest {
  clientId: string;
  type: 'COURANT' | 'EPARGNE';
  currency: 'FCFA' | 'EUR' | 'USD';
  initialBalance: number;
}
