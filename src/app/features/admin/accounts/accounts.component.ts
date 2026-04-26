// src/app/features/admin/accounts/accounts.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { AccountService } from '../../../core/services/account.service';
import { AccountRequestService } from '../../../core/services/account-request.service';
import { ToastService } from '../../../core/services/toast.service';
import { Account, CreateAccountRequest } from '../../../shared/models/account.model';
import { AccountRequest } from '../../../shared/models/account-request.model';
import { PageResponse } from '../../../shared/models/api-response.model';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { ConfirmModalComponent } from '../../../shared/components/confirm-modal/confirm-modal.component';
import { FormatCurrencyPipe } from '../../../shared/pipes/format-currency.pipe';

@Component({
  selector: 'app-admin-accounts',
  standalone: true,
  imports: [CommonModule, FormsModule, SkeletonComponent, ConfirmModalComponent, FormatCurrencyPipe],
  templateUrl: './accounts.component.html',
  styleUrls: ['./accounts.component.css']
})
export class AdminAccountsComponent implements OnInit {

  private readonly accountService = inject(AccountService);
  private readonly accountRequestService = inject(AccountRequestService);
  private readonly toast          = inject(ToastService);

  isLoading = true;
  error: string | null = null;

  page: PageResponse<Account> | null = null;
  currentPage = 0;
  pageSize = 10;
  pendingRequests: AccountRequest[] = [];

  /* Modal création */
  showCreateModal = false;
  createForm: CreateAccountRequest = { clientId: '', type: 'COURANT', currency: 'FCFA', initialBalance: 0 };
  isCreating = false;

  /* Modal confirmation */
  showConfirm = false;
  confirmTitle = '';
  confirmMessage = '';
  confirmAction: (() => void) | null = null;

  ngOnInit(): void {
    this.loadAccounts();
    this.loadPendingRequests();
  }

  loadAccounts(): void {
    this.isLoading = true;
    this.error = null;
    this.accountService.getAllAccounts(this.currentPage, this.pageSize).pipe(
      finalize(() => this.isLoading = false)
    ).subscribe({
      next: data => this.page = data,
      error: err => this.error = err?.message || 'Erreur de chargement.'
    });
  }

  loadPendingRequests(): void {
    this.accountRequestService.getRequests('PENDING').subscribe({
      next: data => this.pendingRequests = data,
      error: () => this.pendingRequests = []
    });
  }

  goToPage(p: number): void {
    if (!this.page || p < 0 || p >= this.page.totalPages) return;
    this.currentPage = p;
    this.loadAccounts();
  }

  get pages(): number[] {
    return this.page ? Array.from({ length: this.page.totalPages }, (_, i) => i) : [];
  }

  openCreate(): void {
    this.createForm = { clientId: '', type: 'COURANT', currency: 'FCFA', initialBalance: 0 };
    this.showCreateModal = true;
  }

  submitCreate(): void {
    if (!this.createForm.clientId) {
      this.toast.show('L\'ID client est requis.', 'warning');
      return;
    }
    this.isCreating = true;
    this.accountService.createAccount(this.createForm).subscribe({
      next: () => {
        this.toast.show('Compte créé avec succès.', 'success');
        this.showCreateModal = false;
        this.isCreating = false;
        this.loadAccounts();
      },
      error: () => { this.isCreating = false; }
    });
  }

  confirmSuspend(account: Account): void {
    this.confirmTitle = 'Suspendre le compte';
    this.confirmMessage = `Suspendre le compte ${account.accountNumber} de ${account.clientName} ?`;
    this.confirmAction = () => {
      this.accountService.suspendAccount(account.id).subscribe({
        next: () => { this.toast.show('Compte suspendu.', 'success'); this.loadAccounts(); },
        error: () => {}
      });
    };
    this.showConfirm = true;
  }

  confirmActivate(account: Account): void {
    this.confirmTitle = 'Réactiver le compte';
    this.confirmMessage = `Réactiver le compte ${account.accountNumber} ?`;
    this.confirmAction = () => {
      this.accountService.activateAccount(account.id).subscribe({
        next: () => { this.toast.show('Compte réactivé.', 'success'); this.loadAccounts(); },
        error: () => {}
      });
    };
    this.showConfirm = true;
  }

  confirmDelete(account: Account): void {
    this.confirmTitle = 'Supprimer le compte';
    this.confirmMessage = `Supprimer définitivement le compte ${account.accountNumber} ? Cette action est irréversible.`;
    this.confirmAction = () => {
      this.accountService.deleteAccount(account.id).subscribe({
        next: () => { this.toast.show('Compte supprimé.', 'success'); this.loadAccounts(); },
        error: () => {}
      });
    };
    this.showConfirm = true;
  }

  runConfirm(): void {
    this.confirmAction?.();
    this.showConfirm = false;
  }

  approveRequest(request: AccountRequest): void {
    this.accountRequestService.approveRequest(request.id).subscribe({
      next: () => {
        this.toast.show('Demande validée et compte créé.', 'success');
        this.loadPendingRequests();
        this.loadAccounts();
      },
      error: () => {}
    });
  }

  rejectRequest(request: AccountRequest): void {
    const reason = window.prompt('Motif de rejet de la demande :');
    if (!reason || !reason.trim()) {
      this.toast.show('Le motif de rejet est obligatoire.', 'warning');
      return;
    }
    this.accountRequestService.rejectRequest(request.id, reason).subscribe({
      next: () => {
        this.toast.show('Demande refusée.', 'success');
        this.loadPendingRequests();
      },
      error: () => {}
    });
  }

  getStatusBadge(status: string): string {
    const m: Record<string, string> = { ACTIVE: 'badge-success', SUSPENDED: 'badge-warning', CLOSED: 'badge-danger' };
    return m[status] ?? 'badge-muted';
  }

  getStatusLabel(status: string): string {
    const m: Record<string, string> = { ACTIVE: 'Actif', SUSPENDED: 'Suspendu', CLOSED: 'Fermé' };
    return m[status] ?? status;
  }
}
