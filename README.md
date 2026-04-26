# 🏜️ ENNEDI BANK — Frontend Angular 17

Application bancaire complète avec **Dashboard Administrateur** et **Espace Client**, construite avec Angular 17 (standalone components + signals), Chart.js, et un backend Spring Boot.

---

## 📋 Sommaire

- [Stack technique](#stack-technique)
- [Prérequis](#prérequis)
- [Installation](#installation)
- [Configuration du backend](#configuration-du-backend)
- [Structure du projet](#structure-du-projet)
- [Endpoints API attendus](#endpoints-api-attendus)
- [Fonctionnalités](#fonctionnalités)
- [Design System](#design-system)
- [Variables d'environnement](#variables-denvironnement)

---

## 🛠️ Stack technique

| Technologie     | Version   | Rôle                              |
|-----------------|-----------|-----------------------------------|
| Angular         | 17+       | Framework principal               |
| TypeScript      | 5.4+      | Typage strict (aucun `any`)       |
| RxJS            | 7.8+      | Gestion des flux asynchrones      |
| Chart.js        | 4.4+      | Graphiques et visualisations      |
| ng2-charts      | 6.0+      | Wrapper Angular pour Chart.js     |
| HttpClient      | (Angular) | Tous les appels REST              |
| CSS3 pur        | —         | Pas de framework CSS externe      |

---

## ✅ Prérequis

- **Node.js** ≥ 18.x
- **npm** ≥ 9.x
- **Angular CLI** ≥ 17.x
- **Backend Spring Boot** démarré sur `http://localhost:8080`

---

## 🚀 Installation

```bash
# 1. Cloner le dépôt
git clone https://github.com/votre-repo/ennedi-bank.git
cd ennedi-bank

# 2. Installer les dépendances
npm install

# 3. Démarrer en mode développement
npm start
# ou
ng serve

# L'application sera disponible sur http://localhost:4200
```

### Build de production

```bash
npm run build:prod
# Les fichiers seront générés dans dist/ennedi-bank/
```

---

## ⚙️ Configuration du backend

### URL de l'API

Le fichier `src/environments/environment.ts` contient l'URL de base :

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api'   // ← Modifier ici si nécessaire
};
```

Pour la production, modifier `src/environments/environment.prod.ts` :

```typescript
export const environment = {
  production: true,
  apiUrl: 'https://votre-domaine.com/api'   // ← URL production
};
```

### CORS (Spring Boot)

Votre backend doit autoriser les requêtes depuis `http://localhost:4200` :

```java
@Configuration
public class CorsConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
            .allowedOrigins("http://localhost:4200", "https://votre-domaine.com")
            .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
            .allowedHeaders("*")
            .allowCredentials(true);
    }
}
```

---

## 📁 Structure du projet

```
src/app/
├── core/
│   ├── services/          # AuthService, AccountService, TransactionService...
│   ├── interceptors/      # JWT + gestion erreurs HTTP
│   └── guards/            # AuthGuard + RoleGuard
│
├── shared/
│   ├── components/        # StatCard, Toast, Loader, Skeleton, ConfirmModal
│   ├── models/            # Interfaces TypeScript (User, Account, Transaction...)
│   └── pipes/             # FormatCurrencyPipe
│
├── layout/
│   ├── admin-layout/      # Layout + sidebar + header admin
│   └── client-layout/     # Layout + sidebar + header + bottom-nav client
│
├── features/
│   ├── admin/             # Dashboard, Transactions, Comptes, Users, Rapports...
│   └── client/            # Dashboard, Comptes, Virement, Transactions, Profil...
│
├── auth/                  # Login + Register
├── app.routes.ts          # Routing lazy-loaded
└── app.config.ts          # Configuration Angular (interceptors, providers)
```

---

## 🌐 Endpoints API attendus

### Authentification

| Méthode | Endpoint              | Description                    |
|---------|-----------------------|--------------------------------|
| POST    | `/api/auth/login`     | Connexion → retourne JWT       |
| POST    | `/api/auth/register`  | Inscription                    |
| GET     | `/api/auth/me`        | Profil utilisateur connecté    |

### Comptes

| Méthode | Endpoint                        | Description              |
|---------|---------------------------------|--------------------------|
| GET     | `/api/accounts`                 | Liste paginée (admin)    |
| GET     | `/api/accounts/my`              | Comptes du client        |
| GET     | `/api/accounts/:id`             | Détail d'un compte       |
| POST    | `/api/accounts`                 | Créer un compte          |
| PUT     | `/api/accounts/:id/suspend`     | Suspendre                |
| PUT     | `/api/accounts/:id/activate`    | Réactiver                |
| DELETE  | `/api/accounts/:id`             | Supprimer                |

### Transactions

| Méthode | Endpoint                           | Description                   |
|---------|------------------------------------|-------------------------------|
| GET     | `/api/transactions`                | Liste paginée (admin)         |
| GET     | `/api/transactions/my`             | Transactions du client        |
| GET     | `/api/transactions/recent`         | 5 dernières (admin)           |
| GET     | `/api/transactions/my/recent`      | 5 dernières (client)          |
| POST    | `/api/transactions/transfer`       | Effectuer un virement         |
| GET     | `/api/transactions/export/csv`     | Export CSV                    |
| GET     | `/api/transactions/export/pdf`     | Export PDF                    |

### Utilisateurs

| Méthode | Endpoint                  | Description              |
|---------|---------------------------|--------------------------|
| GET     | `/api/users`              | Liste paginée (admin)    |
| GET     | `/api/users/profile`      | Profil connecté          |
| PUT     | `/api/users/profile`      | Modifier profil          |
| PUT     | `/api/users/password`     | Changer mot de passe     |
| PUT     | `/api/users/:id/block`    | Bloquer un utilisateur   |
| PUT     | `/api/users/:id/activate` | Activer un utilisateur   |
| POST    | `/api/users/avatar`       | Upload avatar (multipart)|

### Notifications

| Méthode | Endpoint                           | Description              |
|---------|------------------------------------|--------------------------|
| GET     | `/api/notifications`               | Toutes (admin)           |
| GET     | `/api/notifications/my`            | Du client connecté       |
| GET     | `/api/notifications/count/unread`  | Nombre non lues          |
| PUT     | `/api/notifications/:id/read`      | Marquer comme lue        |
| PUT     | `/api/notifications/read-all`      | Tout marquer comme lu    |
| DELETE  | `/api/notifications/:id`           | Supprimer                |
| DELETE  | `/api/notifications/all`           | Tout supprimer           |

### Rapports

| Méthode | Endpoint                          | Description                    |
|---------|-----------------------------------|--------------------------------|
| GET     | `/api/reports/dashboard/stats`    | KPIs admin                     |
| GET     | `/api/reports/client/stats`       | KPIs client                    |
| GET     | `/api/reports/monthly-revenue`    | Revenus/dépenses 12 mois       |
| GET     | `/api/reports/transactions/by-type` | Débit vs Crédit              |
| GET     | `/api/reports/top-clients`        | Top 5 clients par volume       |
| GET     | `/api/reports/activity/12months`  | Activité transactionnelle      |

### Audit

| Méthode | Endpoint          | Description               |
|---------|-------------------|---------------------------|
| GET     | `/api/audit-logs` | Logs paginés + filtres    |

---

## 🎨 Fonctionnalités

### Dashboard Admin
- 4 StatCards dynamiques (solde total, transactions, clients, échecs)
- Bar Chart revenus vs dépenses (12 mois) via Chart.js
- Tableau des 5 dernières transactions
- Chargement en parallèle avec `forkJoin`

### Gestion des transactions (Admin)
- Liste paginée avec filtres (type, statut, dates, recherche)
- Debounce 300ms sur la recherche textuelle
- Export CSV et PDF (téléchargement automatique)

### Gestion des comptes (Admin)
- CRUD complet avec modal de confirmation
- Suspension / réactivation / suppression

### Gestion des utilisateurs (Admin)
- Création, modification, blocage, suppression
- Modal formulaire réutilisable

### Rapports (Admin)
- Line chart activité 12 mois
- Doughnut chart Débit/Crédit
- Bar chart horizontal Top 5 clients
- KPIs textuels (taux de réussite, croissance)

### Audit Logs (Admin)
- Table complète avec filtres sévérité/dates/recherche
- Code couleur par niveau de sévérité

### Dashboard Client
- StatCards personnalisées
- Actions rapides (virement, comptes, historique)
- Line chart dépenses/revenus 6 mois

### Virement Client (3 étapes)
- Étape 1 : formulaire avec validation solde en temps réel
- Calcul des frais côté frontend (COURANT 1,5%, ÉPARGNE 0,5%)
- Étape 2 : récapitulatif de confirmation
- Étape 3 : succès avec référence de transaction

### Transactions Client
- Liste mobile-friendly avec tap pour détail complet
- Bottom sheet (mobile) / modale (desktop)

### Profil Client + Admin
- 3 onglets : Profil, Sécurité, Préférences
- Upload avatar (multipart/form-data)
- Dark mode (stocké en localStorage)

---

## 🎨 Design System

### Palette de couleurs

```css
--primary-desert:   #D97706;  /* Ambre désert */
--secondary-desert: #A65215;  /* Ocre foncé   */
--accent-amber:     #F59E0B;  /* Ambre clair  */
--bg-cream:         #FFF7ED;  /* Crème sable  */
--color-success:    #10B981;
--color-danger:     #EF4444;
--color-warning:    #F59E0B;
--color-info:       #3B82F6;
```

### Breakpoints responsive

| Breakpoint | Taille       | Comportement                            |
|------------|--------------|-----------------------------------------|
| Mobile     | < 768px      | Sidebar cachée, bottom nav fixe         |
| Tablette   | 768–1023px   | Sidebar icons-only (70px)               |
| Desktop    | ≥ 1024px     | Sidebar complète (260px)               |

---

## 🔐 Sécurité

- **JWT** stocké dans `localStorage` avec vérification d'expiration
- **Intercepteur JWT** : injecte automatiquement `Authorization: Bearer {token}`
- **Intercepteur erreurs** : gestion centralisée (401 → redirection login)
- **Guards** : `authGuard` + `roleGuard('ADMIN'|'USER')` sur toutes les routes protégées
- **Lazy loading** : tous les modules chargés à la demande

---

## 🔄 Gestion des erreurs

Chaque composant affiche :
- **Skeleton loader** pendant le chargement
- **État d'erreur** avec message et bouton "Réessayer" si l'API échoue
- **Toast notifications** pour les actions (succès/erreur)
- **Confirm modal** avant les actions destructives

---

*ENNEDI BANK — Développé avec ❤️ et Angular 17*
