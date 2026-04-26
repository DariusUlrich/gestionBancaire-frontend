// src/app/features/admin/settings/settings.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { UserService } from '../../../core/services/user.service';
import { ToastService } from '../../../core/services/toast.service';
import { UpdateProfileRequest, ChangePasswordRequest } from '../../../shared/models/user.model';

@Component({
  selector: 'app-admin-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.css']
})
export class AdminSettingsComponent implements OnInit {

  private readonly userService = inject(UserService);
  private readonly toast       = inject(ToastService);

  activeTab: 'profil' | 'securite' | 'preferences' = 'profil';

  isLoadingProfile = true;
  isSavingProfile  = false;
  isSavingPassword = false;

  profileForm: UpdateProfileRequest = { firstName: '', lastName: '', phone: '', address: '' };
  profileEmail = '';
  profileAvatar: string | null = null;

  passwordForm: ChangePasswordRequest = { currentPassword: '', newPassword: '', confirmPassword: '' };
  passwordError: string | null = null;

  /* Préférences — localStorage uniquement */
  prefs = {
    darkMode:  false,
    language:  'fr',
    currency:  'FCFA',
    emailNotif: true
  };

  ngOnInit(): void {
    this.loadPrefs();
    this.loadProfile();
  }

  loadProfile(): void {
    this.isLoadingProfile = true;
    this.userService.getProfile().pipe(
      finalize(() => this.isLoadingProfile = false)
    ).subscribe({
      next: user => {
        this.profileForm = { firstName: user.firstName, lastName: user.lastName, phone: user.phone, address: user.address };
        this.profileEmail  = user.email;
        this.profileAvatar = user.avatar;
      },
      error: () => {}
    });
  }

  saveProfile(): void {
    this.isSavingProfile = true;
    this.userService.updateProfile(this.profileForm).pipe(
      finalize(() => this.isSavingProfile = false)
    ).subscribe({
      next: () => this.toast.show('Profil mis à jour avec succès.', 'success'),
      error: () => {}
    });
  }

  savePassword(): void {
    this.passwordError = null;
    if (this.passwordForm.newPassword !== this.passwordForm.confirmPassword) {
      this.passwordError = 'Les mots de passe ne correspondent pas.';
      return;
    }
    if (this.passwordForm.newPassword.length < 8) {
      this.passwordError = 'Le mot de passe doit contenir au moins 8 caractères.';
      return;
    }

    this.isSavingPassword = true;
    this.userService.changePassword(this.passwordForm).pipe(
      finalize(() => this.isSavingPassword = false)
    ).subscribe({
      next: () => {
        this.toast.show('Mot de passe modifié avec succès.', 'success');
        this.passwordForm = { currentPassword: '', newPassword: '', confirmPassword: '' };
      },
      error: () => {}
    });
  }

  loadPrefs(): void {
    try {
      const saved = localStorage.getItem('ennedi_prefs');
      if (saved) this.prefs = { ...this.prefs, ...JSON.parse(saved) };
      this.applyDarkMode();
    } catch {}
  }

  savePrefs(): void {
    localStorage.setItem('ennedi_prefs', JSON.stringify(this.prefs));
    this.applyDarkMode();
    this.toast.show('Préférences sauvegardées.', 'success');
  }

  applyDarkMode(): void {
    document.body.classList.toggle('dark-mode', this.prefs.darkMode);
  }

  getInitials(): string {
    const firstName = this.profileForm?.firstName || '';
    const lastName = this.profileForm?.lastName || '';
    return `${firstName[0] ?? ''}${lastName[0] ?? ''}`.toUpperCase();
  }
}
