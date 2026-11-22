import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { tap } from 'rxjs';
import { API } from './api';

export interface AuthUser {
  nom: string;
  role: string;
}

export interface AuthResponse extends AuthUser {
  token: string;
}

export interface RegisterData {
  nom: string;
  email: string;
  telephone: string;
  adresse: string;
  password: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  readonly user = signal<AuthUser | null>(this.readUser());

  login(email: string, password: string) {
    return this.http
      .post<AuthResponse>(`${API}/auth/login`, { email, password })
      .pipe(tap((response) => this.saveSession(response)));
  }

  register(data: RegisterData) {
    return this.http
      .post<AuthResponse>(`${API}/auth/register`, data)
      .pipe(tap((response) => this.saveSession(response)));
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.user.set(null);
  }

  isLoggedIn(): boolean {
    return Boolean(localStorage.getItem('token'));
  }

  setUser(user: AuthUser): void {
    localStorage.setItem('user', JSON.stringify(user));
    this.user.set(user);
  }

  private saveSession(response: AuthResponse): void {
    localStorage.setItem('token', response.token);
    this.setUser({ nom: response.nom, role: response.role });
  }

  private readUser(): AuthUser | null {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      return null;
    }

    try {
      const user: unknown = JSON.parse(storedUser);
      if (
        typeof user === 'object' &&
        user !== null &&
        'nom' in user &&
        'role' in user &&
        typeof user.nom === 'string' &&
        typeof user.role === 'string'
      ) {
        return { nom: user.nom, role: user.role };
      }
    } catch {
      return null;
    }

    return null;
  }
}
