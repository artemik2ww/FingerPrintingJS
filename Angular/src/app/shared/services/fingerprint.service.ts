import { Service } from '@angular/core';

import { FingerprintSignals } from '../interfaces/interfaces';

interface WebGlInfo {
  webglVendor: string | null;
  webglRenderer: string | null;
  webglVersion: string | null;
}

@Service()
export class FingerprintService {
  async collect(): Promise<FingerprintSignals> {
    const webGlInfo = this.getWebGlInfo();

    return {
      userAgent: this.getValue(() => navigator.userAgent, ''),
      language: this.getValue(() => navigator.language, null),
      languages: this.getValue(() => Array.from(navigator.languages ?? []), []),
      timezone: this.getValue(() => Intl.DateTimeFormat().resolvedOptions().timeZone, null),
      screenWidth: this.getValue(() => window.screen.width, null),
      screenHeight: this.getValue(() => window.screen.height, null),
      devicePixelRatio: this.getValue(() => window.devicePixelRatio, null),
      platform: this.getValue(() => navigator.platform, null),
      hardwareConcurrency: this.getValue(() => navigator.hardwareConcurrency, null),
      deviceMemory: this.getValue(
        () => (navigator as Navigator & { deviceMemory?: number }).deviceMemory,
        null,
      ),
      cookiesEnabled: this.getValue(() => navigator.cookieEnabled, false),
      localStorageEnabled: this.isLocalStorageEnabled(),
      canvasHash: this.getCanvasHash(),
      webglVendor: webGlInfo.webglVendor,
      webglRenderer: webGlInfo.webglRenderer,
      webglVersion: webGlInfo.webglVersion,
    };
  }

  async createVisitorId(signals: FingerprintSignals): Promise<string> {
    const payload = this.buildHashPayload(signals);
    const bytes = new TextEncoder().encode(payload);
    const digest = await crypto.subtle.digest('SHA-256', bytes);

    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }

  buildHashPayload(signals: FingerprintSignals): string {
    const payload: Record<string, unknown> = {};
    const keys = Object.keys(signals).sort() as (keyof FingerprintSignals)[];

    for (const key of keys) {
      const value = signals[key];

      if (value === null || value === undefined) {
        continue;
      }

      if (typeof value === 'string' && value.trim() === '') {
        continue;
      }

      if (Array.isArray(value) && value.length === 0) {
        continue;
      }

      payload[key] = value;
    }

    return JSON.stringify(payload);
  }

  getOS(userAgent: string): string {
    const ua = userAgent.toLowerCase();

    if (ua.includes('android')) {
      return 'Android';
    }

    if (ua.includes('iphone') || ua.includes('ipad') || ua.includes('ipod')) {
      return 'iOS';
    }

    if (ua.includes('windows')) {
      return 'Windows';
    }

    if (ua.includes('mac os x') || ua.includes('macintosh')) {
      return 'macOS';
    }

    if (ua.includes('linux')) {
      return 'Linux';
    }

    return 'Другое';
  }

  getBrowser(userAgent: string): string {
    const ua = userAgent.toLowerCase();

    if (ua.includes('edg/')) {
      return 'Edge';
    }

    if (ua.includes('opr/') || ua.includes('opera')) {
      return 'Opera';
    }

    if (ua.includes('firefox/')) {
      return 'Firefox';
    }

    if (ua.includes('chrome/') || ua.includes('crios/')) {
      return 'Chrome';
    }

    if (ua.includes('safari/')) {
      return 'Safari';
    }

    return 'Другое';
  }

  isLocalStorageEnabled(): boolean {
    try {
      const key = '__fingerprint_test__';
      localStorage.setItem(key, '1');
      localStorage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  }

  private getValue<T>(getter: () => T | null | undefined, fallback: T): T {
    try {
      const value = getter();
      return value ?? fallback;
    } catch {
      return fallback;
    }
  }

  private getCanvasHash(): string | null {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 280;
      canvas.height = 60;

      const context = canvas.getContext('2d');

      if (!context) {
        return null;
      }

      context.textBaseline = 'top';
      context.font = '16px Arial';
      context.fillStyle = '#f60';
      context.fillRect(0, 0, 280, 20);
      context.fillStyle = '#069';
      context.fillText('Фингер принт JS 123', 2, 20);
      context.fillStyle = 'rgba(102, 204, 0, 0.7)';
      context.fillText('Фингер принт JS 123', 4, 24);

      return this.hashString(canvas.toDataURL());
    } catch {
      return null;
    }
  }

  private getWebGlInfo(): WebGlInfo {
    try {
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('webgl') as WebGLRenderingContext | null;

      if (!context) {
        return {
          webglVendor: null,
          webglRenderer: null,
          webglVersion: null,
        };
      }

      const debugInfo = context.getExtension('WEBGL_debug_renderer_info');

      return {
        webglVendor: debugInfo
          ? String(context.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL))
          : null,
        webglRenderer: debugInfo
          ? String(context.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL))
          : null,
        webglVersion: String(context.getParameter(context.VERSION)),
      };
    } catch {
      return {
        webglVendor: null,
        webglRenderer: null,
        webglVersion: null,
      };
    }
  }

  private hashString(value: string): string {
    let hash = 5381;

    for (let index = 0; index < value.length; index += 1) {
      hash = (hash * 33) ^ value.charCodeAt(index);
    }

    return (hash >>> 0).toString(16).padStart(8, '0');
  }
}
