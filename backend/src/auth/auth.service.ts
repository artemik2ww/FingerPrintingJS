import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { DatabaseService } from '../shared/database/database.service';
import type { AccountRecord } from '../shared/database/models';
import type { AuthResponse, LoginRequest, RegisterRequest } from './dto/models';

@Injectable()
export class AuthService {
  constructor(private readonly databaseService: DatabaseService) {}

  async register(request: RegisterRequest): Promise<AuthResponse> {
    const name = this.getRequiredString(request?.name, 'Введите имя.');
    const email = this.normalizeEmail(request?.email);
    const password = this.getRequiredString(request?.password, 'Введите пароль.');
    const confirmPassword = this.getRequiredString(request?.confirmPassword, 'Подтвердите пароль.');

    if (!this.isValidEmail(email)) {
      throw new BadRequestException('Введите корректный email.');
    }

    if (password.length < 6) {
      throw new BadRequestException('Пароль должен быть не короче 6 символов.');
    }

    if (password !== confirmPassword) {
      throw new BadRequestException('Пароли не совпадают.');
    }

    const database = await this.databaseService.getDatabase();
    const exists = database.accounts.find((account) => account.email === email);

    if (exists) {
      throw new ConflictException('Аккаунт с таким email уже существует');
    }

    const account: AccountRecord = {
      id: randomUUID(),
      name,
      email,
      password,
      createdAt: new Date().toISOString(),
    };

    database.accounts.push(account);
    await this.databaseService.saveDatabase(database);

    return { user: this.toPublicAccount(account) };
  }

  async login(request: LoginRequest): Promise<AuthResponse> {
    const email = this.normalizeEmail(request?.email);
    const password = this.getRequiredString(request?.password, 'Введите пароль.');

    if (!this.isValidEmail(email)) {
      throw new BadRequestException('Введите корректный email.');
    }

    const database = await this.databaseService.getDatabase();
    const account = database.accounts.find(
      (item) => item.email === email && item.password === password,
    );

    if (!account) {
      throw new UnauthorizedException('Неверный email или пароль');
    }

    return { user: this.toPublicAccount(account) };
  }

  private toPublicAccount(account: AccountRecord) {
    return {
      id: account.id,
      name: account.name,
      email: account.email,
      createdAt: account.createdAt,
    };
  }

  private normalizeEmail(value: unknown): string {
    if (typeof value !== 'string') {
      throw new BadRequestException('Введите email.');
    }

    return value.trim().toLowerCase();
  }

  private isValidEmail(email: string): boolean {
    return email.includes('@') && email.includes('.');
  }

  private getRequiredString(value: unknown, message: string): string {
    if (typeof value !== 'string' || value.trim() === '') {
      throw new BadRequestException(message);
    }

    return value.trim();
  }
}
