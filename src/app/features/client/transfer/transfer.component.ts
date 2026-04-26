// src/app/features/client/transfer/transfer.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { AccountService } from '../../../core/services/account.service';
import { TransactionService } from '../../../core/services/transaction.service';
import { ToastService } from '../../../core/services/toast.service';
import { Account } from '../../../shared/models/account.model';
import { TransferRequest, Transaction } from '../../../shared/models/transaction.model';
import { FormatCurrencyPipe } from '../../../shared/pipes/format-currency.pipe';

@Component({
  selector: 'app-client-transfer',
  standalone: true,
  imports: [CommonModule, FormsModule, FormatCurrencyPipe],
  templateUrl: './transfer.component.html',
  styleUrls: ['./transfer.component.css']
})
export class ClientTransferComponent implements OnInit {

  private readonly accountService = inject(AccountService);
  private readonly txService      = inject(TransactionService);
  private readonly toast          = inject(ToastService);
  private readonly router         = inject(Router);

  step: 1 | 2 | 3 = 1;
  isLoadingAccounts = true;
  isSubmitting = false;
  error: string | null = null;

  accounts: Account[] = [];
  selectedAccount: Account | null = null;

  form: TransferRequest = {
    fromAccountId: '',
    toAccountNumber: '',
    beneficiaryName: '',
    amount: 0,
    description: ''
  };

  amountError: string | null = null;
  successTransaction: Transaction | null = null;

  ngOnInit(): void {
    this.accountService.getUserAccounts().pipe(
      finalize(() => this.isLoadingAccounts = false)
    ).subscribe({
      next: accounts => {
        this.accounts = accounts.filter(a => a.status === 'ACTIVE');
      },
      error: err => this.error = err?.message || 'Impossible de charger vos comptes.'
    });
  }

  onAccountSelect(): void {
    this.selectedAccount = this.accounts.find(a => String(a.id) === String(this.form.fromAccountId)) ?? null;
    this.validateAmount();
  }

  onAmountChange(): void {
    this.validateAmount();
  }

  validateAmount(): void {
    this.amountError = null;
    if (!this.selectedAccount || !this.form.amount) return;

    if (this.form.amount <= 0) {
      this.amountError = 'Le montant doit être supérieur à 0.';
    } else if (this.form.amount > this.selectedAccount.balance) {
      this.amountError = `Solde insuffisant. Solde disponible : ${this.selectedAccount.balance.toLocaleString('fr-FR')} ${this.selectedAccount.currency}`;
    }
  }

  get fees(): number {
    if (!this.selectedAccount || !this.form.amount) return 0;
    const rate = this.selectedAccount.type === 'COURANT' ? 0.015 : 0.005;
    return this.form.amount * rate;
  }

  get totalAmount(): number {
    return this.form.amount + this.fees;
  }

  get transferCurrency(): string {
    return this.selectedAccount?.currency || 'FCFA';
  }

  goToStep2(): void {
    if (!this.form.fromAccountId || !this.form.toAccountNumber ||
        !this.form.beneficiaryName || !this.form.amount || this.amountError || !this.selectedAccount) {
      this.toast.show('Veuillez remplir tous les champs correctement.', 'warning');
      return;
    }
    this.step = 2;
  }

  goBack(): void {
    if (this.step === 2) this.step = 1;
  }

  submitTransfer(): void {
    this.isSubmitting = true;
    this.error = null;

    this.txService.transferMoney(this.form).pipe(
      finalize(() => this.isSubmitting = false)
    ).subscribe({
      next: tx => {
        this.successTransaction = tx;
        this.step = 3;
        this.toast.show('Virement effectué avec succès !', 'success');
      },
      error: err => {
        this.error = err?.error?.message || 'Erreur lors du virement. Veuillez réessayer.';
      }
    });
  }

  newTransfer(): void {
    this.form = { fromAccountId: '', toAccountNumber: '', beneficiaryName: '', amount: 0, description: '' };
    this.selectedAccount = null;
    this.successTransaction = null;
    this.step = 1;
  }
}
