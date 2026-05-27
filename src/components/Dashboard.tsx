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
  HelpCircle
} from 'lucide-react';
import { Service, Incident, Settings, ServiceStatus, IncidentStatus, IncidentSeverity, Subscriber } from '../types';

interface DashboardProps {
  services: Service[];
  incidents: Incident[];
  settings: Settings;
  subscribers: Subscriber[];
  onUpdateServices: (services: Service[]) => void;
  onUpdateIncidents: (incidents: Incident[]) => void;
  onUpdateSettings: (settings: Settings) => void;
  onUpdateSubscribers: (subs: Subscriber[]) => void;
  onLogout: () => void;
  onViewPublic: () => void;
}

type TabType = 'overview' | 'services' | 'incidents' | 'subscribers' | 'settings';

export default function Dashboard({
  services,
  incidents,
  settings,
  subscribers,
  onUpdateServices,
  onUpdateIncidents,
  onUpdateSettings,
  onUpdateSubscribers,
  onLogout,
  onViewPublic
}: DashboardProps) {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  
  // Upgrade Modal Simulation State
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [isProSimulated, setIsProSimulated] = useState(false);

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

  // Form states for new subscriber
  const [newSubscriberEmail, setNewSubscriberEmail] = useState('');

  // Brand local controls (for responsive editing before saving)
  const [localSettings, setLocalSettings] = useState<Settings>(settings);

  // Status mapping colors & labels
  const getStatusDisplay = (status: ServiceStatus) => {
    switch (status) {
      case 'operational': return { text: 'Operational', color: 'text-emerald-600 bg-emerald-50 border-emerald-100', dot: 'bg-emerald-500' };
      case 'degraded': return { text: 'Degraded Performance', color: 'text-yellow-600 bg-yellow-50 border-yellow-105', dot: 'bg-yellow-500' };
      case 'partial-outage': return { text: 'Partial Outage', color: 'text-orange-600 bg-orange-50 border-orange-105', dot: 'bg-orange-500' };
      case 'major-outage': return { text: 'Major Outage', color: 'text-red-600 bg-red-50 border-red-105', dot: 'bg-red-500' };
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

  // Average 30 day uptime
  const averageUptime = React.useMemo(() => {
    if (services.length === 0) return 100;
    const sum = services.reduce((acc, s) => acc + s.uptime, 0);
    return Number((sum / services.length).toFixed(2));
  }, [services]);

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
      history: Array(90).fill('operational')
    };

    onUpdateServices([...services, val]);
    setNewServiceName('');
  };

  // Handle removing a service
  const handleRemoveService = (id: string) => {
    onUpdateServices(services.filter(s => s.id !== id));
  };

  // Toggle service status manually
  const handleToggleServiceStatus = (serviceId: string, nextStatus: ServiceStatus) => {
    const updated = services.map(s => {
      if (s.id === serviceId) {
        // Recalculate mock uptime slightly based on degrades/outages to look super organic
        let newUptime = s.uptime;
        if (nextStatus !== 'operational') {
          newUptime = Math.max(92.0, s.uptime - 0.15);
        } else {
          newUptime = Math.min(100, s.uptime + 0.05);
        }
        
        // Push status to end of history and shift left
        const nextHistory = [...s.history.slice(1), nextStatus === 'operational' ? 'operational' : 
                             nextStatus === 'degraded' ? 'degraded' : 
                             nextStatus === 'partial-outage' ? 'partial-outage' : 'major-outage'];

        return { ...s, status: nextStatus, uptime: Number(newUptime.toFixed(2)), history: nextHistory as any };
      }
      return s;
    });
    onUpdateServices(updated);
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

    // Premium linkage: Automatically update checked services to the appropriate status if matching selected severity!
    if (newIncidentAffected.length > 0 && newIncidentStatus !== 'resolved') {
      const nextServiceStatus: ServiceStatus = newIncidentSeverity === 'major-outage' ? 'major-outage' : 
                                               newIncidentSeverity === 'partial-outage' ? 'partial-outage' : 'degraded';

      const updatedServices = services.map(s => {
        if (newIncidentAffected.includes(s.id)) {
          return { ...s, status: nextServiceStatus };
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
    onUpdateIncidents(incidents.filter(i => i.id !== id));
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

    // If micro-resolved, check for service operational auto-recovery!
    if (newUpdateStatus === 'resolved') {
      const parentIncident = incidents.find(i => i.id === selectedIncidentIdForUpdate);
      if (parentIncident && parentIncident.affectedServices.length > 0) {
        const restoredServices = services.map(s => {
          if (parentIncident.affectedServices.includes(s.id)) {
            return { ...s, status: 'operational' as ServiceStatus };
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

  // Handle settings update
  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings(localSettings);
  };

  // Add subscriber email manual whitelist
  const handleAddSubscriber = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubscriberEmail.trim()) return;
    const isDup = subscribers.some(s => s.email.toLowerCase() === newSubscriberEmail.trim().toLowerCase());
    if (isDup) return;

    const newSub: Subscriber = {
      id: `sub-${Date.now()}`,
      email: newSubscriberEmail.trim().toLowerCase(),
      createdAt: new Date().toISOString()
    };
    onUpdateSubscribers([newSub, ...subscribers]);
    setNewSubscriberEmail('');
  };

  // Delete subscriber
  const handleDeleteSubscriber = (id: string) => {
    onUpdateSubscribers(subscribers.filter(s => s.id !== id));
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
      case 'degraded': return 'bg-yellow-400';
      case 'partial-outage': return 'bg-orange-400';
      case 'major-outage': return 'bg-red-500';
    }
  };

  return (
    <div id="dashboard" className="min-h-screen bg-slate-50 flex flex-col font-sans">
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
            onClick={onViewPublic}
            className="flex items-center gap-1.5 text-indigo-300 hover:text-indigo-200 transition-colors bg-indigo-505/10 px-2.5 py-1 rounded border border-indigo-500/20 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" /> View Public status page
          </button>
          {!isProSimulated ? (
            <button 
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
              {settings.logoUrl ? (
                <img 
                  src={settings.logoUrl} 
                  alt="Organization Logo" 
                  className="w-10 h-10 object-cover rounded-lg border border-slate-200"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-10 h-10 bg-indigo-600 text-white flex items-center justify-center font-bold text-base rounded-lg shadow-md">
                  {settings.companyName.substring(0, 2).toUpperCase()}
                </div>
              )}
              <div className="overflow-hidden">
                <h2 className="font-extrabold text-slate-950 tracking-tight text-base truncate">{settings.companyName}</h2>
                <span className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase block">Dashboard Console</span>
              </div>
            </div>

            {/* Nav tabs list */}
            <nav className="space-y-1">
              <button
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
                  <span className="bg-rose-100 text-rose-700 text-xs font-bold px-2 py-0.5 rounded-full">
                    {incidents.filter(i => i.status !== 'resolved').length}
                  </span>
                )}
              </button>

              <button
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
                onClick={() => setActiveTab('settings')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-all text-left cursor-pointer ${
                  activeTab === 'settings' 
                    ? 'bg-slate-100 text-slate-900 font-semibold' 
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <SettingsIcon className="w-4.5 h-4.5" />
                Brand appearance
              </button>
            </nav>
          </div>

          <div className="border-t border-slate-100 pt-5 mt-6">
            <button
              onClick={onLogout}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-500 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Disconnect
            </button>
          </div>
        </aside>

        {/* Content Workspace */}
        <main className="flex-1 p-6 md:p-10 p-b-20 overflow-y-auto max-h-[calc(100vh-42px)]">

          {/* Locked Feature Pro Banner */}
          {!isProSimulated && (
            <div className="mb-8 p-4.5 bg-gradient-to-r from-indigo-900 to-slate-950 rounded-xl border border-indigo-800 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-550/10 rounded-full blur-2xl -mr-16 -mt-16 pointer-events-none"></div>
              <div className="flex items-start gap-3 relative.z-10">
                <div className="w-9 h-9 bg-indigo-650/45 rounded-lg flex items-center justify-center text-indigo-300 mt-0.5 border border-indigo-600/30">
                  <Clock className="w-4.5 h-4.5 animate-pulse" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white flex items-center gap-1.5 leading-normal">
                    You are utilizing the Starter Plan workspace
                    <span className="text-[10px] bg-indigo-600/40 text-indigo-200 px-1.5 py-0.5 rounded border border-indigo-500/20">Starter Limits</span>
                  </h3>
                  <p className="text-xs text-slate-350 mt-1">Upgrade to Pro to unlock unlimited services, premium custom domains, direct API hooks, and remove StatusNest branding banners.</p>
                </div>
              </div>
              <button 
                onClick={() => setShowUpgradeModal(true)}
                className="px-4 py-2 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-950 font-bold rounded-lg text-xs active:scale-95 transition-all shadow-md shadow-amber-300/10 cursor-pointer"
              >
                Premium Upgrade ($39)
              </button>
            </div>
          )}

          {/* ======================================= */}
          {/* TAB 1: OVERVIEW */}
          {/* ======================================= */}
          {activeTab === 'overview' && (
            <div className="space-y-8 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">System health console</h1>
                  <p className="text-sm text-slate-500 mt-1">Unified monitoring metrics, uptime stats, and past event timelines.</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-slate-500">Live Status Feed</span>
                  <div className={`px-4 py-1.5 text-xs font-bold rounded-full ${currentSystemStatus.classes} border border-slate-200/20`}>
                    {currentSystemStatus.label}
                  </div>
                </div>
              </div>

              {/* Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-xs">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Average 30-Day Uptime</span>
                  <div className="flex items-baseline gap-1.5 mt-3">
                    <span className="text-3xl font-extrabold text-slate-950 tracking-tight">{averageUptime}%</span>
                    <span className="text-xs text-emerald-600 font-bold bg-emerald-50 px-1 py-0.5 rounded">Excellent</span>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-xs">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Active Monitor Services</span>
                  <div className="flex items-baseline gap-1.5 mt-3">
                    <span className="text-3xl font-extrabold text-slate-950 tracking-tight">{services.length}</span>
                    <span className="text-xs text-slate-500">of {!isProSimulated ? '3 Starter limit' : 'unlimited Pro'}</span>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-xs">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">SMTP Mail Subscribers</span>
                  <div className="flex items-baseline gap-1.5 mt-3">
                    <span className="text-3xl font-extrabold text-slate-950 tracking-tight">{subscribers.length}</span>
                    <span className="text-xs text-indigo-600 font-semibold bg-indigo-50 px-1 py-0.5 rounded border border-indigo-100">Active</span>
                  </div>
                </div>
              </div>

              {/* Integrated system status block per service */}
              <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden shadow-xs">
                <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                  <h3 className="font-bold text-slate-900 text-sm">Historical 90-day Uptime Records</h3>
                  <span className="text-xs text-slate-400">Past 90 continuous days</span>
                </div>
                <div className="p-5 sm:p-6 space-y-6">
                  {services.map((service, idx) => {
                    const dispStatus = getStatusDisplay(service.status);
                    return (
                      <div key={service.id || idx} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-slate-800">{service.name}</span>
                            <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${dispStatus.color}`}>
                              {dispStatus.text}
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
            </div>
          )}

          {/* ======================================= */}
          {/* TAB 2: SERVICES STATUS */}
          {/* ======================================= */}
          {activeTab === 'services' && (
            <div className="space-y-8 animate-fade-in">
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
                      return (
                        <div key={service.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5 hover:bg-slate-50/50 transition-colors">
                          <div className="space-y-1.5 max-w-sm">
                            <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                              {service.name}
                              <span className={`w-2 h-2 rounded-full ${display.dot}`}></span>
                            </h4>
                            <p className="text-xs text-slate-400">Uptime record: <span className="font-mono font-bold text-slate-700">{service.uptime}%</span></p>
                          </div>
                          
                          <div className="flex items-center gap-3 self-end sm:self-center">
                            {/* Selector status controller */}
                            <select
                              value={service.status}
                              onChange={(e) => handleToggleServiceStatus(service.id, e.target.value as ServiceStatus)}
                              className="text-xs border border-slate-200 rounded-lg p-2 font-semibold text-slate-700 bg-white shadow-xs focus:ring-1 focus:ring-indigo-500 focus:outline-hidden"
                            >
                              <option value="operational">Operational</option>
                              <option value="degraded">Degraded Performance</option>
                              <option value="partial-outage">Partial Outage</option>
                              <option value="major-outage">Major Outage</option>
                            </select>

                            {/* Trash action */}
                            <button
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

                    {/* Simulation Monetization hint: Greyed-out blocked row if 3 services already exists & not Pro */}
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
                            <span className="text-xs text-slate-400">Upgrade to unlock unlimited component trackers</span>
                          </div>
                        </div>
                        <button 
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
                      <p className="mt-3 text-[11px] text-center text-slate-400 bg-amber-50 border border-amber-100 rounded-lg p-2 leading-normal">
                        ⚠️ High-Scale usage limit reached in Starter. Upgrade to <b>Pro Plan</b> to track more than 3 infrastructure services.
                      </p>
                    )}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* ======================================= */}
          {/* TAB 3: INCIDENTS FEED */}
          {/* ======================================= */}
          {activeTab === 'incidents' && (
            <div className="space-y-8 animate-fade-in col-span-3">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Active & historical incident logs</h1>
                <p className="text-sm text-slate-500 mt-1">Report novel downtime events, deploy ongoing timeline updates, and signal status remedies.</p>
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
                            <div className="space-y-4 relative pl-4 border-l-2 border-slate-100">
                              <div className="absolute top-0 bottom-0 left-[-2px] w-0.5 bg-slate-100"></div>
                              
                              {/* Option to deploy a new timeline update update if incident is active */}
                              {isActive && selectedIncidentIdForUpdate !== incident.id && (
                                <button
                                  onClick={() => {
                                    setSelectedIncidentIdForUpdate(incident.id);
                                    setNewUpdateStatus(incident.status);
                                  }}
                                  className="text-xs text-indigo-600 font-semibold hover:text-indigo-700 flex items-center gap-1 cursor-pointer bg-indigo-50 px-2 py-1 rounded"
                                >
                                  Deploy a timeline update <ChevronRight className="w-3 h-3" />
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
                                      <label htmlFor="update-status-select" className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Update Status State</label>
                                      <select
                                        id="update-status-select"
                                        value={newUpdateStatus}
                                        onChange={(e) => setNewUpdateStatus(e.target.value as IncidentStatus)}
                                        className="w-full text-xs border border-slate-200 rounded-md p-1.5 bg-white font-semibold text-slate-700"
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
                                    <label htmlFor="update-desc-input" className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Details / Progress report</label>
                                    <textarea
                                      id="update-desc-input"
                                      required
                                      value={newUpdateDesc}
                                      onChange={(e) => setNewUpdateDesc(e.target.value)}
                                      placeholder="Explain the latest diagnostic actions. Ex. Router was successfully soft-reset."
                                      className="w-full text-xs border border-slate-200 rounded p-2 bg-white h-16 resize-none"
                                    />
                                  </div>
                                </form>
                              )}

                              {incident.updates.map((update) => (
                                <div key={update.id} className="relative group/time">
                                  {/* timeline dot indicator */}
                                  <span className={`absolute left-[-22px] top-1.5 w-3 h-3 rounded-full border-2 border-white ${
                                    update.status === 'resolved' ? 'bg-emerald-500' : 'bg-rose-400'
                                  }`}></span>
                                  
                                  <div className="text-xs font-bold text-slate-700 capitalize flex items-center gap-2">
                                    {update.status}
                                    <span className="text-[9px] text-slate-400 font-mono font-normal">
                                      {new Date(update.createdAt).toUTCString()}
                                    </span>
                                  </div>
                                  <p className="text-xs text-slate-600 mt-1 leading-normal max-w-prose">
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
                            className="w-full text-xs border border-slate-200 rounded-lg p-2.5 bg-white text-slate-700"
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
                            className="w-full text-xs border border-slate-200 rounded-lg p-2.5 bg-white text-slate-700"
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
          {/* TAB 4: SUBSCRIBERS */}
          {/* ======================================= */}
          {activeTab === 'subscribers' && (
            <div className="space-y-8 animate-fade-in">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Status subscriber network</h1>
                <p className="text-sm text-slate-500 mt-1">Control who gets updated on outages. Create alerts and simulate subscriber alerts.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                
                {/* Subscribers List Table */}
                <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
                  <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                    <h3 className="font-bold text-slate-900 text-sm">Whitelisted mail notifications</h3>
                    <span className="text-xs text-slate-400 font-bold">{subscribers.length} total</span>
                  </div>
                  {subscribers.length === 0 ? (
                    <div className="p-10 text-center text-slate-400">
                      No active subscribers registered.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {subscribers.map((sub, idx) => (
                        <div key={sub.id || idx} className="p-4 flex items-center justify-between hover:bg-slate-50/40 transition-colors">
                          <div className="space-y-0.5">
                            <span className="text-sm font-bold text-slate-800">{sub.email}</span>
                            <span className="text-[10px] text-slate-400 block font-mono">Subscribed: {new Date(sub.createdAt).toUTCString()}</span>
                          </div>
                          <button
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
          {/* TAB 5: SETTINGS */}
          {/* ======================================= */}
          {activeTab === 'settings' && (
            <div className="space-y-8 animate-fade-in">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Theme & branding options</h1>
                <p className="text-sm text-slate-500 mt-1">Personalise organizational layouts, logotype visuals, and palette custom accents.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                
                {/* Brand Config Form */}
                <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
                  <div className="p-5 border-b border-slate-100 bg-slate-50/50">
                    <h3 className="font-bold text-slate-900 text-sm">Customize visual traits</h3>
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
                        <label htmlFor="logo-url-input" className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase">Company Logo URL (Unsplash/CDN)</label>
                        <input
                          id="logo-url-input"
                          type="url"
                          value={localSettings.logoUrl}
                          onChange={(e) => setLocalSettings({ ...localSettings, logoUrl: e.target.value })}
                          placeholder="e.g. https://icons.com/logo.png"
                          className="w-full text-sm border border-slate-200 rounded-lg p-2.5 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 transition-colors bg-slate-50/50 focus:bg-white"
                        />
                        <span className="text-[10px] text-slate-400 mt-1 block">Specify an avatar, secure asset, or generic icon repository link.</span>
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
                              className="w-20 text-xs font-mono font-bold text-slate-700 bg-transparent border-0 p-0 focus:outline-hidden focus:ring-0"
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
                <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
                  <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                    <h3 className="font-bold text-slate-900 text-sm">Visual preview</h3>
                    <span className="text-[10px] text-slate-400">Updates live</span>
                  </div>
                  <div className="p-8 bg-slate-100/50 flex items-center justify-center">
                    
                    {/* Simulated banner widget inside page */}
                    <div className="w-full max-w-sm bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-md">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {localSettings.logoUrl ? (
                            <img 
                              src={localSettings.logoUrl} 
                              alt="Logotype Preview" 
                              className="w-7 h-7 object-cover rounded-md"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="w-7 h-7 flex items-center justify-center bg-indigo-600 text-white rounded-md text-[10px] font-bold">
                              {localSettings.companyName.substring(0, 2).toUpperCase()}
                            </div>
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
                <h3 className="text-2xl font-extrabold text-slate-950 tracking-tight">Unlock Unlimited Pro Status Pages</h3>
                <p className="text-slate-600 text-sm">
                  You are hitting the Starter tier ceiling. Pro permits multi-service aggregation, custom web domains, REST access credentials, status widgets, and SMS integration alerts.
                </p>
              </div>

              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 list-none space-y-2">
                <li className="flex items-center gap-2.5 text-xs font-semibold text-slate-700">
                  <CheckCircle className="w-4 h-4 text-indigo-600" />
                  Unlimited Monitored Application Services
                </li>
                <li className="flex items-center gap-2.5 text-xs font-semibold text-slate-700">
                  <CheckCircle className="w-4 h-4 text-indigo-600" />
                  White-labeling visual customization (Remove Brand Slug Logo)
                </li>
                <li className="flex items-center gap-2.5 text-xs font-semibold text-slate-700">
                  <CheckCircle className="w-4 h-4 text-indigo-600" />
                  Webhook integrations, REST endpoints & automatic ping alerts
                </li>
              </div>

              <div className="grid grid-cols-2 gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUpgradeModal(false)}
                  className="w-full py-2.5 border border-slate-200 hover:bg-slate-50 font-bold text-xs text-slate-600 rounded-lg cursor-pointer"
                >
                  Keep Starter Page
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsProSimulated(true);
                    setShowUpgradeModal(false);
                  }}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg active:scale-97 shadow-lg shadow-indigo-600/20 cursor-pointer"
                >
                  Simulate Pro Upgrade ($39)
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
