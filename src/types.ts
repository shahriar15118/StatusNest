export type ServiceStatus = 'operational' | 'degraded' | 'partial-outage' | 'major-outage';

export interface Service {
  id: string;
  name: string;
  status: ServiceStatus;
  uptime: number; // e.g. 99.94
  history: ServiceStatus[]; // 90 days array of ServiceStatus
  lastChecked?: string; // ISO timestamp
  responseTime?: number; // e.g., 142
}

export type IncidentStatus = 'investigating' | 'identified' | 'monitoring' | 'resolved';
export type IncidentSeverity = 'degraded' | 'partial-outage' | 'major-outage';

export interface IncidentUpdate {
  id: string;
  status: IncidentStatus;
  description: string;
  createdAt: string; // ISO timestamp
}

export interface Incident {
  id: string;
  title: string;
  description: string;
  status: IncidentStatus;
  severity: IncidentSeverity;
  affectedServices: string[]; // Service IDs
  createdAt: string; // ISO timestamp
  updates: IncidentUpdate[];
}

export type MaintenanceStatus = 'scheduled' | 'in-progress' | 'completed';

export interface Maintenance {
  id: string;
  title: string;
  affectedServices: string[]; // Service IDs
  startTime: string; // ISO / datetime local string
  endTime: string; // ISO / datetime local string
  description: string;
  status: MaintenanceStatus;
  createdAt: string;
}

export interface Settings {
  companyName: string;
  accentColor: string;
  logoUrl: string;
  maintenanceMode?: boolean;
  maintenanceCustomMessage?: string;
  showPoweredBy?: boolean;
  supportEmail?: string;
  isPro?: boolean;
}

export interface Subscriber {
  id: string;
  email: string;
  createdAt: string;
}

export interface ActivityAction {
  id: string;
  action: string;
  timestamp: string;
}
