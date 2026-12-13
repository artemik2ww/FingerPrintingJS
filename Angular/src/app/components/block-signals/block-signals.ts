import { Component, Input } from '@angular/core';

import { FingerprintSignals, SignalGroup } from '../../shared/interfaces/interfaces';

@Component({
  imports: [],
  selector: 'app-block-signals',
  styleUrl: './block-signals.css',
  templateUrl: './block-signals.html',
})
export class BlockSignals {
  @Input() signals: FingerprintSignals | null = null;

  getGroups(): SignalGroup[] {
    if (!this.signals) {
      return [];
    }

    const signals = this.signals;

    return [
      {
        title: 'Браузер и ОС',
        rows: [
          { label: 'User-Agent', value: this.value(signals.userAgent) },
          { label: 'Платформа', value: this.value(signals.platform) },
          { label: 'Язык', value: this.value(signals.language) },
        ],
      },
      {
        title: 'Экран',
        rows: [
          { label: 'Разрешение', value: this.getScreen(signals) },
          {
            label: 'Pixel ratio',
            value: this.value(signals.devicePixelRatio),
          },
        ],
      },
      {
        title: 'Локаль и время',
        rows: [
          {
            label: 'Языки',
            value: signals.languages.length ? signals.languages.join(', ') : 'недоступно',
          },
          { label: 'Часовой пояс', value: this.value(signals.timezone) },
        ],
      },
      {
        title: 'Железо',
        rows: [
          {
            label: 'Логических ядер',
            value: this.value(signals.hardwareConcurrency),
          },
          {
            label: 'Память',
            value: signals.deviceMemory === null ? 'недоступно' : `${signals.deviceMemory} ГБ`,
          },
        ],
      },
      {
        title: 'Возможности',
        rows: [
          {
            label: 'Cookies',
            value: signals.cookiesEnabled ? 'да' : 'нет',
          },
          {
            label: 'localStorage',
            value: signals.localStorageEnabled ? 'да' : 'нет',
          },
        ],
      },
      {
        title: 'Canvas и WebGL',
        rows: [
          { label: 'Canvas hash', value: this.value(signals.canvasHash) },
          { label: 'WebGL vendor', value: this.value(signals.webglVendor) },
          {
            label: 'WebGL renderer',
            value: this.value(signals.webglRenderer),
          },
          { label: 'WebGL version', value: this.value(signals.webglVersion) },
        ],
      },
    ];
  }

  private getScreen(signals: FingerprintSignals): string {
    if (signals.screenWidth === null || signals.screenHeight === null) {
      return 'недоступно';
    }

    return `${signals.screenWidth} × ${signals.screenHeight}`;
  }

  private value(value: string | number | null | undefined): string {
    if (value === null || value === undefined) {
      return 'недоступно';
    }

    const text = String(value);

    return text.trim() ? text : 'недоступно';
  }
}
