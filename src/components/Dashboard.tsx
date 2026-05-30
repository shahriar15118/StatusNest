import React, { useState } from 'react';
import { 
  Activity, 
  Settings as SettingsIcon, 
  Users, 
  Clock, 
  Plus, 
  Trash2, 
  ExternalLink, 
  Sparkles, 
  Lock, 
  AlertTriangle, 
  CheckCircle, 
  Info, 
  LogOut, 
  Home, 
  Eye, 
  ChevronRight, 
  BellRing,
  HelpCircle,
  Calendar,
  RefreshCw,
  Mail,
  Shield,
  Layers,
  Download
} from 'lucide-react';
import { Service, Incident, Settings, ServiceStatus, IncidentStatus, IncidentSeverity, Subscriber, Maintenance, ActivityAction } from '../types';
import Logo from './Logo';

interface DashboardProps {
  services: Service[];
  incidents: Incident[];
  settings: Settings;
  subscribers: Subscriber[];
  maintenances: Maintenance[];
  activities: ActivityAction[];
  onUpdateServices: (services: Service[]) => void;
  onUpdateIncidents: (incidents: Incident[]) => void;
  onUpdateSettings: (settings: Settings) => void;
  onUpdateSubscribers: (subs: Subscriber[]) => void;
  onUpdateMaintenances: (maintenances: Maintenance[]) => void;
  onAddActivity: (action: string) => void;
  onLogout: () => void;
  onViewPublic: () => void;
}

type TabType = 'overview' | 'services' | 'incidents' | 'maintenance' | 'subscribers' | 'settings';

