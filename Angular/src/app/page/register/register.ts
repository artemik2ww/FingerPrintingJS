import { Component, inject, signal } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { Button } from '../../shared/components/button/button';
import { MainInput } from '../../shared/components/main-input/main-input';
import { RegisterRequest } from '../../shared/interfaces/interfaces';
import { AuthService } from '../../shared/services/auth.service';

@Component({
  imports: [Button, MainInput, RouterLink],
  selector: 'app-register',
  styleUrl: './register.css',
  templateUrl: './register.html',
})
export class Register {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly nameControl = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required],
  });
  readonly emailControl = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required],
  });
  readonly passwordControl = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required],
  });
  readonly confirmPasswordControl = new FormControl('', {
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
    const name = this.nameControl.value.trim();
    const email = this.emailControl.value.trim().toLowerCase();
    const password = this.passwordControl.value;
    const confirmPassword = this.confirmPasswordControl.value;

    if (!name || !email || !password || !confirmPassword) {
      this.error.set('Заполните все поля.');
      return;
    }

    if (!email.includes('@') || !email.includes('.')) {
      this.error.set('Введите корректный email.');
      return;
    }

    if (password.length < 6) {
      this.error.set('Пароль должен быть не короче 6 символов.');
      return;
    }

    if (password !== confirmPassword) {
      this.error.set('Пароли не совпадают.');
      return;
    }

    const request: RegisterRequest = {
      name,
      email,
      password,
      confirmPassword,
    };

    this.isLoading.set(true);
    this.error.set('');

    this.authService.register(request).subscribe({
      next: () => {
        this.isLoading.set(false);
        void this.router.navigate(['/admin']);
      },
      error: (error: { error?: { message?: string } }) => {
        this.isLoading.set(false);
        this.error.set(error.error?.message ?? 'Не удалось зарегистрироваться.');
      },
    });
  };

  onSubmit(event: Event): void {
    event.preventDefault();
    this.submit();
  }
}
