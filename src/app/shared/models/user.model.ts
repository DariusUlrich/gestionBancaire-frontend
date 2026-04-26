// src/app/shared/models/user.model.ts
export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  birthDate: string;
  role: 'ADMIN' | 'SUPER_ADMIN' | 'USER';
  status: 'ACTIVE' | 'BLOCKED';
  avatar: string | null;
  createdAt: string;
}

export interface AuthRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  type: string;
  userId: string;
  email: string;
  role: 'ADMIN' | 'SUPER_ADMIN' | 'USER';
  expiresIn: number;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  address: string;
  birthDate: string;
}

export interface CreateUserRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  address: string;
  birthDate: string;
  role: 'ADMIN' | 'SUPER_ADMIN' | 'USER';
}

export interface UpdateProfileRequest {
  firstName: string;
  lastName: string;
  phone: string;
  address: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}
