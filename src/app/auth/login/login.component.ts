// src/app/auth/login/login.component.ts
import { Component, inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterModule } from "@angular/router";
import { FormsModule } from "@angular/forms";
import { AuthService } from "../../core/services/auth.service";
import { ToastService } from "../../core/services/toast.service";
import { AuthRequest } from "../../shared/models/user.model";

@Component({
  selector: "app-login",
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: "./login.component.html",
  styleUrls: ["./login.component.css"],
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  formData: AuthRequest = { email: "", password: "" };
  showPassword = false;
  isLoading = false;
  error: string | null = null;

  onSubmit(): void {
    if (!this.formData.email || !this.formData.password) {
      this.error = "Veuillez remplir tous les champs.";
      return;
    }

    this.isLoading = true;
    this.error = null;

    this.auth.login(this.formData).subscribe({
      next: () => {
        // La redirection est gérée dans AuthService
      },
      error: (err) => {
        this.isLoading = false;
        this.error = err?.error?.message || "Email ou mot de passe incorrect.";
      },
    });
  }
}
