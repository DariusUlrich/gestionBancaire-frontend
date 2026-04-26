// src/app/auth/register/register.component.ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { RegisterRequest } from '../../shared/models/user.model';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  private readonly auth   = inject(AuthService);
  private readonly toast  = inject(ToastService);
  private readonly router = inject(Router);

  formData: RegisterRequest & { confirmPassword: string } = {
    firstName: '', lastName: '', email: '',
    phone: '', password: '', confirmPassword: '',
    address: '', birthDate: ''
  };

  showPassword = false;
  isLoading = false;
  error: string | null = null;

  onSubmit(): void {
    if (this.formData.password !== this.formData.confirmPassword) {
      this.error = 'Les mots de passe ne correspondent pas.';
      return;
    }

    this.isLoading = true;
    this.error = null;

    const { confirmPassword, ...payload } = this.formData;

    this.auth.register(payload).subscribe({
      next: () => {
        this.toast.show('Compte créé avec succès ! Connectez-vous.', 'success');
        this.router.navigate(['/login']);
      },
      error: (err) => {
        this.isLoading = false;
        this.error = err?.error?.message || 'Erreur lors de la création du compte.';
      }
    });
  }
}
