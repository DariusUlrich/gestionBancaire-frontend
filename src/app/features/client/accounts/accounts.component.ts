// src/app/features/client/accounts/accounts.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { AccountService } from '../../../core/services/account.service';
import { AccountRequestService } from '../../../core/services/account-request.service';
import { ToastService } from '../../../core/services/toast.service';
import { Account } from '../../../shared/models/account.model';
import { AccountRequest, CreateAccountRequestPayload } from '../../../shared/models/account-request.model';
import { FormatCurrencyPipe } from '../../../shared/pipes/format-currency.pipe';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';

@Component({
  selector: 'app-client-accounts',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, FormatCurrencyPipe, SkeletonComponent],
  templateUrl: './accounts.component.html',
  styleUrls: ['./accounts.component.css']
})
export class ClientAccountsComponent implements OnInit {

  private readonly accountService = inject(AccountService);
  private readonly accountRequestService = inject(AccountRequestService);
  private readonly toast = inject(ToastService);

  isLoading = true;
  error: string | null = null;
  accounts: Account[] = [];
  requests: AccountRequest[] = [];
  showRequestModal = false;
  isSubmittingRequest = false;
  requestForm: CreateAccountRequestPayload = { type: 'COURANT', currency: 'FCFA', initialBalance: 0 };

  ngOnInit(): void {
    this.loadAccounts();
    this.loadRequests();
  }

  loadAccounts(): void {
    this.isLoading = true;
    this.error = null;
    this.accountService.getUserAccounts().pipe(
      finalize(() => this.isLoading = false)
    ).subscribe({
      next: data => this.accounts = data,
      error: err => this.error = err?.message || 'Erreur de chargement de vos comptes.'
    });
  }

  loadRequests(): void {
    this.accountRequestService.getMyRequests().subscribe({
      next: data => this.requests = data,
      error: () => this.requests = []
    });
  }

  openRequestModal(): void {
    this.requestForm = { type: 'COURANT', currency: 'FCFA', initialBalance: 0 };
    this.showRequestModal = true;
  }

  submitRequest(): void {
    if (this.requestForm.initialBalance < 0) {
      this.toast.show('Le solde initial ne peut pas être négatif.', 'warning');
      return;
    }
    this.isSubmittingRequest = true;
    this.accountRequestService.createRequest(this.requestForm).subscribe({
      next: () => {
        this.toast.show('Demande envoyée avec succès.', 'success');
        this.showRequestModal = false;
        this.isSubmittingRequest = false;
        this.loadRequests();
      },
      error: (err) => {
        const message = err?.error?.message || 'Impossible d\'envoyer la demande pour le moment.';
        this.toast.show(message, 'error');
        this.isSubmittingRequest = false;
      }
    });
  }

  get totalBalance(): number {
    return this.accounts.reduce((sum, a) => sum + a.balance, 0);
  }

  getStatusBadge(status: string): string {
    const m: Record<string, string> = { ACTIVE: 'badge-success', SUSPENDED: 'badge-warning', CLOSED: 'badge-danger' };
    return m[status] ?? 'badge-muted';
  }

  getStatusLabel(status: string): string {
    const m: Record<string, string> = { ACTIVE: 'Actif', SUSPENDED: 'Suspendu', CLOSED: 'Fermé' };
    return m[status] ?? status;
  }

  getTypeIcon(type: string): string {
    return type === 'EPARGNE' ? '🏦' : '💳';
  }

  getRequestStatusLabel(status: string): string {
    const m: Record<string, string> = { PENDING: 'En attente', APPROVED: 'Approuvée', REJECTED: 'Refusée' };
    return m[status] ?? status;
  }

  getRequestStatusBadge(status: string): string {
    const m: Record<string, string> = { PENDING: 'badge-warning', APPROVED: 'badge-success', REJECTED: 'badge-danger' };
    return m[status] ?? 'badge-muted';
  }
}
