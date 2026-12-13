import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

import { Button } from '../../shared/components/button/button';

@Component({
  imports: [Button],
  selector: 'app-error',
  styleUrl: './error.css',
  templateUrl: './error.html',
})
export class Error {
  private readonly router = inject(Router);

  goHome = (): void => {
    void this.router.navigate(['/scan']);
  };
}
