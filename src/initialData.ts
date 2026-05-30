import { Service, Incident, Settings } from './types';

// Helper to generate 90 days history with occasional incidents to match uptime percentages
export function generate90DayHistory(serviceId: string): ('operational' | 'degraded' | 'partial-outage' | 'major-outage')[] {
  const history: ('operational' | 'degraded' | 'partial-outage' | 'major-outage')[] = [];
  
  // Custom seed/behavior per service for mock realistic data
  for (let i = 0; i < 90; i++) {
    let dayStatus: 'operational' | 'degraded' | 'partial-outage' | 'major-outage' = 'operational';
    
    if (serviceId === 'api-gateway') {
      // 99.94% - highly stable, maybe 1 issue 3 days ago (which aligns with our past incident)
      if (i === 87) {
        dayStatus = 'degraded';
      }
    } else if (serviceId === 'web-app') {
      // 99.87% - stable, maybe 1 minor issue 7 days ago
      if (i === 83) {
        dayStatus = 'degraded';
      }
    } else if (serviceId === 'database-cluster') {
      // 98.12% - degraded status now, with issues 12 days ago and 20 days ago
      if (i === 89) { // today
        dayStatus = 'degraded';
      } else if (i === 77) { // 12 days ago
        dayStatus = 'major-outage';
      } else if (i === 69) { // 21 days ago
        dayStatus = 'partial-outage';
      }
    }
    
    history.push(dayStatus);
  }
  
  return history;
}

export const INITIAL_SERVICES: Service[] = [
  {
    id: 'api-gateway',
    name: 'API Gateway',
    status: 'operational',
    uptime: 99.94,
    history: generate90DayHistory('api-gateway'),
    lastChecked: new Date().toISOString(),
    responseTime: 48
  },
  {
    id: 'web-app',
    name: 'Web App',
    status: 'operational',
    uptime: 99.87,
    history: generate90DayHistory('web-app'),
    lastChecked: new Date().toISOString(),
    responseTime: 124
  },
  {
    id: 'database-cluster',
    name: 'Database Cluster',
    status: 'degraded',
    uptime: 98.12,
    history: generate90DayHistory('database-cluster'),
    lastChecked: new Date().toISOString(),
    responseTime: 310
  }
];

export const INITIAL_INCIDENTS: Incident[] = [
  {
    id: 'incident-1',
    title: 'Elevated API error rates',
    description: 'We are investigating reports of slow API responses and elevated 502 Bad Gateway errors for certain endpoints.',
    status: 'resolved',
    severity: 'degraded',
    affectedServices: ['api-gateway'],
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
    updates: [
      {
        id: 'update-1-1',
        status: 'investigating',
        description: 'We are investigating increased gateway response latencies and tracing database pool exhaustion.',
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000 - 45 * 60 * 1000).toISOString()
      },
      {
        id: 'update-1-2',
        status: 'identified',
        description: 'The root cause has been identified as a misconfigured rate-limiter profile on the primary ingress route.',
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000 - 20 * 60 * 1000).toISOString()
      },
      {
        id: 'update-1-3',
        status: 'resolved',
        description: 'Rate-limiter roles reverted. API latencies have returned to baseline and operational filters verify the issue has been fully resolved.',
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
      }
    ]
  },
  {
    id: 'incident-2',
    title: 'Database replication lag',
    description: 'Our replication pipeline between primary database cluster and read replicas is experiencing an unexpected latency cascade.',
    status: 'resolved',
    severity: 'major-outage',
    affectedServices: ['database-cluster'],
    createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(), // 12 days ago
    updates: [
      {
        id: 'update-2-1',
        status: 'investigating',
        description: 'The replication queue is growing exponentially on sub-nodes. Master reads remain normal but reports indicate secondary clients are experiencing stale data views.',
        createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000 - 2 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'update-2-2',
        status: 'resolved',
        description: 'Replication lag cleared successfully after killing long-running vacuum processes and bouncing backup threads. Historical synchronization is now up to date.',
        createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString()
      }
    ]
  }
];

export const INITIAL_SETTINGS: Settings = {
  companyName: 'StatusNest',
  accentColor: '#6366f1', // default indigo
  logoUrl: '/statusnest_logo.png' // premium custom generated logo
};

export const INITIAL_SUBSCRIBERS = [
  { id: 'sub-1', email: 'alex.jones@techcorp.io', createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'sub-2', email: 'mary.smith@datalabs.dev', createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'sub-3', email: 'devops@cloudrun.cloud', createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() }
];
