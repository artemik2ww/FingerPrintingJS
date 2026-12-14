import type { AccountRecord } from '../../shared/database/models';

export const mockAccounts: AccountRecord[] = [
  {
    id: '11111111-1111-4111-8111-111111111111',
    name: 'Demo',
    email: 'demo@example.com',
    password: 'demo123',
    createdAt: '2026-12-01T10:00:00.000Z',
  },
];
