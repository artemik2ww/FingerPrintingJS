import { Injectable } from '@nestjs/common';
import { access, mkdir, readFile, rename, writeFile } from 'fs/promises';
import { dirname, join } from 'path';
import { mockDatabase } from '../../users/dto/mock';
import type { DatabaseModel } from './models';

@Injectable()
export class DatabaseService {
  private readonly filePath: string;
  private writeQueue: Promise<void> = Promise.resolve();
  private ensurePromise: Promise<void> | null = null;

  constructor() {
    this.filePath = process.env.DB_PATH ?? join(process.cwd(), 'data', 'db.json');
  }

  async getDatabase(): Promise<DatabaseModel> {
    await this.ensureDatabase();

    const content = await readFile(this.filePath, 'utf8');

    try {
      const data: unknown = JSON.parse(content);

      if (!this.isDatabaseModel(data)) {
        throw new Error('В файле нет массива users');
      }

      return data;
    } catch (error) {
      throw new Error(`Не удалось прочитать ${this.filePath}: ${this.getErrorMessage(error)}`);
    }
  }

  saveDatabase(data: DatabaseModel): Promise<void> {
    const task = this.writeQueue.then(async () => {
      await this.assertExistingDatabaseIsValid();
      await mkdir(dirname(this.filePath), { recursive: true });

      const temporaryPath = `${this.filePath}.tmp`;
      await writeFile(temporaryPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
      await rename(temporaryPath, this.filePath);
    });

    // Следующая запись ждёт завершения текущей, даже если текущая упала.
    this.writeQueue = task.catch(() => undefined);

    return task;
  }

  private ensureDatabase(): Promise<void> {
    if (!this.ensurePromise) {
      this.ensurePromise = this.createIfMissing();
    }

    return this.ensurePromise;
  }

  private async createIfMissing(): Promise<void> {
    await mkdir(dirname(this.filePath), { recursive: true });

    try {
      await access(this.filePath);
    } catch (error) {
      if (this.getErrorCode(error) !== 'ENOENT') {
        throw error;
      }

      await writeFile(this.filePath, `${JSON.stringify(mockDatabase, null, 2)}\n`, 'utf8');
    }
  }

  private async assertExistingDatabaseIsValid(): Promise<void> {
    try {
      const content = await readFile(this.filePath, 'utf8');
      const data: unknown = JSON.parse(content);

      if (!this.isDatabaseModel(data)) {
        throw new Error('В файле нет массива users');
      }
    } catch (error) {
      if (this.getErrorCode(error) === 'ENOENT') {
        return;
      }

      throw new Error(`Файл ${this.filePath} повреждён: ${this.getErrorMessage(error)}`);
    }
  }

  private isDatabaseModel(value: unknown): value is DatabaseModel {
    if (typeof value !== 'object' || value === null) {
      return false;
    }

    const data = value as { users?: unknown };
    return Array.isArray(data.users);
  }

  private getErrorCode(error: unknown): string | undefined {
    return (error as NodeJS.ErrnoException).code;
  }

  private getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}
