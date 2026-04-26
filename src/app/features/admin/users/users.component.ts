// src/app/features/admin/users/users.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { UserService } from '../../../core/services/user.service';
import { ToastService } from '../../../core/services/toast.service';
import { User, CreateUserRequest } from '../../../shared/models/user.model';
import { PageResponse } from '../../../shared/models/api-response.model';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { ConfirmModalComponent } from '../../../shared/components/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule, SkeletonComponent, ConfirmModalComponent],
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.css']
})
export class AdminUsersComponent implements OnInit {

  private readonly userService = inject(UserService);
  private readonly toast       = inject(ToastService);

  isLoading = true;
  error: string | null = null;

  page: PageResponse<User> | null = null;
  currentPage = 0;
  pageSize = 10;
  searchQuery = '';

  /* Modal création / édition */
  showFormModal = false;
  isEditMode = false;
  selectedUserId: string | null = null;
  isSaving = false;

  userForm: CreateUserRequest = {
    firstName: '', lastName: '', email: '',
    phone: '', password: '', address: '',
    birthDate: '', role: 'USER'
  };

  /* Modal confirmation */
  showConfirm = false;
  confirmTitle = '';
  confirmMessage = '';
  confirmAction: (() => void) | null = null;

  ngOnInit(): void { this.loadUsers(); }

  loadUsers(): void {
    this.isLoading = true;
    this.error = null;
    const filters = this.searchQuery ? { search: this.searchQuery } : undefined;
    this.userService.getAllUsers(this.currentPage, this.pageSize, filters).pipe(
      finalize(() => this.isLoading = false)
    ).subscribe({
      next: data => this.page = data,
      error: err => this.error = err?.message || 'Erreur de chargement.'
    });
  }

  goToPage(p: number): void {
    if (!this.page || p < 0 || p >= this.page.totalPages) return;
    this.currentPage = p;
    this.loadUsers();
  }

  get pages(): number[] {
    return this.page ? Array.from({ length: this.page.totalPages }, (_, i) => i) : [];
  }

  openCreate(): void {
    this.isEditMode = false;
    this.selectedUserId = null;
    this.userForm = { firstName: '', lastName: '', email: '', phone: '', password: '', address: '', birthDate: '', role: 'USER' };
    this.showFormModal = true;
  }

  openEdit(user: User): void {
    this.isEditMode = true;
    this.selectedUserId = user.id;
    this.userForm = {
      firstName: user.firstName, lastName: user.lastName,
      email: user.email, phone: user.phone,
      password: '', address: user.address,
      birthDate: user.birthDate, role: user.role
    };
    this.showFormModal = true;
  }

  submitForm(): void {
    this.isSaving = true;
    const obs = this.isEditMode && this.selectedUserId
      ? this.userService.updateUser(this.selectedUserId, this.userForm)
      : this.userService.createUser(this.userForm);

    obs.subscribe({
      next: () => {
        this.toast.show(this.isEditMode ? 'Utilisateur modifié.' : 'Utilisateur créé.', 'success');
        this.showFormModal = false;
        this.isSaving = false;
        this.loadUsers();
      },
      error: () => { this.isSaving = false; }
    });
  }

  confirmBlock(user: User): void {
    this.confirmTitle   = 'Bloquer l\'utilisateur';
    this.confirmMessage = `Bloquer le compte de ${user.firstName} ${user.lastName} ?`;
    this.confirmAction  = () => {
      this.userService.blockUser(user.id).subscribe({
        next: () => { this.toast.show('Utilisateur bloqué.', 'success'); this.loadUsers(); }
      });
    };
    this.showConfirm = true;
  }

  confirmActivate(user: User): void {
    this.confirmTitle   = 'Activer l\'utilisateur';
    this.confirmMessage = `Réactiver le compte de ${user.firstName} ${user.lastName} ?`;
    this.confirmAction  = () => {
      this.userService.activateUser(user.id).subscribe({
        next: () => { this.toast.show('Utilisateur activé.', 'success'); this.loadUsers(); }
      });
    };
    this.showConfirm = true;
  }

  confirmDelete(user: User): void {
    this.confirmTitle   = 'Supprimer l\'utilisateur';
    this.confirmMessage = `Supprimer définitivement ${user.firstName} ${user.lastName} ? Cette action est irréversible.`;
    this.confirmAction  = () => {
      this.userService.deleteUser(user.id).subscribe({
        next: () => { this.toast.show('Utilisateur supprimé.', 'success'); this.loadUsers(); }
      });
    };
    this.showConfirm = true;
  }

  runConfirm(): void { this.confirmAction?.(); this.showConfirm = false; }

  getInitials(user: User): string {
    const firstName = user?.firstName || '';
    const lastName = user?.lastName || '';
    return `${firstName[0] ?? ''}${lastName[0] ?? ''}`.toUpperCase();
  }

  getStatusBadge(status: string): string {
    return status === 'ACTIVE' ? 'badge-success' : 'badge-danger';
  }
}
