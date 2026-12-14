import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

import { BlockUsers } from '../../components/block-users/block-users';
import { Button } from '../../shared/components/button/button';
import { AuthService } from '../../shared/services/auth.service';

@Component({
  imports: [BlockUsers, Button],
  selector: 'app-admin',
  styleUrl: './admin.css',
  templateUrl: './admin.html',
})
export class Admin {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly user = this.authService.currentUser;
  readonly isAuthorized = signal(this.authService.isAuthenticated());

  logout = (): void => {
    this.authService.logout();
    this.isAuthorized.set(false);
    void this.router.navigate(['/auth/login']);
  };
}
