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

export interface UserRecord {
  id: string;
  visitorId: string;
  createdAt: string;
  lastSeenAt: string;
  visits: number;
  signals: FingerprintSignals;
}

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

export interface AccountPublic {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: AccountPublic;
}

export interface SelectOption {
  name: string;
  value: string;
}

export interface SignalRow {
  label: string;
  value: string;
}

export interface SignalGroup {
  title: string;
  rows: SignalRow[];
}
