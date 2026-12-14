import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'fs/promises';
import { tmpdir } from 'os';
import { dirname, join } from 'path';
import request = require('supertest');
import { AppModule } from '../app.module';

describe('AuthController', () => {
  let app: INestApplication;
  let directory: string;
  let databasePath: string;

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'fingerprint-auth-'));
    databasePath = join(directory, 'data', 'db.json');
    process.env.DB_PATH = databasePath;

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
    delete process.env.DB_PATH;
    await rm(directory, { recursive: true, force: true });
  });

  it('регистрирует аккаунт, сохраняет его в db.json и не возвращает пароль', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        name: 'Новый пользователь',
        email: 'User@Example.com',
        password: 'secret1',
        confirmPassword: 'secret1',
      })
      .expect(201);

    expect(response.body.user.name).toBe('Новый пользователь');
    expect(response.body.user.email).toBe('user@example.com');
    expect(response.body.user).not.toHaveProperty('password');

    const raw = await readFile(databasePath, 'utf8');
    const saved = JSON.parse(raw) as { accounts: Array<{ email: string; password: string }> };
    const account = saved.accounts.find((item) => item.email === 'user@example.com');

    expect(account).toBeDefined();
    expect(account?.password).toBe('secret1');
  });

  it('не регистрирует повторный email', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        name: 'Первый',
        email: 'demo@example.com',
        password: 'secret1',
        confirmPassword: 'secret1',
      })
      .expect(409);
  });

  it('выполняет вход и отклоняет неверный пароль', async () => {
    const success = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'demo@example.com',
        password: 'demo123',
      })
      .expect(200);

    expect(success.body.user.email).toBe('demo@example.com');
    expect(success.body.user).not.toHaveProperty('password');

    await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'demo@example.com',
        password: 'wrong',
      })
      .expect(401);
  });

  it('дополняет старый db.json аккаунтами и даёт войти демо-аккаунтом', async () => {
    await app.close();
    await rm(directory, { recursive: true, force: true });

    directory = await mkdtemp(join(tmpdir(), 'fingerprint-auth-old-'));
    databasePath = join(directory, 'data', 'db.json');
    process.env.DB_PATH = databasePath;

    await mkdir(dirname(databasePath), { recursive: true });
    await writeFile(databasePath, JSON.stringify({ users: [] }, null, 2), 'utf8');

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();

    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'demo@example.com',
        password: 'demo123',
      })
      .expect(200);

    expect(response.body.user.name).toBe('Demo');
  });
});
