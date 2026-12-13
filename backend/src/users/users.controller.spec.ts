import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { mkdtemp, rm } from 'fs/promises';
import { tmpdir } from 'os';
import { join } from 'path';
import request = require('supertest');
import { DatabaseService } from '../shared/database/database.service';
import type { FingerprintSignals } from '../shared/database/models';
import type { ScanRequest, ScanResponse } from './dto/models';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

const NEW_VISITOR_ID = 'cafebabe'.repeat(8);

function createSignals(): FingerprintSignals {
  return {
    userAgent: 'ApiTestBrowser/1.0',
    language: 'ru-RU',
    languages: ['ru-RU'],
    timezone: 'Europe/Moscow',
    screenWidth: 1280,
    screenHeight: 720,
    devicePixelRatio: 2,
    platform: 'Win32',
    hardwareConcurrency: 4,
    deviceMemory: 8,
    cookiesEnabled: true,
    localStorageEnabled: true,
    canvasHash: 'api-canvas',
    webglVendor: 'Api Vendor',
    webglRenderer: 'Api Renderer',
    webglVersion: 'WebGL 2.0',
  };
}

function createRequest(visitorId: string): ScanRequest {
  return {
    visitorId,
    signals: createSignals(),
  };
}

describe('UsersController', () => {
  let app: INestApplication;
  let directory: string;

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'fingerprint-api-'));
    process.env.DB_PATH = join(directory, 'data', 'db.json');

    const moduleRef = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [UsersService, DatabaseService],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
    delete process.env.DB_PATH;
    await rm(directory, { recursive: true, force: true });
  });

  it('возвращает список записей', async () => {
    const response = await request(app.getHttpServer()).get('/users').expect(200);

    expect(response.body).toHaveLength(5);
    expect(response.body[0]).toHaveProperty('visitorId');
  });

  it('создаёт запись и увеличивает визиты при повторе', async () => {
    const first = await request(app.getHttpServer())
      .post('/users/scan')
      .send(createRequest(NEW_VISITOR_ID))
      .expect(200);

    const created = first.body as ScanResponse;
    expect(created.created).toBe(true);
    expect(created.user.visits).toBe(1);

    const second = await request(app.getHttpServer())
      .post('/users/scan')
      .send(createRequest(NEW_VISITOR_ID))
      .expect(200);

    const updated = second.body as ScanResponse;
    expect(updated.created).toBe(false);
    expect(updated.user.visits).toBe(2);
  });

  it('находит запись по visitorId и удаляет её', async () => {
    const created = await request(app.getHttpServer())
      .post('/users/scan')
      .send(createRequest(NEW_VISITOR_ID))
      .expect(200);

    const user = (created.body as ScanResponse).user;

    await request(app.getHttpServer())
      .get(`/users/${NEW_VISITOR_ID}`)
      .expect(200)
      .expect((response) => {
        expect(response.body.id).toBe(user.id);
      });

    await request(app.getHttpServer())
      .delete(`/users/${user.id}`)
      .expect(200)
      .expect({ deleted: true });

    await request(app.getHttpServer()).get(`/users/${user.id}`).expect(404);
  });

  it('возвращает 400 для неверного тела скана', async () => {
    await request(app.getHttpServer())
      .post('/users/scan')
      .send({ visitorId: 'bad', signals: {} })
      .expect(400);
  });
});
