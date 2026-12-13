import type { FingerprintSignals, UserRecord } from '../../shared/database/models';

export interface ScanRequest {
  visitorId: string;
  signals: FingerprintSignals;
}

export interface ScanResponse {
  created: boolean;
  user: UserRecord;
}

export interface DeleteResponse {
  deleted: boolean;
}
