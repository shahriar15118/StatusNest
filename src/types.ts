export type ServiceStatus = 'operational' | 'degraded' | 'partial-outage' | 'major-outage';

export interface Service {
  id: string;
  name: string;
  status: ServiceStatus;
  uptime: number; // e.g. 99.94
  history: ServiceStatus[]; // 90 days array of ServiceStatus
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

export interface Settings {
  companyName: string;
  accentColor: string;
  logoUrl: string;
}

export interface Subscriber {
  id: string;
  email: string;
  createdAt: string;
}
