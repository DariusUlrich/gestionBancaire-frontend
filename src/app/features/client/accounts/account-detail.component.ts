// src/app/features/client/accounts/account-detail.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { forkJoin } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { AccountService } from '../../../core/services/account.service';
import { TransactionService } from '../../../core/services/transaction.service';
import { Account } from '../../../shared/models/account.model';
import { Transaction } from '../../../shared/models/transaction.model';
import { FormatCurrencyPipe } from '../../../shared/pipes/format-currency.pipe';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';

@Component({
  selector: 'app-account-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormatCurrencyPipe, SkeletonComponent],
  template: `
    <div class="page fade-in">
      <div class="page-header">
        <div>
          <a routerLink="/client/accounts" class="back-link">← Mes comptes</a>
          <h1 class="page-title">Détail du compte</h1>
        </div>
      </div>

      <div *ngIf="isLoading">
        <app-skeleton type="cards" [count]="1"></app-skeleton>
        <div style="margin-top:16px"></div>
        <app-skeleton type="list" [count]="5"></app-skeleton>
      </div>

      <div *ngIf="error && !isLoading" class="error-state">
        <p>❌ {{ error }}</p>
        <button class="btn btn-primary" (click)="loadData()">🔄 Réessayer</button>
      </div>

      <div *ngIf="!isLoading && !error">
        <!-- Carte compte -->
        <div class="account-hero" *ngIf="account">
          <div class="account-hero__type">{{ account.type === 'COURANT' ? '💳 Compte Courant' : '🏦 Compte Épargne' }}</div>
          <div class="account-hero__number">{{ account.accountNumber }}</div>
          <div class="account-hero__balance">{{ account.balance | formatCurrency:account.currency }}</div>
          <div class="account-hero__status">
            <span class="badge" [class.badge-success]="account.status==='ACTIVE'"
                  [class.badge-warning]="account.status==='SUSPENDED'"
                  [class.badge-danger]="account.status==='CLOSED'">
              {{ account.status === 'ACTIVE' ? 'Actif' : account.status === 'SUSPENDED' ? 'Suspendu' : 'Fermé' }}
            </span>
          </div>
        </div>

        <!-- Actions rapides -->
        <div class="quick-row" *ngIf="account?.status === 'ACTIVE'">
          <a routerLink="/client/transfer" class="quick-action-btn">
            <span>💸</span> Virement
          </a>
          <a routerLink="/client/transactions" class="quick-action-btn">
            <span>📄</span> Historique complet
          </a>
        </div>

        <!-- Transactions récentes -->
        <div class="card">
          <div class="section-header">
            <h2 class="section-title">🕐 Transactions récentes</h2>
          </div>

          <div *ngIf="transactions.length === 0" class="empty-state">
            <div class="icon">📭</div>
            <h3>Aucune transaction</h3>
          </div>

          <div class="tx-list" *ngIf="transactions.length > 0">
            <div *ngFor="let tx of transactions" class="tx-row">
              <div class="tx-icon-wrap" [class.credit]="tx.type==='CREDIT'" [class.debit]="tx.type==='DEBIT'">
                {{ tx.type === 'CREDIT' ? '↑' : '↓' }}
              </div>
              <div class="tx-body">
                <div class="tx-main">
                  <span class="tx-name">{{ tx.counterpartName || tx.description }}</span>
                  <span class="tx-amount" [class.amount-credit]="tx.type==='CREDIT'" [class.amount-debit]="tx.type==='DEBIT'">
                    {{ tx.type === 'DEBIT' ? '-' : '+' }}{{ tx.amount | formatCurrency:tx.currency }}
                  </span>
                </div>
                <div class="tx-sub">
                  <span class="tx-date">{{ tx.date | date:'dd/MM/yyyy' }}</span>
                  <span class="badge badge-success" *ngIf="tx.status==='COMPLETED'">Complété</span>
                  <span class="badge badge-warning" *ngIf="tx.status==='PENDING'">En attente</span>
                  <span class="badge badge-danger" *ngIf="tx.status==='FAILED'">Échoué</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-header { margin-bottom: 20px; }
    .back-link { font-size: 0.875rem; color: var(--primary-desert); font-weight: 600; display: block; margin-bottom: 8px; }
    .back-link:hover { text-decoration: underline; }

    .account-hero {
      background: linear-gradient(135deg, var(--secondary-desert), var(--primary-desert), var(--accent-amber));
      border-radius: var(--radius-lg); padding: 32px 24px; color: #fff;
      margin-bottom: 16px; box-shadow: 0 8px 24px rgba(217,119,6,0.3);
    }
    .account-hero__type { font-size: 0.85rem; opacity: 0.85; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 8px; }
    .account-hero__number { font-family: monospace; font-size: 1.1rem; font-weight: 700; letter-spacing: 0.05em; margin-bottom: 16px; opacity: 0.9; }
    .account-hero__balance { font-size: 2.5rem; font-weight: 900; margin-bottom: 12px; }
    .account-hero__status {}

    .quick-row { display: flex; gap: 12px; margin-bottom: 16px; }
    .quick-action-btn {
      flex: 1; display: flex; align-items: center; justify-content: center; gap: 8px;
      padding: 14px; background: var(--bg-white); border-radius: var(--radius-md);
      box-shadow: var(--shadow-sm); text-decoration: none; color: var(--text-dark);
      font-weight: 600; font-size: 0.875rem; transition: var(--transition);
    }
    .quick-action-btn:hover { transform: translateY(-2px); box-shadow: var(--shadow-md); color: var(--primary-desert); }

    .tx-list { display: flex; flex-direction: column; gap: 0; }
    .tx-row { display: flex; align-items: center; gap: 14px; padding: 14px 0; border-bottom: 1px solid rgba(0,0,0,0.05); }
    .tx-row:last-child { border-bottom: none; }
    .tx-icon-wrap { width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.1rem; font-weight: 700; flex-shrink: 0; }
    .tx-icon-wrap.credit { background: rgba(16,185,129,0.12); color: var(--color-success); }
    .tx-icon-wrap.debit  { background: rgba(239,68,68,0.12); color: var(--color-danger); }
    .tx-body { flex: 1; min-width: 0; }
    .tx-main { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 4px; }
    .tx-name { font-weight: 600; font-size: 0.875rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .tx-amount { font-weight: 700; font-size: 0.875rem; white-space: nowrap; }
    .tx-sub { display: flex; align-items: center; gap: 8px; }
    .tx-date { font-size: 0.75rem; color: var(--text-muted); }

    @media (max-width: 480px) { .account-hero__balance { font-size: 1.75rem; } }
  `]
})
export class AccountDetailComponent implements OnInit {

  private readonly route          = inject(ActivatedRoute);
  private readonly accountService = inject(AccountService);
  private readonly txService      = inject(TransactionService);

  isLoading = true;
  error: string | null = null;
  account: Account | null = null;
  transactions: Transaction[] = [];

  ngOnInit(): void { this.loadData(); }

  loadData(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) { this.error = 'Identifiant de compte invalide.'; this.isLoading = false; return; }

    this.isLoading = true;
    this.error = null;

    forkJoin({
      account:      this.accountService.getAccountById(id),
      transactions: this.txService.getUserTransactions({ accountId: id, size: 10, page: 0 })
    }).pipe(finalize(() => this.isLoading = false)).subscribe({
      next: ({ account, transactions }) => {
        this.account      = account;
        this.transactions = transactions.content;
      },
      error: err => this.error = err?.message || 'Erreur de chargement du compte.'
    });
  }
}
