import { Component, Input } from '@angular/core';

import { DatePipe } from '../../shared/date-pipe';
import { Button } from '../../shared/components/button/button';

@Component({
  imports: [Button, DatePipe],
  selector: 'app-block-summary',
  styleUrl: './block-summary.css',
  templateUrl: './block-summary.html',
})
export class BlockSummary {
  @Input() visitorId = '';
  @Input() scannedAt = '';
  @Input() saved = false;

  copyMessage = '';

  copyVisitorId = async (): Promise<void> => {
    if (!this.visitorId) {
      return;
    }

    try {
      await navigator.clipboard.writeText(this.visitorId);
      this.copyMessage = 'Скопировано';
    } catch {
      this.copyMessage = 'Не удалось скопировать';
    }

    window.setTimeout(() => {
      this.copyMessage = '';
    }, 2000);
  };
}
