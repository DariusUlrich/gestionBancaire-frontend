// src/app/app.routes.ts
import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [

  /* ── Racine ── */
  { path: '', redirectTo: '/login', pathMatch: 'full' },

  /* ── Auth ── */
  {
    path: 'login',
    loadComponent: () => import('./auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./auth/register/register.component').then(m => m.RegisterComponent)
  },

  /* ── Espace ADMIN ── */
  {
    path: 'admin',
    loadComponent: () => import('./layout/admin-layout/admin-layout.component').then(m => m.AdminLayoutComponent),
    canActivate: [authGuard, roleGuard('ADMIN')],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/admin/dashboard/dashboard.component').then(m => m.AdminDashboardComponent),
        data: {
          pageConfig: {
            title: 'Tableau de bord',
            description: 'Vue d\'ensemble de votre plateforme bancaire',
            bgImage: 'assets/images/desert-dashboard.jpg'
          }
        }
      },
      {
        path: 'transactions',
        loadComponent: () => import('./features/admin/transactions/transactions.component').then(m => m.AdminTransactionsComponent),
        data: {
          pageConfig: {
            title: 'Transactions',
            description: 'Gérez et consultez toutes les transactions',
            bgImage: 'assets/images/desert-transactions.jpg'
          }
        }
      },
      {
        path: 'accounts',
        loadComponent: () => import('./features/admin/accounts/accounts.component').then(m => m.AdminAccountsComponent),
        data: {
          pageConfig: {
            title: 'Comptes',
            description: 'Gérez tous les comptes bancaires',
            bgImage: 'assets/images/desert-accounts.jpg'
          }
        }
      },
      {
        path: 'users',
        loadComponent: () => import('./features/admin/users/users.component').then(m => m.AdminUsersComponent),
        data: {
          pageConfig: {
            title: 'Utilisateurs',
            description: 'Gestion des utilisateurs du système',
            bgImage: 'assets/images/desert-users.jpg'
          }
        }
      },
      {
        path: 'reports',
        loadComponent: () => import('./features/admin/reports/reports.component').then(m => m.AdminReportsComponent)
      },
      {
        path: 'notifications',
        loadComponent: () => import('./features/admin/notifications/notifications.component').then(m => m.AdminNotificationsComponent),
        data: {
          pageConfig: {
            title: 'Notifications',
            description: 'Centre de notifications système',
            bgImage: 'assets/images/desert-notifications.jpg'
          }
        }
      },
      {
        path: 'audit',
        loadComponent: () => import('./features/admin/audit-logs/audit-logs.component').then(m => m.AuditLogsComponent)
      },
      {
        path: 'settings',
        loadComponent: () => import('./features/admin/settings/settings.component').then(m => m.AdminSettingsComponent)
      }
    ]
  },

  /* ── Espace CLIENT ── */
  {
    path: 'client',
    loadComponent: () => import('./layout/client-layout/client-layout.component').then(m => m.ClientLayoutComponent),
    canActivate: [authGuard, roleGuard('USER')],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/client/dashboard/dashboard.component').then(m => m.ClientDashboardComponent)
      },
      {
        path: 'accounts',
        loadComponent: () => import('./features/client/accounts/accounts.component').then(m => m.ClientAccountsComponent)
      },
      {
        path: 'accounts/:id',
        loadComponent: () => import('./features/client/accounts/account-detail.component').then(m => m.AccountDetailComponent)
      },
      {
        path: 'transfer',
        loadComponent: () => import('./features/client/transfer/transfer.component').then(m => m.ClientTransferComponent)
      },
      {
        path: 'transactions',
        loadComponent: () => import('./features/client/transactions/transactions.component').then(m => m.ClientTransactionsComponent)
      },
      {
        path: 'notifications',
        loadComponent: () => import('./features/client/notifications/notifications.component').then(m => m.ClientNotificationsComponent)
      },
      {
        path: 'profile',
        loadComponent: () => import('./features/client/profile/profile.component').then(m => m.ClientProfileComponent)
      }
    ]
  },

  /* ── Accès refusé ── */
  {
    path: 'unauthorized',
    loadComponent: () => import('./auth/login/login.component').then(m => m.LoginComponent)
  },

  /* ── Wildcard ── */
  { path: '**', redirectTo: '/login' }
];
