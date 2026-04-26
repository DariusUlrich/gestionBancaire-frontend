export interface AccountRequest {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  type: 'CHECKING' | 'SAVINGS' | 'BUSINESS' | 'LOAN';
  currency: 'XAF' | 'EUR' | 'USD' | 'GBP' | 'MAD' | 'TND';
  initialBalance: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  rejectionReason?: string | null;
  reviewedById?: string | null;
  reviewedByName?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAccountRequestPayload {
  type: 'COURANT' | 'EPARGNE';
  currency: 'FCFA' | 'EUR' | 'USD';
  initialBalance: number;
}