export default function Dashboard({
  services,
  incidents,
  settings,
  subscribers,
  maintenances = [],
  activities = [],
  onUpdateServices,
  onUpdateIncidents,
  onUpdateSettings,
  onUpdateSubscribers,
  onUpdateMaintenances,
  onAddActivity,
  onLogout,
  onViewPublic
}: DashboardProps) {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  
  // Upgrade Modal Simulation State
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [isProSimulated, setIsProSimulated] = useState(() => {
    return !!settings.isPro || settings.showPoweredBy === false; 
  });

  const incidentStats = React.useMemo(() => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    const thisMonthCount = incidents.filter(inc => {
      const d = new Date(inc.createdAt);
      return d.getFullYear() === currentYear && d.getMonth() === currentMonth;
    }).length;

    const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;
    const lastMonthVal = currentMonth === 0 ? 11 : currentMonth - 1;

    const lastMonthCount = incidents.filter(inc => {
      const d = new Date(inc.createdAt);
      return d.getFullYear() === lastMonthYear && d.getMonth() === lastMonthVal;
    }).length;

    let trend: 'improving' | 'needs-attention' | 'no-change' = 'no-change';
    if (thisMonthCount < lastMonthCount) {
      trend = 'improving';
    } else if (thisMonthCount > lastMonthCount) {
      trend = 'needs-attention';
    }

    return {
      thisMonth: thisMonthCount,
      lastMonth: lastMonthCount,
      trend
    };
  }, [incidents]);

  // Form states for new service
  const [newServiceName, setNewServiceName] = useState('');
  
  // Form states for new incident
  const [newIncidentTitle, setNewIncidentTitle] = useState('');
  const [newIncidentSeverity, setNewIncidentSeverity] = useState<IncidentSeverity>('degraded');
  const [newIncidentStatus, setNewIncidentStatus] = useState<IncidentStatus>('investigating');
  const [newIncidentDesc, setNewIncidentDesc] = useState('');
  const [newIncidentAffected, setNewIncidentAffected] = useState<string[]>([]);

  // State to manage adding an update to an existing incident
  const [selectedIncidentIdForUpdate, setSelectedIncidentIdForUpdate] = useState<string | null>(null);
  const [newUpdateDesc, setNewUpdateDesc] = useState('');
  const [newUpdateStatus, setNewUpdateStatus] = useState<IncidentStatus>('investigating');

  // Form states for new maintenance
  const [maintTitle, setMaintTitle] = useState('');
  const [maintDescription, setMaintDescription] = useState('');
  const [maintStartTime, setMaintStartTime] = useState('');
  const [maintEndTime, setMaintEndTime] = useState('');
  const [maintStatus, setMaintStatus] = useState<'scheduled' | 'in-progress' | 'completed'>('scheduled');
  const [maintAffected, setMaintAffected] = useState<string[]>([]);

  // Form states for new subscriber
  const [newSubscriberEmail, setNewSubscriberEmail] = useState('');

  // Toast Notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Brand local controls (for responsive editing before saving)
  const [localSettings, setLocalSettings] = useState<Settings>({
    companyName: settings.companyName || 'StatusNest',
    accentColor: settings.accentColor || '#6366f1',
    logoUrl: settings.logoUrl || '',
    maintenanceMode: settings.maintenanceMode || false,
    maintenanceCustomMessage: settings.maintenanceCustomMessage || 'Our secondary CDN clusters are operating under soft maintenance. Services represent standard operational baselines.',
    showPoweredBy: settings.showPoweredBy !== undefined ? settings.showPoweredBy : true,
    supportEmail: settings.supportEmail || 'support@statusnest.com'
  });

  React.useEffect(() => {
    setLocalSettings({
      companyName: settings.companyName,
      accentColor: settings.accentColor,
      logoUrl: settings.logoUrl,
      maintenanceMode: settings.maintenanceMode || false,
      maintenanceCustomMessage: settings.maintenanceCustomMessage || 'Our secondary CDN clusters are operating under soft maintenance. Services represent standard operational baselines.',
      showPoweredBy: settings.showPoweredBy !== undefined ? settings.showPoweredBy : true,
      supportEmail: settings.supportEmail || 'support@statusnest.com'
    });
  }, [settings]);

  // Loading state for simulated check/ping
  const [pingingId, setPingingId] = useState<string | null>(null);

  // Status mapping colors & labels
  const getStatusDisplay = (status: ServiceStatus) => {
    switch (status) {
      case 'operational': return { text: 'Operational', color: 'text-emerald-600 bg-emerald-50 border-emerald-100', dot: 'bg-emerald-500' };
      case 'degraded': return { text: 'Degraded Performance', color: 'text-yellow-600 bg-yellow-50 border-yellow-100', dot: 'bg-yellow-500' };
      case 'partial-outage': return { text: 'Partial Outage', color: 'text-orange-600 bg-orange-50 border-orange-100', dot: 'bg-orange-500' };
      case 'major-outage': return { text: 'Major Outage', color: 'text-red-600 bg-red-50 border-red-100', dot: 'bg-red-500' };
    }
  };

  // Check overall stability of all services
  const getOverallSystemStatus = () => {
    const statuses = services.map(s => s.status);
    if (statuses.includes('major-outage')) return { label: 'Major Outage', classes: 'bg-rose-500 text-white', color: '#ef4444' };
    if (statuses.includes('partial-outage')) return { label: 'Partial Outage', classes: 'bg-amber-500 text-white', color: '#f97316' };
    if (statuses.includes('degraded')) return { label: 'Degraded Performance', classes: 'bg-yellow-500 text-slate-900', color: '#eab308' };
    return { label: 'All Systems Operational', classes: 'bg-emerald-500 text-white', color: '#22c55e' };
  };

  const currentSystemStatus = getOverallSystemStatus();

  // Average 35 day / 30 day uptime
  const averageUptime = React.useMemo(() => {
    if (services.length === 0) return 100;
    const sum = services.reduce((acc, s) => acc + s.uptime, 0);
    return Number((sum / services.length).toFixed(2));
  }, [services]);

  // Active Incidents
  const activeIncidentsCount = React.useMemo(() => {
    return incidents.filter(i => i.status !== 'resolved').length;
  }, [incidents]);

  // Handle adding service
  const handleAddService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newServiceName.trim()) return;

    // Check custom service limit if not Pro
    if (services.length >= 3 && !isProSimulated) {
      setShowUpgradeModal(true);
      return;
    }

    const val: Service = {
      id: `service-${Date.now()}`,
      name: newServiceName.trim(),
      status: 'operational',
      uptime: 100.0,
      history: Array(90).fill('operational'),
      lastChecked: new Date().toISOString(),
      responseTime: 45 + Math.floor(Math.random() * 80)
    };

    onUpdateServices([...services, val]);
    onAddActivity(`Added new monitored service "${val.name}"`);
    triggerToast(`Service Monitor "${val.name}" created!`);
    setNewServiceName('');
  };

  // Handle removing a service
  const handleRemoveService = (id: string) => {
    const sName = services.find(s => s.id === id)?.name || 'Service Component';
    onUpdateServices(services.filter(s => s.id !== id));
    onAddActivity(`Deleted monitored service "${sName}"`);
    triggerToast(`Service Monitor "${sName}" was removed.`);
  };

  // Toggle service status manually
  const handleToggleServiceStatus = (serviceId: string, nextStatus: ServiceStatus) => {
    const updated = services.map(s => {
      if (s.id === serviceId) {
        // Recalculate mock uptime slightly based on degrades/outages to look super organic
        let newUptime = s.uptime;
        if (nextStatus !== 'operational') {
          newUptime = Math.max(90.0, s.uptime - 0.18);
        } else {
          newUptime = Math.min(100, s.uptime + 0.05);
        }
        
        // Push status to end of history and shift left
        const nextHistory = [...s.history.slice(1), nextStatus];

        return { 
          ...s, 
          status: nextStatus, 
          uptime: Number(newUptime.toFixed(2)), 
          history: nextHistory as any,
          lastChecked: new Date().toISOString()
        };
      }
      return s;
    });
    onUpdateServices(updated);
    const target = services.find(s => s.id === serviceId);
    onAddActivity(`Status of "${target?.name || 'service'}" changed to ${nextStatus}`);
    triggerToast(`Status updated to ${nextStatus}.`);
  };

  // Handle simulated latency ping/check
  const handleSimulatePing = (serviceId: string) => {
    setPingingId(serviceId);
    setTimeout(() => {
      const nextPing = 12 + Math.floor(Math.random() * 180);
      const updated = services.map(s => {
        if (s.id === serviceId) {
          return {
            ...s,
            responseTime: nextPing,
            lastChecked: new Date().toISOString()
          };
        }
        return s;
      });
      onUpdateServices(updated);
      const name = services.find(s => s.id === serviceId)?.name || 'service';
      onAddActivity(`Manually refreshed connection diagnostics for "${name}" (${nextPing}ms)`);
      setPingingId(null);
      triggerToast(`Diagnostics synchronized: ${nextPing}ms latency`);
    }, 600);
  };

  // Handle creating an Incident
  const handleCreateIncident = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIncidentTitle.trim() || !newIncidentDesc.trim()) return;

    const incidentId = `incident-${Date.now()}`;
    const timestamp = new Date().toISOString();

    const newIncident: Incident = {
      id: incidentId,
      title: newIncidentTitle,
      description: newIncidentDesc,
      status: newIncidentStatus,
      severity: newIncidentSeverity,
      affectedServices: newIncidentAffected,
      createdAt: timestamp,
      updates: [
        {
          id: `update-${Date.now()}`,
          status: newIncidentStatus,
          description: newIncidentDesc,
          createdAt: timestamp
        }
      ]
    };

    onUpdateIncidents([newIncident, ...incidents]);
    onAddActivity(`Published new incident: "${newIncidentTitle}" (${newIncidentSeverity})`);
    triggerToast(`Incident reported successfully.`);

    // Premium linkage: Automatically update checked services to the appropriate status if matching selected severity!
    if (newIncidentAffected.length > 0 && newIncidentStatus !== 'resolved') {
      const nextServiceStatus: ServiceStatus = newIncidentSeverity === 'major-outage' ? 'major-outage' : 
                                               newIncidentSeverity === 'partial-outage' ? 'partial-outage' : 'degraded';

      const updatedServices = services.map(s => {
        if (newIncidentAffected.includes(s.id)) {
          return { ...s, status: nextServiceStatus, lastChecked: new Date().toISOString() };
        }
        return s;
      });
      onUpdateServices(updatedServices);
    }

    // Reset forms
    setNewIncidentTitle('');
    setNewIncidentDesc('');
    setNewIncidentAffected([]);
  };

  // Handle deletion of incident
  const handleDeleteIncident = (id: string) => {
    const title = incidents.find(i => i.id === id)?.title || 'Incident';
    onUpdateIncidents(incidents.filter(i => i.id !== id));
    onAddActivity(`Deleted incident log: "${title}"`);
    triggerToast(`Incident removed from feed.`);
  };

  // Add micro update report to an existing ongoing incident tracker
  const handleAddIncidentUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIncidentIdForUpdate || !newUpdateDesc.trim()) return;

    const updateTime = new Date().toISOString();
    const updated = incidents.map(inc => {
      if (inc.id === selectedIncidentIdForUpdate) {
        const nextUpdates = [
          {
            id: `update-${Date.now()}`,
            status: newUpdateStatus,
            description: newUpdateDesc.trim(),
            createdAt: updateTime
          },
          ...inc.updates
        ];

        // Resolve or modify primary incident variables
        const isResolvedNow = newUpdateStatus === 'resolved';
        
        return {
          ...inc,
          status: newUpdateStatus,
          resolvedAt: isResolvedNow ? updateTime : undefined,
          updates: nextUpdates
        };
      }
      return inc;
    });

    onUpdateIncidents(updated);
    const parent = incidents.find(i => i.id === selectedIncidentIdForUpdate);
    onAddActivity(`Added timeline check-in to "${parent?.title}": changing state to [${newUpdateStatus}]`);
    triggerToast(`Timeline status update added.`);

    // If micro-resolved, check for service operational auto-recovery!
    if (newUpdateStatus === 'resolved') {
      const parentIncident = incidents.find(i => i.id === selectedIncidentIdForUpdate);
      if (parentIncident && parentIncident.affectedServices.length > 0) {
        const restoredServices = services.map(s => {
          if (parentIncident.affectedServices.includes(s.id)) {
            return { ...s, status: 'operational' as ServiceStatus, lastChecked: new Date().toISOString() };
          }
          return s;
        });
        onUpdateServices(restoredServices);
      }
    }

    // Reset update controls
    setSelectedIncidentIdForUpdate(null);
    setNewUpdateDesc('');
  };

  // Create Scheduled Maintenance Window
  const handleScheduleMaintenance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!maintTitle.trim() || !maintStartTime || !maintEndTime) {
      triggerToast('Please provide a title and timestamps.');
      return;
    }

    const newMaint: Maintenance = {
      id: `maint-${Date.now()}`,
      title: maintTitle.trim(),
      affectedServices: maintAffected,
      startTime: maintStartTime,
      endTime: maintEndTime,
      description: maintDescription.trim() || 'Software stack upgrades and routing configuration refreshes.',
      status: maintStatus,
      createdAt: new Date().toISOString()
    };

    onUpdateMaintenances([newMaint, ...maintenances]);
    onAddActivity(`Scheduled maintenance window: "${maintTitle}" [${maintStatus}]`);
    triggerToast(`Maintenance scheduled successfully.`);

    // Reset Form
    setMaintTitle('');
    setMaintDescription('');
    setMaintStartTime('');
    setMaintEndTime('');
    setMaintStatus('scheduled');
    setMaintAffected([]);
  };

  // Modify Maintenance Window Status
  const handleToggleMaintStatus = (maintId: string, nextM: 'scheduled' | 'in-progress' | 'completed') => {
    const updated = maintenances.map(m => {
      if (m.id === maintId) {
        return { ...m, status: nextM };
      }
      return m;
    });
    onUpdateMaintenances(updated);
    const target = maintenances.find(m => m.id === maintId);
    onAddActivity(`Updated maintenance "${target?.title}" status to [${nextM}]`);
    triggerToast(`Maintenance updated to ${nextM}`);
  };

  // Delete Maintenance Window
  const handleDeleteMaintenance = (maintId: string) => {
    const title = maintenances.find(m => m.id === maintId)?.title || 'Maintenance';
    onUpdateMaintenances(maintenances.filter(m => m.id !== maintId));
    onAddActivity(`Deleted scheduled maintenance: "${title}"`);
    triggerToast(`Maintenance window removed.`);
  };

  const toggleMaintService = (serviceId: string) => {
    if (maintAffected.includes(serviceId)) {
      setMaintAffected(maintAffected.filter(id => id !== serviceId));
    } else {
      setMaintAffected([...maintAffected, serviceId]);
    }
  };

  // Handle settings update
  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings({ ...localSettings, isPro: isProSimulated });
    onAddActivity(`Updated StatusNest portal appearance & configuration toggles`);
    triggerToast(`Application configurations saved.`);
  };

  // Add subscriber email manual whitelist
  const handleAddSubscriber = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubscriberEmail.trim()) return;
    const isDup = subscribers.some(s => s.email.toLowerCase() === newSubscriberEmail.trim().toLowerCase());
    if (isDup) {
      triggerToast('Subscriber already registered.');
      return;
    }

    const newSub: Subscriber = {
      id: `sub-${Date.now()}`,
      email: newSubscriberEmail.trim().toLowerCase(),
      createdAt: new Date().toISOString()
    };
    onUpdateSubscribers([newSub, ...subscribers]);
    onAddActivity(`Manually registered subscriber email "${newSub.email}"`);
    triggerToast(`Registered "${newSub.email}" manually.`);
    setNewSubscriberEmail('');
  };

  // Delete subscriber
  const handleDeleteSubscriber = (id: string) => {
    const email = subscribers.find(s => s.id === id)?.email || 'Subscriber';
    onUpdateSubscribers(subscribers.filter(s => s.id !== id));
    onAddActivity(`Removed subscriber: "${email}"`);
    triggerToast(`Unsubscribed "${email}".`);
  };

  // Send Test Alert Trigger
  const handleSendTestAlert = () => {
    if (subscribers.length === 0) {
      triggerToast('Add at least one subscriber before broadcasting simulated notifications.');
      return;
    }
    onAddActivity(`Dispatched simulated diagnostic diagnostic blast across email channels`);
    triggerToast(`Simulated alert broadcast sent successfully to ${subscribers.length} recipients!`);
  };

  const toggleAffectedService = (serviceId: string) => {
    if (newIncidentAffected.includes(serviceId)) {
      setNewIncidentAffected(newIncidentAffected.filter(id => id !== serviceId));
    } else {
      setNewIncidentAffected([...newIncidentAffected, serviceId]);
    }
  };

  const getDayColor = (dayState: 'operational' | 'degraded' | 'partial-outage' | 'major-outage') => {
    switch (dayState) {
      case 'operational': return 'bg-emerald-500';
      case 'degraded': return 'bg-yellow-450 bg-yellow-400';
      case 'partial-outage': return 'bg-orange-450 bg-orange-400';
      case 'major-outage': return 'bg-rose-500 bg-red-500';
    }
  };

  // Retrieve count of incident events associated with a service
  const getIncidentCountForService = (serviceId: string) => {
    return incidents.filter(i => i.affectedServices.includes(serviceId)).length;
  };

  return (
    <div id="dashboard" className="min-h-screen bg-slate-50 flex flex-col font-sans relative">
      
      {/* Toast box overlay */}
      {toastMessage && (
        <div id="toast-notify" className="fixed bottom-6 right-6 z-55 bg-slate-900 border border-slate-800 text-white rounded-xl shadow-2xl p-4 flex items-center gap-3 max-w-sm animate-fade-in">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
          <p className="text-xs font-semibold tracking-wide text-slate-100">{toastMessage}</p>
        </div>
      )}

      {/* Simulation Workspace Header */}
      <div className="bg-slate-900 text-white text-xs px-4 py-2 sm:py-3 border-b border-slate-800 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2.5 h-2.5 bg-yellow-400 rounded-full animate-ping"></span>
          <span className="font-semibold text-slate-300">Creator Console Mode</span>
          <span className="text-slate-500">|</span>
          <span className="text-slate-400">Branding: {settings.companyName}</span>
        </div>
        <div className="flex items-center gap-3">
          <button 
            type="button"
            onClick={onViewPublic}
            className="flex items-center gap-1.5 text-indigo-300 hover:text-indigo-200 transition-colors bg-indigo-950/10 px-2.5 py-1 rounded border border-indigo-500/20 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" /> View Public status page
          </button>
          {!isProSimulated ? (
            <button 
              type="button"
              onClick={() => setShowUpgradeModal(true)}
              className="px-2.5 py-1 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold rounded flex items-center gap-1 active:scale-95 transition-all text-[11px] cursor-pointer"
            >
              <Sparkles className="w-3 h-3 fill-slate-950" /> Upgrade Pro
            </button>
          ) : (
            <span className="bg-gradient-to-r from-indigo-500 to-indigo-600 font-extrabold text-[10px] uppercase text-white px-2 py-0.5 rounded border border-indigo-400/40 tracking-wider">
              👑 Pro License active
            </span>
          )}
        </div>
      </div>

      {/* Main Container Layout */}
      <div className="flex-1 flex flex-col md:flex-row max-w-[1700px] w-full mx-auto">
        
        {/* Core Sidebar */}
        <aside className="w-full md:w-64 bg-white border-r border-slate-200 p-5 md:py-8 flex flex-col justify-between">
          <div>
            {/* Branding Logo info */}
            <div className="flex items-center gap-3 mb-8">
              {settings.companyName === 'StatusNest' || !settings.logoUrl || settings.logoUrl.includes('photo-1618005182384-a83a8bd57fbe') ? (
                <Logo size={40} className="rounded-lg shadow-xs" />
              ) : (
                <img 
                  src={settings.logoUrl} 
                  alt="Organization Logo" 
                  className="w-10 h-10 object-cover rounded-lg border border-slate-200"
                  referrerPolicy="no-referrer"
                />
              )}
              <div className="overflow-hidden">
                <h2 className="font-extrabold text-slate-950 tracking-tight text-base truncate">{settings.companyName}</h2>
                <span className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase block mb-1">Dashboard Console</span>
                <span className="inline-block px-2 py-0.5 text-[9px] font-bold bg-slate-100 border border-slate-200 text-slate-505 text-slate-500 rounded-full uppercase tracking-wider">
                  Administrator
                </span>
              </div>
            </div>

            {/* Nav tabs list */}
            <nav className="space-y-1">
              <button
                type="button"
                onClick={() => setActiveTab('overview')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-all text-left cursor-pointer ${
                  activeTab === 'overview' 
                    ? 'bg-slate-100 text-slate-900 font-semibold' 
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Home className="w-4.5 h-4.5" />
                Overview
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('services')}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 text-sm font-medium rounded-lg transition-all text-left cursor-pointer ${
                  activeTab === 'services' 
                    ? 'bg-slate-100 text-slate-900 font-semibold' 
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Activity className="w-4.5 h-4.5" />
                  Services status
                </div>
                <span className="bg-slate-200 text-slate-700 text-xs font-bold px-2 py-0.5 rounded-full">
                  {services.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('incidents')}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 text-sm font-medium rounded-lg transition-all text-left cursor-pointer ${
                  activeTab === 'incidents' 
                    ? 'bg-slate-100 text-slate-900 font-semibold' 
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-4.5 h-4.5" />
                  Incidents Feed
                </div>
                {incidents.filter(i => i.status !== 'resolved').length > 0 && (
                  <span className="bg-rose-150 text-rose-700 text-xs font-bold px-2 py-0.5 rounded-full border border-rose-250 bg-rose-50">
                    {activeIncidentsCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!isProSimulated) {
                    setShowUpgradeModal(true);
                  }
                  setActiveTab('maintenance');
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 text-sm font-medium rounded-lg transition-all text-left cursor-pointer ${
                  activeTab === 'maintenance' 
                    ? 'bg-slate-100 text-slate-900 font-semibold' 
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Calendar className="w-4.5 h-4.5" />
                  <span className="flex items-center gap-1.5">
                    Maintenance Windows
                    {!isProSimulated && <Lock className="w-3.5 h-3.5 text-amber-500" />}
                  </span>
                </div>
                {isProSimulated && maintenances.filter(m => m.status === 'scheduled' || m.status === 'in-progress').length > 0 && (
                  <span className="bg-yellow-105 bg-yellow-100 text-yellow-800 text-xs font-bold px-2 py-0.5 rounded-full border border-yellow-250 bg-yellow-50">
                    {maintenances.filter(m => m.status === 'scheduled' || m.status === 'in-progress').length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('subscribers')}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 text-sm font-medium rounded-lg transition-all text-left cursor-pointer ${
                  activeTab === 'subscribers' 
                    ? 'bg-slate-100 text-slate-900 font-semibold' 
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Users className="w-4.5 h-4.5" />
                  Subscribers list
                </div>
                <span className="bg-indigo-50 text-indigo-700 text-xs font-bold px-2 py-0.5 rounded-full border border-indigo-100">
                  {subscribers.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-all text-left cursor-pointer ${
                  activeTab === 'settings' 
                    ? 'bg-slate-100 text-slate-900 font-semibold' 
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <SettingsIcon className="w-4.5 h-4.5" />
                Appearance & settings
              </button>
            </nav>
          </div>

          <div className="border-t border-slate-100 pt-5 mt-6">
            <button
              type="button"
              onClick={onLogout}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-500 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Disconnect
            </button>
          </div>
        </aside>

        {/* Content Workspace */}
        <main className="flex-1 p-6 md:p-10 pb-20 overflow-y-auto max-h-[calc(100vh-42px)]">

          {/* Locked Feature Pro Banner */}
          {!isProSimulated && (
            <div className="mb-8 p-4.5 bg-gradient-to-r from-indigo-900 to-slate-950 rounded-xl border border-indigo-800 text-white flex flex-col md:flex-row items-add-center md:items-center justify-between gap-4 shadow-sm relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-550/10 rounded-full blur-2xl -mr-16 -mt-16 pointer-events-none"></div>
              <div className="flex items-start gap-3 relative z-10">
                <div className="w-9 h-9 bg-indigo-650/45 rounded-lg flex items-center justify-center text-indigo-300 mt-0.5 border border-indigo-600/30">
                  <Clock className="w-4.5 h-4.5 animate-pulse" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white flex items-center gap-1.5 leading-normal">
                    You are utilizing the Starter Plan workspace
                    <span className="text-[10px] bg-indigo-600/40 text-indigo-200 px-1.5 py-0.5 rounded border border-indigo-500/20">Starter Limits</span>
                  </h3>
                  <p className="text-xs text-slate-350 mt-1">Upgrade to Pro to unlock unlimited services, scheduled maintenance windows, Pro brand toggles, and remove StatusNest branding.</p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setShowUpgradeModal(true)}
                className="px-4 py-2 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-950 font-bold rounded-lg text-xs active:scale-95 transition-all shadow-md shadow-amber-300/10 cursor-pointer"
              >
                Premium Upgrade ($39/mo)
              </button>
            </div>
          )}

          {/* ======================================= */}
          {/* TAB 1: OVERVIEW COMPONENT WITH 4 STATS CARDS */}
          {/* ======================================= */}
          {activeTab === 'overview' && (
            <div className="space-y-8 animate-fade-in text-left">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">System health console</h1>
                  <p className="text-sm text-slate-500 mt-1">Unified monitoring metrics, uptime stats, and recent workspace actions.</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-slate-500">Live Status Feed</span>
                  <div className={`px-4 py-1.5 text-xs font-bold rounded-full ${currentSystemStatus.classes} border border-slate-200/20`}>
                    {currentSystemStatus.label}
                  </div>
                </div>
              </div>

              {/* 5 Summary Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
                
                {/* 1. Total Services */}
                <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Total Services</span>
                  <div className="flex items-baseline gap-1.5 mt-3">
                    <span className="text-3xl font-black text-slate-950 tracking-tight">{services.length}</span>
                    <span className="text-xs text-slate-400">deployed</span>
                  </div>
                </div>

                {/* 2. Active Incidents */}
                <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Active Incidents</span>
                  <div className="flex items-baseline gap-1.5 mt-3">
                    <span className="text-3xl font-black text-slate-950 tracking-tight">{activeIncidentsCount}</span>
                    <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${
                      activeIncidentsCount > 0 ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'
                    }`}>
                      {activeIncidentsCount > 0 ? 'Urgent' : 'Clear'}
                    </span>
                  </div>
                </div>

                {/* 3. Average Uptime */}
                <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Avg Uptime (30 days)</span>
                  <div className="flex items-baseline gap-1.5 mt-3">
                    <span className="text-3xl font-black text-slate-950 tracking-tight">{averageUptime}%</span>
                    <span className="text-xs text-emerald-600 font-bold bg-emerald-50 px-1 py-0.5 rounded">Excellent</span>
                  </div>
                </div>

                {/* 4. Total Subscribers */}
                <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Total Subscribers</span>
                  <div className="flex items-baseline gap-1.5 mt-3">
                    <span className="text-3xl font-black text-slate-950 tracking-tight">{subscribers.length}</span>
                    <span className="text-xs text-indigo-650 text-indigo-600 font-semibold bg-indigo-50 px-1 py-0.5 rounded border border-indigo-100">Emails</span>
                  </div>
                </div>

                {/* 5. Incident Stats Card (Dashboard administrators only) */}
                <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Incidents This Month</span>
                  <div className="flex items-baseline justify-between mt-3 flex-wrap gap-1">
                    <span className="text-3xl font-black text-slate-950 tracking-tight">{incidentStats.thisMonth}</span>
                    <span className="text-xs font-mono">
                      {incidentStats.trend === 'improving' && (
                        <span className="text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded text-[10px] font-bold">↓ Improving</span>
                      )}
                      {incidentStats.trend === 'needs-attention' && (
                        <span className="text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded text-[10px] font-bold">↑ Needs Attention</span>
                      )}
                      {incidentStats.trend === 'no-change' && (
                        <span className="text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded text-[10px] font-bold">— No Change</span>
                      )}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 block mt-2">
                    Last Month: <b className="text-slate-500">{incidentStats.lastMonth}</b>
                  </span>
                </div>

              </div>

              {/* Grid: Historical Records + Recent Activity Feed */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* 90-day History (8 column on desktop) */}
                <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200/80 overflow-hidden shadow-xs">
                  <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                    <h3 className="font-bold text-slate-900 text-sm">Historical 90-day Uptime Records</h3>
                    <span className="text-xs text-slate-400">Continuous check history</span>
                  </div>
                  <div className="p-5 sm:p-6 space-y-6">
                    {services.map((service, idx) => {
                      const dispStatus = getStatusDisplay(service.status);
                      const incidentCount = getIncidentCountForService(service.id);
                      return (
                        <div key={service.id || idx} className="space-y-2">
                          <div className="flex justify-between items-start sm:items-center flex-wrap gap-2">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-sm text-slate-800">{service.name}</span>
                              <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${dispStatus.color}`}>
                                {dispStatus.text}
                              </span>
                              <span className="text-[10px] text-slate-450 bg-slate-100 px-1.5 py-0.5 text-slate-500 rounded font-semibold border border-slate-150">
                                💥 {incidentCount} Incidents
                              </span>
                              <span className="text-[10px] text-slate-500 font-mono">
                                📡 {service.responseTime || 48}ms latency
                              </span>
                            </div>
                            <span className="text-xs font-mono font-bold text-slate-700">{service.uptime}%</span>
                          </div>
                          
                          {/* 90 bars of history */}
                          <div className="flex gap-0.5 sm:gap-1">
                            {service.history.map((dayStatus, i) => (
                              <span 
                                key={i} 
                                className={`h-7 flex-1 rounded-xs transition-colors hover:scale-115 ${getDayColor(dayStatus)}`}
                                title={`Day ${90 - i} ago — Status: ${dayStatus}`}
                              ></span>
                            ))}
                          </div>
                          <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                            <span>90 days ago</span>
                            <span>Today</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Recent activity feed (4 column on desktop) */}
                <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
                  <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                    <h3 className="font-bold text-slate-900 text-sm">Recent Activity Feed</h3>
                    <span className="text-[10px] text-indigo-600 bg-indigo-50 border border-indigo-100 rounded px-1.5 py-0.5 font-bold uppercase">Workspace Log</span>
                  </div>
                  
                  <div className="p-5 divide-y divide-slate-100 max-h-[415px] overflow-y-auto">
                    {activities.length === 0 ? (
                      <div className="text-xs text-slate-450 text-center py-10">
                        No activity events registered yet.
                      </div>
                    ) : (
                      activities.slice(0, 10).map((act, i) => (
                        <div key={act.id || i} className="py-3 first:pt-0 last:pb-0 flex gap-2.5 items-start">
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 flex-shrink-0"></span>
                          <div className="space-y-1">
                            <p className="text-xs text-slate-700 leading-normal font-medium">{act.action}</p>
                            <span className="text-[9px] text-slate-450 block font-mono text-slate-405">
                              {new Date(act.timestamp).toLocaleTimeString() || 'Just now'}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* ======================================= */}
          {/* TAB 2: SERVICES STATUS WITH METRICS */}
          {/* ======================================= */}
          {activeTab === 'services' && (
            <div className="space-y-8 animate-fade-in text-left">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Monitored infrastructure services</h1>
                <p className="text-sm text-slate-500 mt-1">Add, update, or remove live backend modules. Control components reported to end-users.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                
                {/* Services List Table */}
                <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
                  <div className="p-5 border-b border-slate-100 bg-slate-50/50">
                    <h3 className="font-bold text-slate-900 text-sm">Configured component statuses</h3>
                  </div>
                  <div className="divide-y divide-slate-150">
                    {services.map((service) => {
                      const display = getStatusDisplay(service.status);
                      const isRefing = pingingId === service.id;
                      return (
                        <div key={service.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5 hover:bg-slate-50/50 transition-colors">
                          <div className="space-y-1.5 max-w-sm">
                            <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2 flex-wrap">
                              {service.name}
                              <span className={`w-2 h-2 rounded-full ${display.dot}`}></span>
                              <span className="text-[10px] text-slate-450 bg-slate-100 border px-1.5 py-0.5 rounded text-slate-550 border-slate-150">
                                🔧 {getIncidentCountForService(service.id)} Incidents
                              </span>
                            </h4>
                            <div className="text-[11px] text-slate-400 space-y-0.5">
                              <p>Uptime: <span className="font-mono font-bold text-slate-700">{service.uptime}%</span></p>
                              {service.lastChecked && (
                                <p>Last checked: <span className="font-mono text-slate-500">{new Date(service.lastChecked).toLocaleTimeString()}</span></p>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex flex-wrap items-center gap-3.5 self-end sm:self-center">
                            
                            {/* Response Time Input */}
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] text-slate-400 uppercase font-semibold">Latency:</span>
                              <div className="relative flex items-center">
                                <input
                                  type="number"
                                  min="0"
                                  value={service.responseTime !== undefined ? service.responseTime : 120}
                                  readOnly={!isProSimulated}
                                  onClick={() => {
                                    if (!isProSimulated) {
                                      setShowUpgradeModal(true);
                                    }
                                  }}
                                  onChange={(e) => {
                                    if (!isProSimulated) {
                                      setShowUpgradeModal(true);
                                      return;
                                    }
                                    const val = parseInt(e.target.value) || 0;
                                    const updated = services.map(s => s.id === service.id ? { ...s, responseTime: val } : s);
                                    onUpdateServices(updated);
                                  }}
                                  className={`w-16 text-xs font-mono font-bold border rounded p-1 text-center bg-slate-50 ${
                                    !isProSimulated ? 'cursor-not-allowed border-amber-300' : 'border-slate-200'
                                  }`}
                                />
                                {!isProSimulated && (
                                  <Lock className="w-3 h-3 absolute right-1 text-amber-500 pointer-events-none" />
                                )}
                              </div>
                              <span className="text-[10px] font-mono text-slate-405">ms</span>
                            </div>

                            {/* Simulated ping refresh */}
                            <button
                              type="button"
                              onClick={() => handleSimulatePing(service.id)}
                              disabled={isRefing}
                              className="p-2 border border-slate-200 hover:border-slate-350 rounded-lg text-slate-550 hover:bg-slate-100 transition-colors disabled:opacity-50 cursor-pointer"
                              title="Trigger Connection Diagnostics Check"
                            >
                              <RefreshCw className={`w-3.5 h-3.5 ${isRefing ? 'animate-spin text-indigo-600' : 'text-slate-450'}`} />
                            </button>

                            {/* Selector status controller */}
                            <select
                              value={service.status}
                              onChange={(e) => handleToggleServiceStatus(service.id, e.target.value as ServiceStatus)}
                              className="text-xs border border-slate-200 rounded-lg p-2 font-semibold text-slate-700 bg-white shadow-xs focus:ring-1 focus:ring-indigo-500 focus:outline-hidden cursor-pointer"
                            >
                              <option value="operational">Operational</option>
                              <option value="degraded">Degraded Performance</option>
                              <option value="partial-outage">Partial Outage</option>
                              <option value="major-outage">Major Outage</option>
                            </select>

                            {/* Trash action */}
                            <button
                              type="button"
                              onClick={() => handleRemoveService(service.id)}
                              className="p-2 text-slate-400 hover:text-red-500 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                              title="Delete Service Monitor"
                            >
                              <Trash2 className="w-4.5 h-4.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}

                    {/* Simulation Monetization hint */}
                    {services.length >= 3 && !isProSimulated && (
                      <div className="p-5 bg-slate-100/50 flex items-center justify-between border-t border-slate-100 group cursor-not-allowed">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-slate-200/70 rounded-lg flex items-center justify-center text-slate-400 border border-slate-300/40">
                            <Lock className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="font-bold text-sm text-slate-400 flex items-center gap-1.5">
                              Database CDN Shard 
                              <span className="bg-amber-100 text-amber-700 text-[9px] font-bold px-1.5 rounded uppercase border border-amber-200 flex items-center gap-0.5">
                                <Lock className="w-2.5 h-2.5" /> Pro Only
                              </span>
                            </span>
                            <span className="text-xs text-slate-404 text-slate-400">Upgrade to unlock unlimited component trackers</span>
                          </div>
                        </div>
                        <button 
                          type="button"
                          onClick={() => setShowUpgradeModal(true)}
                          className="px-3 py-1.5 bg-white border border-slate-300 hover:border-indigo-600 font-bold rounded text-xs text-slate-600 hover:text-indigo-600 transition-all cursor-pointer"
                        >
                          Unlock Status
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Add Service Card Form */}
                <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
                  <div className="p-5 border-b border-slate-100 bg-slate-50/50">
                    <h3 className="font-bold text-slate-900 text-sm">Add component monitor</h3>
                  </div>
                  <div className="p-5">
                    <form onSubmit={handleAddService} className="space-y-4">
                      <div>
                        <label htmlFor="service-name-input" className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase">Service Component Name</label>
                        <input
                          id="service-name-input"
                          type="text"
                          required
                          placeholder="e.g. Ingress API, Frontend web, CDN"
                          value={newServiceName}
                          onChange={(e) => setNewServiceName(e.target.value)}
                          className="w-full text-sm border border-slate-200 rounded-lg p-2.5 bg-slate-50/50 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-indigo-500 transition-colors"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold text-xs flex items-center justify-center gap-1.5 active:scale-97 transition-all shadow-xs cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        Create Service Monitor
                      </button>
                    </form>

                    {!isProSimulated && services.length >= 3 && (
                      <p className="mt-3 text-[11px] text-center text-slate-405 text-slate-400 bg-amber-50 border border-amber-100 rounded-lg p-2 leading-normal">
                        ⚠️ High-Scale usage limit reached in Starter. Upgrade to <b>Pro Plan</b> to track more than 3 infrastructure services.
                      </p>
                    )}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* ======================================= */}
          {/* TAB 3: INCIDENTS FEED WITH TIMELINES */}
          {/* ======================================= */}
          {activeTab === 'incidents' && (
            <div className="space-y-8 animate-fade-in col-span-3 text-left">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Active & historical incident logs</h1>
                <p className="text-sm text-slate-500 mt-1">Report novel downtime incidents, deploy multiline chronological timeline updates, and manage diagnostics.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                
                {/* Past Incidents List Timeline */}
                <div className="lg:col-span-2 space-y-6">
                  {incidents.length === 0 ? (
                    <div className="text-center py-16 bg-white rounded-xl border border-dashed border-slate-200 text-slate-400">
                      <HelpCircle className="w-12 h-12 mx-auto stroke-1 mb-3 text-slate-350" />
                      <p className="font-bold text-sm text-slate-700">No reported incident logs yet</p>
                      <p className="text-xs text-slate-400 mt-1">Operational records are absolutely pristine. Create a report on the right if needed.</p>
                    </div>
                  ) : (
                    incidents.map((incident) => {
                      const isActive = incident.status !== 'resolved';
                      return (
                        <div key={incident.id} className="bg-white rounded-xl border border-slate-200/80 overflow-hidden shadow-xs">
                          {/* Card Header Status */}
                          <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                            <div className="overflow-hidden">
                              <span className="text-[10px] text-slate-400 font-mono">{new Date(incident.createdAt).toUTCString()}</span>
                              <h3 className="font-bold text-slate-900 text-sm mt-0.5 truncate">{incident.title}</h3>
                            </div>
                            <div className="flex items-center gap-2 self-end sm:self-auto">
                              <span className={`px-2.5 py-1 text-xs font-bold rounded-full uppercase tracking-wider ${
                                incident.status === 'resolved' 
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                                  : 'bg-rose-50 text-rose-700 border border-rose-100 animate-pulse'
                              }`}>
                                {incident.status}
                              </span>
                              
                              <button
                                type="button"
                                onClick={() => handleDeleteIncident(incident.id)}
                                className="p-1 px-2 border border-slate-200 rounded-lg hover:border-red-500 text-slate-400 hover:text-red-500 hover:bg-rose-50 transition-colors text-xs cursor-pointer"
                                title="Delete Incident Log"
                              >
                                Delete
                              </button>
                            </div>
                          </div>

                          {/* Detail & Timeline list */}
                          <div className="p-5 sm:p-6 space-y-4">
                            <div className="text-xs text-slate-500 max-w-prose leading-relaxed">
                              {incident.description}
                            </div>
                            
                            {/* Affected component bullets */}
                            {incident.affectedServices.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 items-center">
                                <span className="text-[10px] font-semibold text-slate-400 uppercase mr-1">Affected:</span>
                                {incident.affectedServices.map(serviceId => {
                                  const name = services.find(s => s.id === serviceId)?.name || serviceId;
                                  return (
                                    <span key={serviceId} className="bg-slate-100 text-slate-600 text-[10px] font-bold px-1.5 py-0.5 rounded border border-slate-200">
                                      {name}
                                    </span>
                                  );
                                })}
                              </div>
                            )}

                            <hr className="border-slate-100 my-4" />

                            {/* Timeline Sub-updates List */}
                            <div className="space-y-4 relative pl-4 border-l-2 border-slate-150">
                              
                              {/* Option to deploy a new timeline update if incident is active */}
                              {selectedIncidentIdForUpdate !== incident.id && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedIncidentIdForUpdate(incident.id);
                                    setNewUpdateStatus(incident.status);
                                  }}
                                  className="text-xs text-indigo-600 font-semibold hover:text-indigo-700 flex items-center gap-1 cursor-pointer bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-100 w-fit"
                                >
                                  + Post a timeline update <ChevronRight className="w-3 h-3" />
                                </button>
                              )}

                              {/* Form inline if selected */}
                              {selectedIncidentIdForUpdate === incident.id && (
                                <form onSubmit={handleAddIncidentUpdate} className="bg-slate-50 p-4 border border-slate-200 rounded-lg space-y-3">
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-slate-800">New Incident Timeline Update</span>
                                    <button 
                                      type="button" 
                                      onClick={() => setSelectedIncidentIdForUpdate(null)}
                                      className="text-slate-400 hover:text-slate-600 text-xs text-right cursor-pointer"
                                    >
                                      Cancel
                                    </button>
                                  </div>

                                  <div className="grid grid-cols-2 gap-3">
                                    <div>
                                      <label htmlFor="update-status-select" className="text-[10px] uppercase font-bold text-slate-400 block mb-1">State Marker</label>
                                      <select
                                        id="update-status-select"
                                        value={newUpdateStatus}
                                        onChange={(e) => setNewUpdateStatus(e.target.value as IncidentStatus)}
                                        className="w-full text-xs border border-slate-200 rounded-md p-1.5 bg-white font-semibold text-slate-700 cursor-pointer"
                                      >
                                        <option value="investigating">Investigating</option>
                                        <option value="identified">Identified</option>
                                        <option value="monitoring">Monitoring</option>
                                        <option value="resolved">Resolved & Closed</option>
                                      </select>
                                    </div>
                                    <div className="flex items-end">
                                      <button
                                        type="submit"
                                        className="w-full py-1.5 px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded font-bold text-xs cursor-pointer"
                                      >
                                        Publish Update
                                      </button>
                                    </div>
                                  </div>

                                  <div>
                                    <label htmlFor="update-desc-input" className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Update Message / Action Report</label>
                                    <textarea
                                      id="update-desc-input"
                                      required
                                      value={newUpdateDesc}
                                      onChange={(e) => setNewUpdateDesc(e.target.value)}
                                      placeholder="Explain current progress. E.g. Root DB cluster parameters loaded."
                                      className="w-full text-xs border border-slate-200 rounded p-2 bg-white h-16 resize-none"
                                    />
                                  </div>
                                </form>
                              )}

                              {incident.updates.map((update) => (
                                <div key={update.id} className="relative pl-1">
                                  {/* timeline dot indicator */}
                                  <span className={`absolute left-[-22px] top-1.5 w-2.5 h-2.5 rounded-full border-2 border-white ${
                                    update.status === 'resolved' ? 'bg-emerald-500' : 'bg-amber-450 bg-rose-400'
                                  }`}></span>
                                  
                                  <div className="text-xs font-bold text-slate-705 text-slate-700 capitalize flex items-center gap-2">
                                    <span className="bg-slate-100 px-1.5 py-0.5 rounded text-[9px] uppercase font-mono tracking-wider border border-slate-150">
                                      {update.status}
                                    </span>
                                    <span className="text-[9px] text-slate-400 font-mono font-normal">
                                      {new Date(update.createdAt).toLocaleString()}
                                    </span>
                                  </div>
                                  <p className="text-xs text-slate-605 text-slate-605 mt-1 leading-normal max-w-prose">
                                    {update.description}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Create Incident Card Form */}
                <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
                  <div className="p-5 border-b border-slate-100 bg-slate-50/50">
                    <h3 className="font-bold text-slate-900 text-sm">Create fresh incident report</h3>
                  </div>
                  <div className="p-5">
                    <form onSubmit={handleCreateIncident} className="space-y-4">
                      
                      {/* Incident Title */}
                      <div>
                        <label htmlFor="incident-title-input" className="block text-xs font-semibold text-slate-500 mb-1 uppercase">Incident Title</label>
                        <input
                          id="incident-title-input"
                          type="text"
                          required
                          placeholder="e.g. Ingress Gateway Timeout Cascades"
                          value={newIncidentTitle}
                          onChange={(e) => setNewIncidentTitle(e.target.value)}
                          className="w-full text-xs border border-slate-200 rounded-lg p-2.5 bg-slate-50/50 focus:bg-white focus:outline-hidden transition-colors"
                        />
                      </div>

                      {/* Severity & Status dropdowns */}
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="incident-severity-select" className="block text-[10px] font-semibold text-slate-500 mb-1 uppercase">Impact Severity</label>
                          <select
                            id="incident-severity-select"
                            value={newIncidentSeverity}
                            onChange={(e) => setNewIncidentSeverity(e.target.value as IncidentSeverity)}
                            className="w-full text-xs border border-slate-200 rounded-lg p-2.5 bg-white text-slate-700 cursor-pointer"
                          >
                            <option value="degraded">Degraded</option>
                            <option value="partial-outage">Partial Outage</option>
                            <option value="major-outage">Major Outage</option>
                          </select>
                        </div>
                        <div>
                          <label htmlFor="incident-status-select" className="block text-[10px] font-semibold text-slate-500 mb-1 uppercase">Initial Status</label>
                          <select
                            id="incident-status-select"
                            value={newIncidentStatus}
                            onChange={(e) => setNewIncidentStatus(e.target.value as IncidentStatus)}
                            className="w-full text-xs border border-slate-200 rounded-lg p-2.5 bg-white text-slate-700 cursor-pointer"
                          >
                            <option value="investigating">Investigating</option>
                            <option value="identified">Identified</option>
                            <option value="monitoring">Monitoring</option>
                            <option value="resolved">Resolved</option>
                          </select>
                        </div>
                      </div>

                      {/* Affected Components Checklist */}
                      <div>
                        <span className="block text-[10px] font-semibold text-slate-500 mb-1.5 uppercase">Affected Component Services</span>
                        {services.length === 0 ? (
                           <div className="text-xs text-slate-400">Please deploy services before building incidents</div>
                        ) : (
                          <div className="space-y-1.5 border border-slate-100 rounded-lg p-3 bg-slate-50 max-h-36 overflow-y-auto">
                            {services.map((service) => (
                              <label key={service.id} className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-750">
                                <input
                                  type="checkbox"
                                  checked={newIncidentAffected.includes(service.id)}
                                  onChange={() => toggleAffectedService(service.id)}
                                  className="rounded text-indigo-600 focus:ring-slate-300 w-3.5 h-3.5"
                                />
                                {service.name}
                              </label>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Incident Description */}
                      <div>
                        <label htmlFor="incident-desc-textarea" className="block text-xs font-semibold text-slate-500 mb-1 uppercase">Diagnostics details / description</label>
                        <textarea
                          id="incident-desc-textarea"
                          required
                          value={newIncidentDesc}
                          onChange={(e) => setNewIncidentDesc(e.target.value)}
                          placeholder="Outline active diagnostics. Ex. Multiple backend queries timed out."
                          className="w-full text-xs border border-slate-200 rounded-lg p-2.5 h-24 resize-none bg-slate-50/50 focus:bg-white focus:outline-hidden transition-colors"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 active:scale-97 transition-all shadow-xs cursor-pointer"
                      >
                        Publish Incident Log
                      </button>
                    </form>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* ======================================= */}
          {/* TAB 4: MAINTENANCE CARD (NEW EXCLUSIVE FEATURE) */}
          {/* ======================================= */}
          {activeTab === 'maintenance' && (
            <div className="space-y-8 animate-fade-in text-left col-span-3">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                  Scheduled Maintenance Windows
                  {!isProSimulated && <Lock className="w-5.5 h-5.5 text-amber-500 animate-pulse" />}
                </h1>
                <p className="text-sm text-slate-500 mt-1">
                  Schedule service interruptions, upgrade windows, or CDN shifts. Active windows trigger yellow alerts on the public status layout.
                </p>
              </div>

              {!isProSimulated ? (
                <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950 text-white rounded-2xl border border-indigo-900 p-8 text-center max-w-2xl mx-auto space-y-6 shadow-xl relative overflow-hidden my-6">
                  <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
                  
                  <div className="w-16 h-16 bg-amber-500/15 border border-amber-500/30 rounded-full flex items-center justify-center text-amber-500 mx-auto">
                    <Lock className="w-8 h-8 animate-pulse" />
                  </div>

                  <div className="space-y-2">
                    <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">Upgrade to Pro to Schedule Maintenance</h2>
                    <p className="text-xs text-slate-400 max-w-prose mx-auto leading-relaxed">
                      Maintenance Windows scheduling is exclusively available on the Pro Plan. Draft, schedule, and broadcast structural service migrations, database upgrades, and server downtime to your subscribers automatically.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowUpgradeModal(true)}
                      className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-xl text-xs active:scale-95 transition-all shadow-md shadow-indigo-600/30 cursor-pointer text-center"
                    >
                      View Upgrade Options — $39/mo
                    </button>
                    <a
                      href="https://buy.paddle.com/checkout/custom/pri_01kssreasy38xgqa64vb1k6ns9"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-6 py-3 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-950 font-extrabold rounded-xl text-xs active:scale-95 transition-all shadow-md shadow-amber-300/10 text-center"
                    >
                      Upgrade Instantly to Pro
                    </a>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                
                {/* List of current & historic windows */}
                <div className="lg:col-span-2 space-y-6">
                  <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
                    <div className="p-5 border-b border-slate-100 bg-slate-50/50 justify-between flex items-center">
                      <h3 className="font-bold text-slate-900 text-sm">Configured Maintenance Windows</h3>
                      <span className="text-[10px] uppercase font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded border">
                        {maintenances.length} windows
                      </span>
                    </div>

                    {maintenances.length === 0 ? (
                      <div className="p-12 text-center text-slate-400 font-medium">
                        <Calendar className="w-10 h-10 mx-auto opacity-30 mb-3 text-slate-500" />
                        <p className="text-sm text-slate-700 font-bold">No maintenance windows scheduled</p>
                        <p className="text-xs text-slate-400 mt-1">Configure upgrades using the scheduler build form.</p>
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-100">
                        {maintenances.map((maint) => {
                          const isNowActive = maint.status === 'in-progress';
                          const isDone = maint.status === 'completed';
                          return (
                            <div key={maint.id} className="p-5 hover:bg-slate-50/50 transition-colors space-y-3">
                              <div className="flex justify-between items-start flex-wrap gap-2">
                                <div className="space-y-0.5">
                                  <h4 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                                    {maint.title}
                                    <span className={`px-2 py-0.5 text-[9px] font-bold uppercase rounded border ${
                                      isNowActive 
                                        ? 'bg-amber-100 text-amber-800 border-amber-200 animate-pulse' 
                                        : isDone 
                                          ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                                          : 'bg-indigo-50 text-indigo-700 border-indigo-100'
                                    }`}>
                                      {maint.status}
                                    </span>
                                  </h4>
                                  <span className="text-[10px] text-slate-405 block font-mono">
                                    ⏱️ {new Date(maint.startTime).toLocaleString()} — {new Date(maint.endTime).toLocaleString()}
                                  </span>
                                </div>

                                <div className="flex items-center gap-2">
                                  {/* status change dropdown */}
                                  <select
                                    value={maint.status}
                                    onChange={(e) => handleToggleMaintStatus(maint.id, e.target.value as any)}
                                    className="text-[11px] font-bold border border-slate-205 border-slate-200 rounded p-1 cursor-pointer bg-white"
                                  >
                                    <option value="scheduled">Scheduled</option>
                                    <option value="in-progress">In Progress</option>
                                    <option value="completed">Completed</option>
                                  </select>

                                  <button
                                    type="button"
                                    onClick={() => handleDeleteMaintenance(maint.id)}
                                    className="p-1 px-2 text-xs border border-slate-100 hover:border-red-300 text-slate-400 hover:text-red-550 rounded hover:bg-rose-50 cursor-pointer"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </div>

                              <p className="text-xs text-slate-500 leading-normal max-w-prose">
                                {maint.description}
                              </p>

                              {/* Affected service items tag */}
                              {maint.affectedServices && maint.affectedServices.length > 0 && (
                                <div className="flex flex-wrap gap-1 items-center">
                                  <span className="text-[9px] font-bold text-slate-400 mr-1 uppercase">Affected components:</span>
                                  {maint.affectedServices.map(id => {
                                    const sName = services.find(serv => serv.id === id)?.name || id;
                                    return (
                                      <span key={id} className="text-[9px] bg-slate-100 font-semibold px-2 py-0.5 text-slate-600 rounded border">
                                        {sName}
                                      </span>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Form to Schedule and Deploy Upgrades */}
                <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
                  <div className="p-5 border-b border-slate-100 bg-slate-50/50">
                    <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-slate-500" />
                      Plan Maintenance
                    </h3>
                  </div>

                  <div className="p-5">
                    <form onSubmit={handleScheduleMaintenance} className="space-y-4">
                      
                      {/* Name task */}
                      <div>
                        <label htmlFor="m_title" className="block text-[10px] font-bold uppercase text-slate-400 mb-1.5">Maintenance Window Title</label>
                        <input
                          id="m_title"
                          type="text"
                          required
                          value={maintTitle}
                          onChange={(e) => setMaintTitle(e.target.value)}
                          placeholder="e.g. Database cluster migration and reindexing"
                          className="w-full text-xs border rounded-lg p-2.5 bg-slate-50/50 focus:bg-white focus:outline-hidden"
                        />
                      </div>

                      {/* Affect checks */}
                      <div>
                        <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1.5">Affected components</span>
                        <div className="p-2 border rounded-lg bg-slate-50/50 max-h-28 overflow-y-auto space-y-1">
                          {services.map((s) => (
                            <label key={s.id} className="flex items-center gap-2 text-xs font-semibold text-slate-705 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={maintAffected.includes(s.id)}
                                onChange={() => toggleMaintService(s.id)}
                                className="rounded text-indigo-600 w-3.5 h-3.5 border-slate-200"
                              />
                              {s.name}
                            </label>
                          ))}
                        </div>
                      </div>

                      {/* Times pickers */}
                      <div className="space-y-3">
                        <div>
                          <label htmlFor="m_start" className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Downtime Starts</label>
                          <input
                            id="m_start"
                            type="datetime-local"
                            required
                            value={maintStartTime}
                            onChange={(e) => setMaintStartTime(e.target.value)}
                            className="w-full text-xs border rounded-lg p-2 bg-white"
                          />
                        </div>

                        <div>
                          <label htmlFor="m_end" className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Downtime Concludes</label>
                          <input
                            id="m_end"
                            type="datetime-local"
                            required
                            value={maintEndTime}
                            onChange={(e) => setMaintEndTime(e.target.value)}
                            className="w-full text-xs border rounded-lg p-2 bg-white"
                          />
                        </div>
                      </div>

                      {/* Status Selector */}
                      <div>
                        <label htmlFor="m_status" className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Trigger State</label>
                        <select
                          id="m_status"
                          value={maintStatus}
                          onChange={(e) => setMaintStatus(e.target.value as any)}
                          className="w-full text-xs border rounded-lg p-2 bg-white cursor-pointer select"
                        >
                          <option value="scheduled">Scheduled</option>
                          <option value="in-progress">In Progress</option>
                          <option value="completed">Completed</option>
                        </select>
                      </div>

                      {/* Detail description */}
                      <div>
                        <label htmlFor="m_desc" className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Description of operation</label>
                        <textarea
                          id="m_desc"
                          value={maintDescription}
                          onChange={(e) => setMaintDescription(e.target.value)}
                          placeholder="e.g. Rolling restarts on subnode clusters. No primary disruptions expected."
                          className="w-full text-xs border rounded-lg p-2 bg-slate-50/50 focus:bg-white h-20 resize-none"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-xs tracking-wider uppercase active:scale-97 cursor-pointer"
                      >
                        Schedule Window
                      </button>

                    </form>
                  </div>
                </div>

              </div>
              )}
            </div>
          )}

          {/* ======================================= */}
          {/* TAB 5: SUBSCRIBER NETWORKS WITH MANUAL ACTION */}
          {/* ======================================= */}
          {activeTab === 'subscribers' && (
            <div className="space-y-8 animate-fade-in text-left">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Status subscriber network</h1>
                  <p className="text-sm text-slate-500 mt-1">Control who gets updated on outages. Create alerts and simulate subscriber alerts.</p>
                </div>
                
                {/* Broadcast Send test alert */}
                <button
                  type="button"
                  onClick={handleSendTestAlert}
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer flex items-center gap-1.5 active:scale-97 transition-all border border-indigo-500/20"
                >
                  <Mail className="w-4 h-4" />
                  <span>Send Test Alert Broadcast</span>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                
                {/* Subscribers List Table */}
                <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
                  <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                    <h3 className="font-bold text-slate-900 text-sm">Whitelisted mail notifications</h3>
                    <span className="text-xs text-indigo-700 bg-indigo-50 border px-2 py-0.5 rounded font-bold">{subscribers.length} total</span>
                  </div>
                  {subscribers.length === 0 ? (
                    <div className="p-10 text-center text-slate-400">
                      No active subscribers registered. Use direct subscribe tools.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {subscribers.map((sub, idx) => (
                        <div key={sub.id || idx} className="p-4 flex items-center justify-between hover:bg-slate-50/40 transition-colors">
                          <div className="space-y-0.5">
                            <span className="text-sm font-bold text-slate-800">{sub.email}</span>
                            <span className="text-[10px] text-slate-400 block font-mono">
                              Subscribed on: {new Date(sub.createdAt).toLocaleDateString()} at {new Date(sub.createdAt).toLocaleTimeString()}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteSubscriber(sub.id)}
                            className="p-1.5 text-slate-400 hover:text-red-500 rounded hover:bg-slate-100 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Add Subscriber Form */}
                <div className="space-y-6">
                  <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
                    <div className="p-5 border-b border-slate-100 bg-slate-50/50">
                      <h3 className="font-bold text-slate-900 text-sm">New subscriber</h3>
                    </div>
                    <div className="p-5">
                      <form onSubmit={handleAddSubscriber} className="space-y-4">
                        <div>
                          <label htmlFor="subscriber-email-input" className="block text-[10px] font-semibold text-slate-500 mb-1.5 uppercase">Recipient email address</label>
                          <input
                            id="subscriber-email-input"
                            type="email"
                            required
                            placeholder="e.g. security-team@mycorp.com"
                            value={newSubscriberEmail}
                            onChange={(e) => setNewSubscriberEmail(e.target.value)}
                            className="w-full text-xs border border-slate-200 rounded-lg p-2.5 bg-slate-50/50 focus:bg-white focus:outline-hidden transition-colors"
                          />
                        </div>
                        <button
                          type="submit"
                          className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-xs active:scale-97 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <BellRing className="w-4 h-4" /> Register Alert Target
                        </button>
                      </form>
                    </div>
                  </div>

                  {/* Simulator alert broadcast block */}
                  <div className="p-5 bg-indigo-50 border border-indigo-150 rounded-xl space-y-3">
                    <h4 className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                      <Info className="w-4 h-4 text-indigo-600" />
                      Email Notification Simulator
                    </h4>
                    <p className="text-slate-600 text-xs leading-normal">
                      When incidents are filed or settled, our notification engine immediately broadcasts complete email summaries to all registered subscriber emails.
                    </p>
                    <div className="pt-2 text-[10px] font-mono text-indigo-700">
                      ⚡ SMTP Connection: ACTIVE / SIMULATED
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* ======================================= */}
          {/* TAB 6: SETTINGS IMPROVEMENTS FOR MAINTENANCE */}
          {/* ======================================= */}
          {activeTab === 'settings' && (
            <div className="space-y-8 animate-fade-in text-left">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Theme & appearance options</h1>
                  <p className="text-sm text-slate-500 mt-1">Configure site details, administrative maintenance blocks, support contacts, and white label options.</p>
                </div>
                {/* Copy Public Page URL Button */}
                <button 
                  type="button"
                  onClick={() => {
                    const publicUrl = window.location.origin;
                    navigator.clipboard.writeText(publicUrl).then(() => {
                      setToastMessage("Copied!"); 
                      setTimeout(() => {
                        setToastMessage(prev => prev === "Copied!" ? null : prev);
                      }, 2000);
                    });
                  }}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs transition-all tracking-wide flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95 shrink-0 self-start sm:self-center"
                >
                  <Eye className="w-4 h-4" /> Copy Public Page URL
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Brand Config Form */}
                <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
                  <div className="p-5 border-b border-slate-100 bg-slate-50/50">
                    <h3 className="font-bold text-slate-900 text-sm">Customize visual traits and preferences</h3>
                  </div>
                  <div className="p-6">
                    <form onSubmit={handleSaveSettings} className="space-y-6">
                      
                      {/* Name input */}
                      <div>
                        <label htmlFor="company-name-input" className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase">Organization / Company name</label>
                        <input
                          id="company-name-input"
                          type="text"
                          required
                          value={localSettings.companyName}
                          onChange={(e) => setLocalSettings({ ...localSettings, companyName: e.target.value })}
                          className="w-full text-sm border border-slate-200 rounded-lg p-2.5 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 transition-colors bg-slate-50/50 focus:bg-white"
                        />
                      </div>

                      {/* Logo URL */}
                      <div>
                        <label htmlFor="logo-url-input" className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase">Company Logo URL</label>
                        <input
                          id="logo-url-input"
                          type="url"
                          value={localSettings.logoUrl}
                          onChange={(e) => setLocalSettings({ ...localSettings, logoUrl: e.target.value })}
                          placeholder="e.g. https://icons.com/logo.png"
                          className="w-full text-sm border border-slate-200 rounded-lg p-2.5 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 transition-colors bg-slate-50/50 focus:bg-white"
                        />
                        <div className="mt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                          <span className="text-[10px] text-slate-500 leading-normal">
                            Using default brand assets? You can download or use the official high-resolution transparent logo pattern.
                          </span>
                          <a
                            href="/statusnest_logo.png"
                            download="statusnest_logo.png"
                            className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 hover:text-indigo-800 rounded-md text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap self-start sm:self-center"
                          >
                            <Download className="w-3.5 h-3.5" />
                            Download Logo
                          </a>
                        </div>
                      </div>

                      {/* Brand Support Email Contact */}
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label htmlFor="support-email-input" className="block text-xs font-semibold text-slate-500 uppercase flex items-center gap-1.5">
                            Support Correspondence Email
                            {!isProSimulated && <Lock className="w-3 h-3 text-amber-500" />}
                          </label>
                          {!isProSimulated && (
                            <span className="bg-amber-100 text-amber-700 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase border border-amber-200">Pro</span>
                          )}
                        </div>
                        <input
                          id="support-email-input"
                          type="email"
                          required
                          readOnly={!isProSimulated}
                          onClick={() => {
                            if (!isProSimulated) {
                              setShowUpgradeModal(true);
                            }
                          }}
                          value={isProSimulated ? (localSettings.supportEmail || '') : 'support@statusnest.com'}
                          onChange={(e) => {
                            if (!isProSimulated) {
                              setShowUpgradeModal(true);
                              return;
                            }
                            setLocalSettings({ ...localSettings, supportEmail: e.target.value });
                          }}
                          placeholder="support@organization.com"
                          className={`w-full text-sm border rounded-lg p-2.5 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 transition-colors bg-slate-50/50 focus:bg-white ${
                            !isProSimulated ? 'cursor-not-allowed border-amber-200 opacity-75' : 'border-slate-200'
                          }`}
                        />
                        <span className="text-[10px] text-slate-400 mt-1 block">Displayed on public page for visitor compliance and support channels.</span>
                      </div>

                      <div className="border-t border-slate-100 pt-5 space-y-5">
                        <h4 className="font-bold text-slate-900 text-xs uppercase text-slate-500 tracking-wider">Maintenance Modes</h4>
                        
                        {/* Maintenance mode toggle switch */}
                        <div className="flex items-start justify-between gap-4 bg-yellow-50/50 p-3 rounded-lg border border-yellow-100">
                          <div className="space-y-1">
                            <span className="text-xs font-bold text-slate-900 block">Under Maintenance Page Lock</span>
                            <span className="text-[11px] text-slate-500 block leading-normal">
                              Force a full screen offline-mode roadblock of your public status site when main deployments are active.
                            </span>
                          </div>
                          
                          <label className="relative inline-flex items-center cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={localSettings.maintenanceMode}
                              onChange={(e) => setLocalSettings({ ...localSettings, maintenanceMode: e.target.checked })}
                              className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-yellow-500"></div>
                          </label>
                        </div>

                        {/* Maintenance banner description message */}
                        {localSettings.maintenanceMode && (
                          <div className="space-y-1 bg-white p-2 rounded border">
                            <label htmlFor="m_cust_msg" className="block text-[10px] font-bold uppercase text-slate-450 text-slate-500">Roadblock Banner Explanation Text</label>
                            <textarea
                              id="m_cust_msg"
                              required
                              value={localSettings.maintenanceCustomMessage}
                              onChange={(e) => setLocalSettings({ ...localSettings, maintenanceCustomMessage: e.target.value })}
                              placeholder="e.g. statusnest clusters migration in progress..."
                              className="w-full text-xs border rounded p-2 bg-slate-50/50 h-20 focus:bg-white"
                            />
                          </div>
                        )}
                      </div>

                      {/* Customize Power Flag (Pro feature locks) */}
                      <div className="border-t border-slate-100 pt-5 space-y-4">
                        <h4 className="font-bold text-slate-900 text-xs uppercase text-slate-500 tracking-wider">Footer options</h4>
                        
                        <div className="flex items-start justify-between gap-4 bg-slate-50 p-3 rounded-lg border border-slate-200">
                          <div className="space-y-1">
                            <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                              Powered by StatusNest branding slug
                              {!isProSimulated && (
                                <span className="bg-amber-100 text-amber-700 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase border border-amber-200">Pro</span>
                              )}
                            </span>
                            <span className="text-[11px] text-slate-500 block leading-normal">
                              Toggle white-label parameters. Starter tier strictly enforces displaying the StatusNest creator copyright badge.
                            </span>
                          </div>

                          <div 
                            onClickCapture={(e) => {
                              if (!isProSimulated) {
                                e.stopPropagation();
                                e.preventDefault();
                                setShowUpgradeModal(true);
                              }
                            }}
                          >
                            <label className="relative inline-flex items-center select-none cursor-pointer">
                              <input
                                type="checkbox"
                                disabled={!isProSimulated}
                                checked={isProSimulated ? localSettings.showPoweredBy : true}
                                onChange={(e) => setLocalSettings({ ...localSettings, showPoweredBy: e.target.checked })}
                                className="sr-only peer"
                              />
                              <div className="w-11 h-6 bg-slate-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600 peer-disabled:opacity-50"></div>
                            </label>
                          </div>
                        </div>
                      </div>

                      {/* Color selection layout */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-2 uppercase">Custom Brand Accent Color Picker</label>
                        <div className="flex flex-wrap gap-2.5 items-center">
                          {[
                            '#6366f1', // Indigo (Default)
                            '#3b82f6', // Premium Blue
                            '#06b6d4', // Cyan Tech
                            '#14b8a6', // Teal
                            '#ec4899', // Pink Fuchsia
                            '#000000', // Noir/Dark
                          ].map((hex) => (
                            <button
                              key={hex}
                              type="button"
                              onClick={() => setLocalSettings({ ...localSettings, accentColor: hex })}
                              className="w-8 h-8 rounded-full border-2 transition-transform cursor-pointer relative"
                              style={{ 
                                backgroundColor: hex,
                                borderColor: localSettings.accentColor === hex ? '#000000' : 'transparent',
                                transform: localSettings.accentColor === hex ? 'scale(1.15)' : 'scale(1)'
                              }}
                            >
                              {localSettings.accentColor === hex && (
                                <span className="absolute inset-0 m-auto w-1.5 h-1.5 rounded-full bg-white"></span>
                              )}
                            </button>
                          ))}

                          {/* HTML Hex input value */}
                          <div className="flex items-center gap-1.5 border border-slate-200 p-1.5 rounded-lg ml-2 bg-slate-50">
                            <span className="text-slate-400 font-semibold text-xs ml-1">Hex:</span>
                            <input
                              type="text"
                              required
                              value={localSettings.accentColor}
                              onChange={(e) => setLocalSettings({ ...localSettings, accentColor: e.target.value })}
                              className="w-20 text-xs font-mono font-bold text-slate-705 bg-transparent border-0 p-0 focus:outline-hidden focus:ring-0"
                            />
                            <input
                              type="color"
                              value={localSettings.accentColor}
                              onChange={(e) => setLocalSettings({ ...localSettings, accentColor: e.target.value })}
                              className="w-6 h-6 border-0 p-0 rounded-md cursor-pointer flex-shrink-0"
                            />
                          </div>
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold text-xs shadow-xs active:scale-97 transition-all cursor-pointer"
                      >
                        Publish Brand Configurations
                      </button>
                    </form>
                  </div>
                </div>

                {/* Micro Preview of Brand styling */}
                <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
                  <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                    <h3 className="font-bold text-slate-900 text-sm">Visual preview</h3>
                    <span className="text-[10px] text-slate-400">Updates live</span>
                  </div>
                  <div className="p-8 bg-slate-100/50 flex flex-col items-center justify-center space-y-4">
                    
                    {/* Simulated banner widget inside page */}
                    <div className="w-full max-w-sm bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-md">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {localSettings.companyName === 'StatusNest' || !localSettings.logoUrl || localSettings.logoUrl.includes('photo-1618005182384-a83a8bd57fbe') ? (
                            <Logo size={28} className="rounded-md" />
                          ) : (
                            <img 
                              src={localSettings.logoUrl} 
                              alt="Logotype Preview" 
                              className="w-7 h-7 object-cover rounded-md"
                              referrerPolicy="no-referrer"
                            />
                          )}
                          <span className="font-bold text-xs text-slate-900 leading-none">{localSettings.companyName}</span>
                        </div>
                        <span className="bg-emerald-50 text-emerald-700 font-bold text-[9px] px-1.5 py-0.5 rounded-full border border-emerald-100 uppercase">
                          Operational
                        </span>
                      </div>

                      <div className="space-y-2.5 bg-slate-50 p-3 rounded-lg border border-slate-100 text-left">
                        <div className="h-2 w-32 bg-slate-200 rounded"></div>
                        <div className="h-5 bg-emerald-100 rounded-sm w-full flex items-center justify-end px-2">
                          <span className="text-[8px] font-mono font-bold text-emerald-700">99.9%</span>
                        </div>
                      </div>

                      {/* Demo actionable subscribe alert shaped with the custom chosen color */}
                      <button 
                        type="button"
                        className="w-full py-2 hover:opacity-90 text-white font-extrabold text-[11px] rounded-lg transition-opacity flex items-center justify-center gap-1 shadow-xs"
                        style={{ backgroundColor: localSettings.accentColor }}
                      >
                        Subscribe to email alerts
                      </button>
                    </div>

                    {localSettings.maintenanceMode && (
                      <div className="text-[10px] p-2 rounded bg-yellow-50 text-yellow-800 border border-yellow-250 font-bold max-w-sm leading-normal">
                        ⚠️ Roadblock Banner mode is active on the public status link! We will display: <span className="font-normal italic">"{localSettings.maintenanceCustomMessage}"</span>
                      </div>
                    )}

                  </div>
                </div>

              </div>
            </div>
          )}

        </main>
      </div>

      {/* PRO PLAN CONVENIENCE UPGRADE MODAL */}
      {showUpgradeModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden border border-slate-200 shadow-2xl relative animate-fade-in/zoom">
            <div className="p-6 sm:p-8 space-y-6">
              
              {/* crown lock vector */}
              <div className="w-14 h-14 bg-amber-50 rounded-full flex items-center justify-center text-amber-500 mx-auto border border-amber-100">
                <CrownIcon className="w-7 h-7" />
              </div>

              <div className="text-center space-y-2">
                <h3 className="text-2xl font-extrabold text-slate-950 tracking-tight text-slate-800">Upgrade to StatusNest Pro</h3>
                <p className="text-slate-600 text-sm">
                  Unlock the full power of your status page. Increase monitoring capacity, customize branding, and automate subscriber broadcasts.
                </p>
              </div>

              <div className="bg-slate-50 rounded-xl p-5 border border-slate-200/60 list-none space-y-3">
                <li className="flex items-center gap-2.5 text-xs font-semibold text-slate-700">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  Unlimited monitored services (Starter is capped at 3)
                </li>
                <li className="flex items-center gap-2.5 text-xs font-semibold text-slate-700">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  Scheduled Maintenance Windows scheduling
                </li>
                <li className="flex items-center gap-2.5 text-xs font-semibold text-slate-700">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  Response time target calibration controls
                </li>
                <li className="flex items-center gap-2.5 text-xs font-semibold text-slate-700">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  White label controls (Toggle off "Powered by" footer badge)
                </li>
                <li className="flex items-center gap-2.5 text-xs font-semibold text-slate-700">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  Custom correspondence support inbox
                </li>
              </div>

              <div className="flex flex-col gap-3 pt-2">
                <a
                  href="https://buy.paddle.com/checkout/custom/pri_01kssreasy38xgqa64vb1k6ns9"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm rounded-xl text-center active:scale-97 transition-all shadow-lg shadow-indigo-600/20 cursor-pointer block"
                >
                  Purchase Pro — $39/mo
                </a>
                <button
                  type="button"
                  onClick={() => setShowUpgradeModal(false)}
                  className="w-full py-2.5 border border-slate-200 hover:bg-slate-50 font-bold text-xs text-slate-500 rounded-xl cursor-pointer"
                >
                  Maybe Later
                </button>
              </div>

              <div className="pt-2 border-t border-slate-100 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setIsProSimulated(true);
                    setLocalSettings(prev => ({ ...prev, showPoweredBy: false }));
                    setShowUpgradeModal(false);
                    triggerToast("👑 Pro Plan simulated! White-label tools are unlocked.");
                  }}
                  className="text-[10px] text-slate-400 hover:text-indigo-600 underline font-semibold cursor-pointer text-center mx-auto"
                >
                  Prototype shortcut: Simulate Pro Upgrade
                </button>
              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Simple internal SVG inline Crown for cleaner UI dependency
function CrownIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M22 4q-.5.5-1 1l-2.5-2.5L14 8l1.5 5h-7L10 8 5.5 2.5 3 5a4 4 0 0 0-1-1v14h20V4Z" stroke="none" fill="currentColor" />
      <path d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7z" />
      <path d="M3 20h18" />
    </svg>
  );
}
