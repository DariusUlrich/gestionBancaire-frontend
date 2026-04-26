// src/app/features/client/profile/profile.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { UserService } from '../../../core/services/user.service';
import { ToastService } from '../../../core/services/toast.service';
import { UpdateProfileRequest, ChangePasswordRequest } from '../../../shared/models/user.model';

@Component({
  selector: 'app-client-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ClientProfileComponent implements OnInit {

  private readonly userService = inject(UserService);
  private readonly toast       = inject(ToastService);

  activeTab: 'profil' | 'securite' | 'preferences' = 'profil';

  isLoadingProfile = true;
  isSavingProfile  = false;
  isSavingPassword = false;
  isUploadingAvatar = false;

  profileForm: UpdateProfileRequest = { firstName: '', lastName: '', phone: '', address: '' };
  profileEmail = '';
  profileAvatar: string | null = null;
  profileBirthDate = '';

  passwordForm: ChangePasswordRequest = { currentPassword: '', newPassword: '', confirmPassword: '' };
  passwordError: string | null = null;

  prefs = { darkMode: false, language: 'fr', currency: 'FCFA', emailNotif: true };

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
        this.profileEmail     = user.email;
        this.profileAvatar    = user.avatar;
        this.profileBirthDate = user.birthDate;
      },
      error: () => {}
    });
  }

  onAvatarSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file  = input.files?.[0];
    if (!file) return;

    this.isUploadingAvatar = true;
    this.userService.uploadAvatar(file).pipe(
      finalize(() => this.isUploadingAvatar = false)
    ).subscribe({
      next: res => {
        this.profileAvatar = res.avatarUrl;
        this.toast.show('Photo de profil mise à jour.', 'success');
      },
      error: () => {}
    });
  }

  saveProfile(): void {
    this.isSavingProfile = true;
    this.userService.updateProfile(this.profileForm).pipe(
      finalize(() => this.isSavingProfile = false)
    ).subscribe({
      next: () => this.toast.show('Profil mis à jour.', 'success'),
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
      this.passwordError = 'Minimum 8 caractères requis.';
      return;
    }
    this.isSavingPassword = true;
    this.userService.changePassword(this.passwordForm).pipe(
      finalize(() => this.isSavingPassword = false)
    ).subscribe({
      next: () => {
        this.toast.show('Mot de passe modifié.', 'success');
        this.passwordForm = { currentPassword: '', newPassword: '', confirmPassword: '' };
      },
      error: () => {}
    });
  }

  loadPrefs(): void {
    try {
      const saved = localStorage.getItem('ennedi_prefs');
      if (saved) this.prefs = { ...this.prefs, ...JSON.parse(saved) };
      document.body.classList.toggle('dark-mode', this.prefs.darkMode);
    } catch {}
  }

  savePrefs(): void {
    localStorage.setItem('ennedi_prefs', JSON.stringify(this.prefs));
    document.body.classList.toggle('dark-mode', this.prefs.darkMode);
    this.toast.show('Préférences sauvegardées.', 'success');
  }

  getInitials(): string {
    return `${this.profileForm.firstName[0] ?? ''}${this.profileForm.lastName[0] ?? ''}`.toUpperCase();
  }
}
