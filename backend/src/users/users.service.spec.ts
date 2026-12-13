import { BadRequestException, NotFoundException } from '@nestjs/common';
import { mkdtemp, rm } from 'fs/promises';
import { tmpdir } from 'os';
import { join } from 'path';
import { DatabaseService } from '../shared/database/database.service';
import type { FingerprintSignals } from '../shared/database/models';
import { mockDatabase } from './dto/mock';
import type { ScanRequest } from './dto/models';
import { UsersService } from './users.service';

const NEW_VISITOR_ID = 'deadbeef'.repeat(8);

function createSignals(): FingerprintSignals {
  return {
    userAgent: 'TestBrowser/1.0',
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
    canvasHash: 'canvas-hash',
    webglVendor: 'Test Vendor',
    webglRenderer: 'Test Renderer',
    webglVersion: 'WebGL 1.0',
  };
}

function createRequest(visitorId: string): ScanRequest {
  return {
    visitorId,
    signals: createSignals(),
  };
}

describe('UsersService', () => {
  let directory: string;
  let service: UsersService;

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'fingerprint-users-'));
    process.env.DB_PATH = join(directory, 'data', 'db.json');
    service = new UsersService(new DatabaseService());
  });

  afterEach(async () => {
    delete process.env.DB_PATH;
    await rm(directory, { recursive: true, force: true });
  });

  it('создаёт запись при первом скане', async () => {
    const result = await service.saveScan(createRequest(NEW_VISITOR_ID));

    expect(result.created).toBe(true);
    expect(result.user.visitorId).toBe(NEW_VISITOR_ID);
    expect(result.user.visits).toBe(1);
    expect(result.user.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );

    const users = await service.getAll();
    expect(users).toHaveLength(mockDatabase.users.length + 1);
  });

  it('увеличивает visits и заменяет signals при повторном скане', async () => {
    const existing = mockDatabase.users[0];
    const request = createRequest(existing.visitorId);
    request.signals.userAgent = 'UpdatedBrowser/2.0';

    const result = await service.saveScan(request);

    expect(result.created).toBe(false);
    expect(result.user.id).toBe(existing.id);
    expect(result.user.visits).toBe(existing.visits + 1);
    expect(result.user.signals.userAgent).toBe('UpdatedBrowser/2.0');
    expect(new Date(result.user.lastSeenAt).getTime()).toBeGreaterThanOrEqual(
      new Date(existing.lastSeenAt).getTime(),
    );
  });

  it('отклоняет неверный visitorId', async () => {
    await expect(service.saveScan(createRequest('not-a-valid-hash'))).rejects.toThrow(
      BadRequestException,
    );
  });

  it('ищет запись по id и по visitorId', async () => {
    const existing = mockDatabase.users[0];

    await expect(service.getByIdOrVisitorId(existing.id)).resolves.toMatchObject({
      id: existing.id,
    });
    await expect(service.getByIdOrVisitorId(existing.visitorId)).resolves.toMatchObject({
      id: existing.id,
    });
    await expect(service.getByIdOrVisitorId('unknown')).rejects.toThrow(NotFoundException);
  });

  it('удаляет запись и сообщает об отсутствии', async () => {
    const existing = mockDatabase.users[0];

    await expect(service.delete(existing.id)).resolves.toEqual({ deleted: true });
    await expect(service.getByIdOrVisitorId(existing.id)).rejects.toThrow(NotFoundException);
    await expect(service.delete('unknown')).rejects.toThrow(NotFoundException);
  });
});
