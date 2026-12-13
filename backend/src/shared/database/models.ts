export interface DatabaseModel {
  users: UserRecord[];
}

export interface UserRecord {
  id: string;
  visitorId: string;
  createdAt: string;
  lastSeenAt: string;
  visits: number;
  signals: FingerprintSignals;
}

export interface FingerprintSignals {
  userAgent: string;
  language: string | null;
  languages: string[];
  timezone: string | null;
  screenWidth: number | null;
  screenHeight: number | null;
  devicePixelRatio: number | null;
  platform: string | null;
  hardwareConcurrency: number | null;
  deviceMemory: number | null;
  cookiesEnabled: boolean;
  localStorageEnabled: boolean;
  canvasHash: string | null;
  webglVendor: string | null;
  webglRenderer: string | null;
  webglVersion: string | null;
}
