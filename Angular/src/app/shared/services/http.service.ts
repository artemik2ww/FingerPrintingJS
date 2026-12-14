import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import {
  AuthResponse,
  DeleteResponse,
  LoginRequest,
  RegisterRequest,
  ScanRequest,
  ScanResponse,
  UserRecord,
} from '../interfaces/interfaces';

@Service()
export class HTTPService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  getUsers(): Observable<UserRecord[]> {
    return this.http.get<UserRecord[]>(`${this.apiUrl}/users`);
  }

  getUser(id: string): Observable<UserRecord> {
    return this.http.get<UserRecord>(`${this.apiUrl}/users/${id}`);
  }

  saveScan(request: ScanRequest): Observable<ScanResponse> {
    return this.http.post<ScanResponse>(`${this.apiUrl}/users/scan`, request);
  }

  deleteUser(id: string): Observable<DeleteResponse> {
    return this.http.delete<DeleteResponse>(`${this.apiUrl}/users/${id}`);
  }

  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/auth/register`, request);
  }

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/auth/login`, request);
  }
}
