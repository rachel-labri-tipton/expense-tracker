export type ExportFormat = 'csv' | 'json' | 'pdf' | 'excel';

export type ExportTemplate =
  | 'standard'
  | 'tax-report'
  | 'monthly-summary'
  | 'category-analysis'
  | 'yearly-overview';

export type CloudProvider =
  | 'google-drive'
  | 'dropbox'
  | 'onedrive'
  | 'google-sheets'
  | 'email';

export type ExportSchedule = 'none' | 'daily' | 'weekly' | 'monthly';

export interface ExportHistory {
  id: string;
  timestamp: string;
  format: ExportFormat;
  template: ExportTemplate;
  destination: CloudProvider | 'local';
  status: 'completed' | 'failed' | 'processing';
  recordCount: number;
  fileSize?: string;
  shareLink?: string;
}

export interface CloudConnection {
  provider: CloudProvider;
  connected: boolean;
  email?: string;
  lastSync?: string;
}

export interface ExportSettings {
  autoBackup: boolean;
  schedule: ExportSchedule;
  defaultFormat: ExportFormat;
  defaultTemplate: ExportTemplate;
  cloudConnections: CloudConnection[];
}

export interface ShareableLink {
  id: string;
  url: string;
  expiresAt: string;
  password?: string;
  viewCount: number;
  createdAt: string;
}
