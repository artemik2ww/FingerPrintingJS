import { Component, inject, signal } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { Button } from '../../shared/components/button/button';
import { MainInput } from '../../shared/components/main-input/main-input';
import { LoginRequest } from '../../shared/interfaces/interfaces';
import { AuthService } from '../../shared/services/auth.service';

@Component({
  imports: [Button, MainInput, RouterLink],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly emailControl = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required],
  });
  readonly passwordControl = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required],
  });
  readonly error = signal('');
  readonly isLoading = signal(false);

  constructor() {
    if (this.authService.isAuthenticated()) {
      void this.router.navigate(['/admin']);
    }
  }

  submit = (): void => {
    if (this.emailControl.invalid || this.passwordControl.invalid) {
      this.error.set('Заполните email и пароль.');
      return;
    }

    const request: LoginRequest = {
      email: this.emailControl.value.trim(),
      password: this.passwordControl.value,
    };

    this.isLoading.set(true);
    this.error.set('');

    this.authService.login(request).subscribe({
      next: () => {
        this.isLoading.set(false);
        void this.router.navigate(['/admin']);
      },
      error: (error: { error?: { message?: string } }) => {
        this.isLoading.set(false);
        this.error.set(error.error?.message ?? 'Не удалось войти. Попробуйте ещё раз.');
      },
    });
  };

  onSubmit(event: Event): void {
    event.preventDefault();
    this.submit();
  }
}
