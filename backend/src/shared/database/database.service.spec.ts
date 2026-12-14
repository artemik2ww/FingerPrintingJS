import { mkdir, mkdtemp, readFile, rm, writeFile } from 'fs/promises';
import { tmpdir } from 'os';
import { dirname, join } from 'path';
import { DatabaseService } from './database.service';

describe('DatabaseService', () => {
  let directory: string;
  let databasePath: string;
  let service: DatabaseService;

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'fingerprint-db-'));
    databasePath = join(directory, 'data', 'db.json');
    process.env.DB_PATH = databasePath;
    service = new DatabaseService();
  });

  afterEach(async () => {
    delete process.env.DB_PATH;
    await rm(directory, { recursive: true, force: true });
  });

  it('создаёт файл и наполняет его mock-данными', async () => {
    const database = await service.getDatabase();

    expect(database.users).toHaveLength(5);
    expect(database.accounts).toHaveLength(1);
    expect(database.accounts[0].email).toBe('demo@example.com');

    const raw = await readFile(databasePath, 'utf8');
    const saved = JSON.parse(raw) as { users: unknown[]; accounts: unknown[] };
    expect(saved.users).toHaveLength(5);
    expect(saved.accounts).toHaveLength(1);
  });

  it('сохраняет изменения и читает их обратно', async () => {
    const database = await service.getDatabase();
    database.users[0].visits = 99;

    await service.saveDatabase(database);

    const saved = await service.getDatabase();
    expect(saved.users[0].visits).toBe(99);
  });

  it('дополняет старый файл без accounts', async () => {
    await mkdir(dirname(databasePath), { recursive: true });
    await writeFile(databasePath, JSON.stringify({ users: [] }, null, 2), 'utf8');

    const database = await service.getDatabase();

    expect(database.users).toEqual([]);
    expect(database.accounts[0].email).toBe('demo@example.com');
  });

  it('не перезаписывает повреждённый файл', async () => {
    await mkdir(dirname(databasePath), { recursive: true });
    await writeFile(databasePath, '{ broken json', 'utf8');

    await expect(service.getDatabase()).rejects.toThrow('Не удалось прочитать');
    await expect(service.saveDatabase({ users: [], accounts: [] })).rejects.toThrow('повреждён');

    const raw = await readFile(databasePath, 'utf8');
    expect(raw).toBe('{ broken json');
  });
});
