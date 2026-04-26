// src/app/core/services/auth.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, throwError } from 'rxjs';
import { tap, catchError, finalize, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { AuthRequest, AuthResponse, User, RegisterRequest } from '../../shared/models/user.model';
import { ApiResponse } from '../../shared/models/api-response.model';
import { LoadingService } from './loading.service';

@Injectable({ providedIn: 'root' })
export class AuthService {

  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly loading = inject(LoadingService);
  private readonly apiUrl = environment.apiUrl;

  /**
   * Connexion utilisateur
   * POST /api/auth/login
   */
  login(data: AuthRequest): Observable<AuthResponse> {
    this.loading.show();
    return this.http.post<ApiResponse<AuthResponse>>(`${this.apiUrl}/auth/login`, data).pipe(
      map(response => response.data),
      tap(response => {
        // Stocker les informations de session
        localStorage.setItem('token', response.token);
        localStorage.setItem('role', response.role);
        localStorage.setItem('userId', response.userId);
        localStorage.setItem('email', response.email);
        localStorage.setItem('tokenExpiry', String(Date.now() + response.expiresIn * 1000));

        // Redirection selon le rôle
        if (response.role === 'ADMIN' || response.role === 'SUPER_ADMIN') {
          this.router.navigate(['/admin/dashboard']);
        } else {
          this.router.navigate(['/client/dashboard']);
        }
      }),
      catchError(err => throwError(() => err)),
      finalize(() => this.loading.hide())
    );
  }

  /**
   * Inscription
   * POST /api/auth/register
   */
  register(data: RegisterRequest): Observable<User> {
    this.loading.show();
    return this.http.post<ApiResponse<User>>(`${this.apiUrl}/auth/register`, data).pipe(
      map(response => response.data),
      catchError(err => throwError(() => err)),
      finalize(() => this.loading.hide())
    );
  }

  /**
   * Déconnexion
   */
  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('userId');
    localStorage.removeItem('email');
    localStorage.removeItem('tokenExpiry');
    this.router.navigate(['/login']);
  }

  /**
   * Récupérer le token JWT
   */
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  /**
   * Vérifier si l'utilisateur est connecté (token valide + non expiré)
   */
  isLoggedIn(): boolean {
    const token = this.getToken();
    if (!token) return false;

    const expiry = localStorage.getItem('tokenExpiry');
    if (!expiry) return false;

    return Date.now() < parseInt(expiry, 10);
  }

  /**
   * Récupérer le rôle de l'utilisateur connecté
   */
  getRole(): 'ADMIN' | 'SUPER_ADMIN' | 'USER' | null {
    return localStorage.getItem('role') as 'ADMIN' | 'SUPER_ADMIN' | 'USER' | null;
  }

  /**
   * Récupérer l'ID de l'utilisateur connecté
   */
  getUserId(): string | null {
    return localStorage.getItem('userId');
  }

  /**
   * Récupérer le profil de l'utilisateur connecté
   * GET /api/auth/me
   */
  getCurrentUser(): Observable<User> {
    return this.http.get<ApiResponse<User>>(`${this.apiUrl}/auth/me`).pipe(
      map(response => response.data),
      catchError(err => throwError(() => err))
    );
  }
}
