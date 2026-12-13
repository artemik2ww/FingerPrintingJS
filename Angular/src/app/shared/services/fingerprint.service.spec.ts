import { FingerprintSignals } from '../interfaces/interfaces';
import { FingerprintService } from './fingerprint.service';

function makeSignals(overrides: Partial<FingerprintSignals> = {}): FingerprintSignals {
  return {
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
    language: 'ru-RU',
    languages: ['ru-RU', 'en-US'],
    timezone: 'Europe/Moscow',
    screenWidth: 1920,
    screenHeight: 1080,
    devicePixelRatio: 1,
    platform: 'Win32',
    hardwareConcurrency: 8,
    deviceMemory: 8,
    cookiesEnabled: true,
    localStorageEnabled: true,
    canvasHash: 'a1b2c3d4',
    webglVendor: 'Google Inc.',
    webglRenderer: 'ANGLE (Intel)',
    webglVersion: 'WebGL 1.0',
    ...overrides,
  };
}

describe('FingerprintService', () => {
  const service = new FingerprintService();

  it('строит канонический payload с сортировкой ключей', () => {
    const payload = JSON.parse(service.buildHashPayload(makeSignals())) as Record<string, unknown>;

    const keys = Object.keys(payload);

    expect(keys).toEqual([...keys].sort());
    expect(payload['userAgent']).toContain('Windows');
  });

  it('исключает пустые и недоступные сигналы из payload', () => {
    const payload = JSON.parse(
      service.buildHashPayload(
        makeSignals({
          language: null,
          languages: [],
          platform: '',
          canvasHash: null,
          webglVendor: null,
        }),
      ),
    ) as Record<string, unknown>;

    expect(payload).not.toHaveProperty('language');
    expect(payload).not.toHaveProperty('languages');
    expect(payload).not.toHaveProperty('platform');
    expect(payload).not.toHaveProperty('canvasHash');
    expect(payload).not.toHaveProperty('webglVendor');
  });

  it('создаёт одинаковый 64-символьный visitorId для одинаковых сигналов', async () => {
    const first = await service.createVisitorId(makeSignals());
    const second = await service.createVisitorId(makeSignals());

    expect(first).toMatch(/^[a-f0-9]{64}$/);
    expect(first).toBe(second);
  });

  it('меняет visitorId при изменении сигнала', async () => {
    const first = await service.createVisitorId(makeSignals());
    const second = await service.createVisitorId(makeSignals({ userAgent: 'Другой браузер' }));

    expect(first).not.toBe(second);
  });

  it('определяет ОС по userAgent', () => {
    expect(service.getOS('Mozilla/5.0 (Windows NT 10.0; Win64)')).toBe('Windows');
    expect(service.getOS('Mozilla/5.0 (Macintosh; Intel Mac OS X 13_0)')).toBe('macOS');
    expect(service.getOS('Mozilla/5.0 (X11; Linux x86_64)')).toBe('Linux');
    expect(service.getOS('Mozilla/5.0 (Linux; Android 13; Pixel 7)')).toBe('Android');
    expect(service.getOS('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)')).toBe('iOS');
    expect(service.getOS('Неизвестный агент')).toBe('Другое');
  });

  it('определяет браузер по userAgent', () => {
    expect(service.getBrowser('Mozilla/5.0 Chrome/120.0.0.0 Safari/537.36 Edg/120.0.0.0')).toBe(
      'Edge',
    );
    expect(service.getBrowser('Mozilla/5.0 Firefox/120.0')).toBe('Firefox');
    expect(service.getBrowser('Mozilla/5.0 Chrome/120.0.0.0 Safari/537.36')).toBe('Chrome');
    expect(service.getBrowser('Mozilla/5.0 Version/17.0 Safari/605.1.15')).toBe('Safari');
    expect(service.getBrowser('Неизвестный агент')).toBe('Другое');
  });
});
