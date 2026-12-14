import { Service, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';

import {
  AccountPublic,
  AuthResponse,
  LoginRequest,
  RegisterRequest,
} from '../interfaces/interfaces';
import { HTTPService } from './http.service';

@Service()
export class AuthService {
  private readonly httpService = inject(HTTPService);
  private readonly storageKey = 'authUser';
  readonly currentUser = signal<AccountPublic | null>(this.readUser());

  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.httpService.register(request).pipe(tap((response) => this.setUser(response.user)));
  }

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.httpService.login(request).pipe(tap((response) => this.setUser(response.user)));
  }

  logout(): void {
    sessionStorage.removeItem(this.storageKey);
    this.currentUser.set(null);
  }

  isAuthenticated(): boolean {
    return this.currentUser() !== null;
  }

  getCurrentUser(): AccountPublic | null {
    return this.currentUser();
  }

  private setUser(user: AccountPublic): void {
    sessionStorage.setItem(this.storageKey, JSON.stringify(user));
    this.currentUser.set(user);
  }

  private readUser(): AccountPublic | null {
    const raw = sessionStorage.getItem(this.storageKey);

    if (!raw) {
      return null;
    }

    try {
      const value: unknown = JSON.parse(raw);

      if (
        typeof value === 'object' &&
        value !== null &&
        typeof (value as { id?: unknown }).id === 'string' &&
        typeof (value as { name?: unknown }).name === 'string' &&
        typeof (value as { email?: unknown }).email === 'string'
      ) {
        return value as AccountPublic;
      }
    } catch {
      return null;
    }

    return null;
  }
}
