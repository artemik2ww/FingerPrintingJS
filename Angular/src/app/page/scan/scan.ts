import { Component, OnInit, inject, signal } from '@angular/core';

import { BlockSignals } from '../../components/block-signals/block-signals';
import { BlockSummary } from '../../components/block-summary/block-summary';
import { Button } from '../../shared/components/button/button';
import { FingerprintSignals } from '../../shared/interfaces/interfaces';
import { FingerprintService } from '../../shared/services/fingerprint.service';
import { UserService } from '../../shared/services/user.service';

@Component({
  imports: [BlockSignals, BlockSummary, Button],
  selector: 'app-scan',
  styleUrl: './scan.css',
  templateUrl: './scan.html',
})
export class Scan implements OnInit {
  private readonly fingerprintService = inject(FingerprintService);
  private readonly userService = inject(UserService);

  readonly signals = signal<FingerprintSignals | null>(null);
  readonly visitorId = signal('');
  readonly scannedAt = signal('');
  readonly isScanning = signal(false);
  readonly isSaving = signal(false);
  readonly saved = signal(false);
  readonly message = signal('');
  readonly error = signal('');

  ngOnInit(): void {
    void this.scan();
  }

  async scan(): Promise<void> {
    this.isScanning.set(true);
    this.error.set('');
    this.message.set('');
    this.saved.set(false);
    this.signals.set(null);
    this.visitorId.set('');
    this.scannedAt.set('');

    try {
      const signals = await this.fingerprintService.collect();
      const visitorId = await this.fingerprintService.createVisitorId(signals);

      this.signals.set(signals);
      this.visitorId.set(visitorId);
      this.scannedAt.set(new Date().toISOString());
    } catch {
      this.error.set('Не удалось собрать отпечаток браузера.');
    } finally {
      this.isScanning.set(false);
    }
  }

  save = (): void => {
    if (this.isScanning() || this.isSaving()) {
      return;
    }

    this.isSaving.set(true);

    void this.scan().then(() => {
      const visitorId = this.visitorId();
      const signals = this.signals();

      if (!visitorId || !signals) {
        this.isSaving.set(false);
        return;
      }

      this.userService.saveScan({ visitorId, signals }).subscribe({
        next: (response) => {
          this.saved.set(true);
          this.message.set(
            response.created
              ? 'Сохранено: новая запись.'
              : `Сохранено: визит №${response.user.visits}.`,
          );
          this.isSaving.set(false);
        },
        error: () => {
          this.error.set('Не удалось сохранить скан.');
          this.isSaving.set(false);
        },
      });
    });
  };

  getButtonTitle(): string {
    if (this.isSaving()) {
      return 'Сохраняем…';
    }

    if (this.isScanning()) {
      return 'Сканируем…';
    }

    return 'Сканировать и сохранить';
  }
}
