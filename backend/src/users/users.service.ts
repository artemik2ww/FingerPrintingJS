import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { DatabaseService } from '../shared/database/database.service';
import type { UserRecord } from '../shared/database/models';
import type { DeleteResponse, ScanRequest, ScanResponse } from './dto/models';

@Injectable()
export class UsersService {
  constructor(private readonly databaseService: DatabaseService) {}

  async getAll(): Promise<UserRecord[]> {
    const database = await this.databaseService.getDatabase();
    return database.users;
  }

  async getByIdOrVisitorId(id: string): Promise<UserRecord> {
    const database = await this.databaseService.getDatabase();
    const user = database.users.find((item) => item.id === id || item.visitorId === id);

    if (!user) {
      throw new NotFoundException(`Запись ${id} не найдена`);
    }

    return user;
  }

  async saveScan(request: ScanRequest): Promise<ScanResponse> {
    this.validateScanRequest(request);

    const database = await this.databaseService.getDatabase();
    const now = new Date().toISOString();
    const existing = database.users.find((item) => item.visitorId === request.visitorId);

    if (existing) {
      existing.signals = request.signals;
      existing.lastSeenAt = now;
      existing.visits += 1;

      await this.databaseService.saveDatabase(database);

      return { created: false, user: existing };
    }

    const user: UserRecord = {
      id: randomUUID(),
      visitorId: request.visitorId,
      createdAt: now,
      lastSeenAt: now,
      visits: 1,
      signals: request.signals,
    };

    database.users.push(user);
    await this.databaseService.saveDatabase(database);

    return { created: true, user };
  }

  async delete(id: string): Promise<DeleteResponse> {
    const database = await this.databaseService.getDatabase();
    const index = database.users.findIndex((item) => item.id === id);

    if (index === -1) {
      throw new NotFoundException(`Запись ${id} не найдена`);
    }

    database.users.splice(index, 1);
    await this.databaseService.saveDatabase(database);

    return { deleted: true };
  }

  private validateScanRequest(request: ScanRequest): void {
    if (
      !request ||
      typeof request.visitorId !== 'string' ||
      !/^[a-f0-9]{64}$/i.test(request.visitorId)
    ) {
      throw new BadRequestException('visitorId должен состоять из 64 hex-символов');
    }

    if (
      !request.signals ||
      typeof request.signals !== 'object' ||
      typeof request.signals.userAgent !== 'string'
    ) {
      throw new BadRequestException('signals обязателен');
    }
  }
}
