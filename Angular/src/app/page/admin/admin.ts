import { Component, inject, signal } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { BlockUsers } from '../../components/block-users/block-users';
import { Button } from '../../shared/components/button/button';
import { MainInput } from '../../shared/components/main-input/main-input';
import { environment } from '../../../environments/environment';

@Component({
  imports: [BlockUsers, Button, MainInput],
  selector: 'app-admin',
  styleUrl: './admin.css',
  templateUrl: './admin.html',
})
export class Admin {
  private readonly router = inject(Router);

  readonly passwordControl = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required],
  });
  readonly isAuthorized = signal(this.hasAccess());
  readonly error = signal('');

  submitPassword = (): void => {
    if (this.passwordControl.invalid) {
      this.error.set('Введите пароль.');
      return;
    }

    if (this.passwordControl.value !== environment.adminPassword) {
      this.error.set('Неверный пароль.');
      return;
    }

    sessionStorage.setItem('adminAccess', 'true');
    this.isAuthorized.set(true);
    this.error.set('');
    void this.router.navigate(['/admin']);
  };

  onSubmit(event: Event): void {
    event.preventDefault();
    this.submitPassword();
  }

  logout = (): void => {
    sessionStorage.removeItem('adminAccess');
    this.isAuthorized.set(false);
    this.passwordControl.reset();
    this.error.set('');
    void this.router.navigate(['/admin'], {
      queryParams: { auth: '1' },
    });
  };

  private hasAccess(): boolean {
    return sessionStorage.getItem('adminAccess') === 'true';
  }
}
