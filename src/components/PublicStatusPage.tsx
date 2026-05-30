import React, { useState } from 'react';
import { 
  ArrowLeft, 
  CheckCircle, 
  AlertCircle, 
  XOctagon, 
  Bell, 
  Clock, 
  Send,
  Heart,
  Calendar,
  Layers,
  HelpCircle,
  Wifi,
  Mail,
  Lock
} from 'lucide-react';
import { Service, Incident, Settings, Subscriber, ServiceStatus, IncidentStatus, Maintenance } from '../types';
import Logo from './Logo';

interface PublicStatusPageProps {
  services: Service[];
  incidents: Incident[];
  settings: Settings;
  subscribers: Subscriber[];
  maintenances?: Maintenance[];
  onAddSubscriberFromPublic: (email: string) => void;
  onBackToDashboard: () => void;
}

export default function PublicStatusPage({
  services,
  incidents,
  settings,
  subscribers,
  maintenances = [],
  onAddSubscriberFromPublic,
  onBackToDashboard
}: PublicStatusPageProps) {
  const [subEmail, setSubEmail] = useState('');
  const [subName, setSubName] = useState('');
  const [showSubSuccess, setShowSubSuccess] = useState(false);
  
  // Clean initialization values for settings variables to safeguard against undefined lookups
  const companyName = settings.companyName || 'StatusNest';
  const logoUrl = settings.logoUrl || '';
  const accentColor = settings.accentColor || '#6366f1';
  const supportEmail = settings.supportEmail || 'support@statusnest.com';
  const maintenanceMode = !!settings.maintenanceMode;
  const maintenanceCustomMessage = settings.maintenanceCustomMessage || 'The status dashboard is temporarily undergoing structural migrations. Diagnostic services remain active in the background.';
  const isOwnerPro = !!settings.isPro;
  const showPoweredBy = !isOwnerPro || settings.showPoweredBy !== false;

  // Track if any scheduled maintenance window is currently 'in-progress'
  const activeMaintenanceInProgress = React.useMemo(() => {
    return maintenances.find(m => m.status === 'in-progress');
  }, [maintenances]);

  // Track upcoming scheduled maintenance windows (scheduled & startTime is forward-looking or marked scheduled)
  const upcomingMaintenances = React.useMemo(() => {
    return maintenances.filter(m => m.status === 'scheduled');
  }, [maintenances]);

  // Uptime overall indicator state mapping
  const serviceOverallState = React.useMemo(() => {
    const statuses = services.map(s => s.status);
    if (statuses.includes('major-outage')) {
      return { 
        text: 'Major Outage — Core Systems Disruptions', 
        bg: 'bg-rose-50 border-rose-250 text-rose-800', 
        dot: 'bg-rose-500',
        icon: <XOctagon className="w-6 h-6 text-rose-600 flex-shrink-0" />
      };
    }
    if (statuses.includes('partial-outage')) {
      return { 
        text: 'Partial Outage — Internal Latency and Timeouts', 
        bg: 'bg-orange-50 border-orange-250 text-orange-800', 
        dot: 'bg-orange-505 bg-orange-500',
        icon: <AlertCircle className="w-6 h-6 text-orange-500 flex-shrink-0" />
      };
    }
    if (statuses.includes('degraded')) {
      return { 
        text: 'Degraded Performance — Soft Latency Peaks', 
        bg: 'bg-yellow-50 border-yellow-250 text-yellow-905 text-yellow-900', 
        dot: 'bg-yellow-500',
        icon: <AlertCircle className="w-6 h-6 text-yellow-600 flex-shrink-0" />
      };
    }
    return { 
      text: 'All Systems Fully Operational', 
      bg: 'bg-emerald-50 border-emerald-150 text-emerald-800', 
      dot: 'bg-emerald-500',
      icon: <CheckCircle className="w-6 h-6 text-emerald-600 flex-shrink-0" />
    };
  }, [services]);

  // Separate incidents into Active (Investigating, Identified, Monitoring) and Resolved (Past Resolved)
  const partitionIncidents = React.useMemo(() => {
    const active: Incident[] = [];
    const resolved: Incident[] = [];

    incidents.forEach(inc => {
      if (inc.status === 'resolved') {
        resolved.push(inc);
      } else {
        active.push(inc);
      }
    });

    return { active, resolved };
  }, [incidents]);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subEmail.trim()) return;
    
    // Register the subscriber in parent state
    onAddSubscriberFromPublic(subEmail.trim().toLowerCase());
    
    setSubEmail('');
    setSubName('');
    setShowSubSuccess(true);
    setTimeout(() => {
      setShowSubSuccess(false);
    }, 4500);
  };

  const getDayColor = (dayState: 'operational' | 'degraded' | 'partial-outage' | 'major-outage') => {
    switch (dayState) {
      case 'operational': return 'bg-emerald-500';
      case 'degraded': return 'bg-yellow-405 bg-yellow-400';
      case 'partial-outage': return 'bg-orange-405 bg-orange-400';
      case 'major-outage': return 'bg-rose-500 bg-red-500';
    }
  };

  const getServiceStatusText = (status: ServiceStatus) => {
    switch (status) {
      case 'operational': return { text: 'Operational', color: 'text-emerald-600' };
      case 'degraded': return { text: 'Degraded Performance', color: 'text-yellow-600' };
      case 'partial-outage': return { text: 'Partial Outage', color: 'text-orange-600' };
      case 'major-outage': return { text: 'Major Outage', color: 'text-red-500' };
    }
  };

  // Average 30 day uptime value
  const averageUptime = React.useMemo(() => {
    if (services.length === 0) return 100;
    const sum = services.reduce((acc, s) => acc + s.uptime, 0);
    return Number((sum / services.length).toFixed(2));
  }, [services]);

  // -------------------------------------------------------------
  // Full-screen roadblock layer if "Maintenance Mode" settings toggle is active
  // -------------------------------------------------------------
  if (maintenanceMode) {
    return (
      <div id="maintenance-roadblock" className="min-h-screen bg-slate-900 text-slate-100 font-sans flex flex-col justify-between selection:bg-slate-750">
        
        {/* Creator Back Nav to prevent admin soft-locks during edits */}
        <div className="bg-slate-950 text-slate-400 text-xs px-4 py-3 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-yellow-500 rounded-full animate-ping"></span>
            <span className="font-semibold text-slate-300">Administrative Maintenance Active</span>
          </div>
          <button 
            type="button"
            onClick={onBackToDashboard}
            className="flex items-center gap-1.5 text-indigo-300 hover:text-indigo-200 bg-white/5 hover:bg-white/10 px-2.5 py-1 rounded border border-white/10 cursor-pointer font-bold text-[11px]"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Return to Creator Console
          </button>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-lg w-full mx-auto space-y-6">
          <div className="w-16 h-16 bg-yellow-500/10 border border-yellow-500/25 rounded-full flex items-center justify-center text-yellow-500 mx-auto">
            <Lock className="w-8 h-8 animate-pulse" />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-center gap-2 flex-wrap">
              {logoUrl ? (
                <img src={logoUrl} alt="Logo" className="w-7 h-7 object-cover rounded" referrerPolicy="no-referrer" />
              ) : (
                <Logo size={24} />
              )}
              <h1 className="text-2xl font-black text-white tracking-tight">{companyName}</h1>
            </div>
            <p className="text-sm font-semibold uppercase text-yellow-505 text-yellow-500 tracking-widest text-xs">Site Scheduled Undergoing Maintenance</p>
          </div>

          <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 text-slate-300 text-xs text-left leading-relaxed max-w-prose shadow-2xl">
            {maintenanceCustomMessage}
          </div>

          <div className="text-xs text-slate-500">
            Need urgent assistance? Correspondence at <a href={`mailto:${supportEmail}`} className="text-indigo-400 underline font-medium hover:text-indigo-300">{supportEmail}</a>
          </div>
        </div>

        <footer className="py-8 text-center text-[10px] text-slate-600 border-t border-slate-850">
          {showPoweredBy ? (
            <p className="flex items-center justify-center gap-1">
              Powered by <Logo size={14} /> <b>StatusNest</b> SaaS Uptime Page System
            </p>
          ) : (
            <p>Uptime Operations. Official Corporate Status Monitor.</p>
          )}
        </footer>
      </div>
    );
  }

  return (
    <div id="public-status-page" className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col justify-between selection:bg-slate-200 text-left">
      
      {/* Sandbox Workspace Header */}
      <div className="bg-slate-900 text-white text-[11px] sm:text-xs px-4 py-2 sm:py-3 flex items-center justify-between border-b border-slate-800 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse"></span>
          <span className="text-slate-300 font-bold">Public live Page sandbox</span>
        </div>
        <button 
          type="button" 
          onClick={onBackToDashboard}
          className="flex items-center gap-1.5 text-indigo-300 hover:text-indigo-200 bg-white/5 hover:bg-white/10 px-2.5 py-1 rounded border border-white/10 cursor-pointer font-extrabold text-[11px]"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
        </button>
      </div>

      <div className="flex-1 py-10 md:py-16 max-w-3xl w-full mx-auto px-4 sm:px-6">
        
        {/* Main Header logotype */}
        <div className="flex flex-col sm:flex-row items-add-center sm:items-center justify-between gap-5 mb-8">
          <div className="flex items-center gap-3.5">
            {companyName === 'StatusNest' || !logoUrl || logoUrl.includes('photo-1618005182384-a83a8bd57fbe') ? (
              <Logo size={48} className="rounded-xl shadow-md" />
            ) : (
              <img 
                src={logoUrl} 
                alt={`${companyName} Logo`} 
                className="w-12 h-12 object-cover rounded-xl border border-slate-200 bg-white shadow-xs"
                referrerPolicy="no-referrer"
              />
            )}
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight leading-none">{companyName}</h1>
              <p className="text-xs text-slate-400 mt-1.5 font-bold uppercase tracking-wider">Live System operational report</p>
            </div>
          </div>
          
          <span className="text-[11px] text-slate-404 text-slate-400 font-mono">
            🕒 Last updated: {new Date().toLocaleTimeString()} UTC
          </span>
        </div>

        {/* 1. Maintenance Warning Banner (Show yellow banner if currently active maintenance is "In Progress") */}
        {activeMaintenanceInProgress && (
          <div className="mb-8 p-4 bg-yellow-50 border border-yellow-250 rounded-2xl flex gap-3.5 items-start text-yellow-905 text-yellow-900 shadow-sm animate-fade-in">
            <Calendar className="w-5.5 h-5.5 mt-0.5 text-yellow-600 flex-shrink-0 animate-bounce" />
            <div className="space-y-1">
              <h3 className="font-extrabold text-sm text-yellow-950">Active Structural Maintenance: {activeMaintenanceInProgress.title}</h3>
              <p className="text-xs text-yellow-800 leading-relaxed">
                {activeMaintenanceInProgress.description}
              </p>
              {activeMaintenanceInProgress.affectedServices && activeMaintenanceInProgress.affectedServices.length > 0 && (
                <div className="flex flex-wrap gap-1.5 items-center pt-1.5">
                  <span className="text-[9px] font-bold uppercase text-yellow-700">Limits/Affected:</span>
                  {activeMaintenanceInProgress.affectedServices.map(sid => {
                    const servName = services.find(s => s.id === sid)?.name || sid;
                    return (
                      <span key={sid} className="bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded text-[9px] font-bold border border-yellow-200">
                        {servName}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Global Operational status display */}
        <div className={`p-5 rounded-2xl border ${serviceOverallState.bg} flex items-center gap-4.5 mb-8 shadow-xs`}>
          {serviceOverallState.icon}
          <div>
            <h2 className="font-extrabold text-sm sm:text-base tracking-tight leading-normal">{serviceOverallState.text}</h2>
            <p className="text-xs opacity-85 mt-0.5 font-medium">Automatic diagnostics continuously sync latency variables and timeline reports.</p>
          </div>
        </div>

        {/* 2. Upcoming Scheduled Maintenance Section (Dedicated Block) */}
        {upcomingMaintenances.length > 0 && (
          <div className="mb-8 bg-indigo-50/55 border border-indigo-150 rounded-2xl overflow-hidden shadow-xs animate-fade-in p-5">
            <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
              <Calendar className="w-4.5 h-4.5 text-indigo-600" />
              Upcoming Scheduled System Maintenance
            </h3>
            <div className="mt-4 space-y-4">
              {upcomingMaintenances.map(maint => (
                <div key={maint.id} className="bg-white rounded-xl border border-indigo-100 p-4 space-y-2">
                  <div className="flex justify-between items-center gap-2 flex-wrap">
                    <h4 className="font-bold text-xs text-slate-800">{maint.title}</h4>
                    <span className="bg-indigo-100 text-indigo-800 text-[9px] font-bold px-2 py-0.5 rounded border border-indigo-200 uppercase">
                      Scheduled
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {maint.description}
                  </p>
                  <div className="flex justify-between items-center flex-wrap gap-2 text-[10px] text-slate-405 text-slate-400 font-mono">
                    <span>⏱️ Planned: {new Date(maint.startTime).toLocaleString()}</span>
                    <span>To: {new Date(maint.endTime).toLocaleTimeString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Components checking summary list */}
        <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs mb-8">
          <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center flex-wrap gap-2">
            <h3 className="font-extrabold text-slate-950 text-sm tracking-tight">Active Infrastructure Components</h3>
            <span className="text-[11px] bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-full py-0.5 px-2.5 font-bold tracking-tight">
              Average Uptime: {averageUptime}%
            </span>
          </div>

          <div className="p-5 sm:p-6 divide-y divide-slate-100 space-y-6 text-left">
            {services.length === 0 ? (
              <div className="text-center py-6 text-slate-400 text-sm">No operational components currently registered.</div>
            ) : (
              services.map((service, idx) => {
                const statText = getServiceStatusText(service.status);
                const incidentCount = incidents.filter(i => i.affectedServices.includes(service.id)).length;
                return (
                  <div key={service.id || idx} className={`${idx > 0 ? 'pt-6' : ''} space-y-3`}>
                    <div className="flex justify-between items-center flex-wrap gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-slate-850">{service.name}</span>
                        <span className="text-[10px] bg-slate-100 text-slate-500 border border-slate-200 px-1.5 py-0.2 rounded font-semibold">
                          💥 {incidentCount} Affected Incidents
                        </span>
                        
                        {/* Response Metrics in ms */}
                        <span className="text-[10px] font-mono text-slate-400">
                          📶 Ping: <b>{service.responseTime || 42}ms</b>
                        </span>
                      </div>
                      
                      <span className={`text-xs ${statText.color}`}>
                        {statText.text}
                      </span>
                    </div>

                    {/* 90-day chart blocks */}
                    <div className="flex gap-0.5 sm:gap-1">
                      {service.history.map((dayStatus, i) => (
                        <span 
                          key={i} 
                          className={`h-7 flex-1 rounded-xs transition-opacity hover:opacity-80 ${getDayColor(dayStatus)}`}
                          title={`Day ${90 - i} ago — Status: ${dayStatus}`}
                        ></span>
                      ))}
                    </div>

                    <div className="flex justify-between text-[10px] text-slate-404 text-slate-400 font-mono">
                      <span>90 days ago</span>
                      <span className="font-semibold text-slate-505 text-slate-500">
                        {service.uptime}% Uptime {service.lastChecked && `• Checked ${new Date(service.lastChecked).toLocaleTimeString()}`}
                      </span>
                      <span>Today</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* ACTIVE INCIDENTS FEED TIMELINE */}
        {partitionIncidents.active.length > 0 && (
          <div className="mb-8 space-y-4">
            <h3 className="font-extrabold text-slate-950 text-base tracking-tight">Active Incident Reports</h3>
            
            <div className="space-y-4">
              {partitionIncidents.active.map((incident) => (
                <div key={incident.id} className="bg-rose-50/45 border border-rose-150 rounded-2xl overflow-hidden p-5 sm:p-6 space-y-4 text-left">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div>
                      <span className="text-[9px] text-slate-400 uppercase tracking-wider font-mono">Discovered: {new Date(incident.createdAt).toUTCString()}</span>
                      <h4 className="font-extrabold text-rose-900 text-base leading-tight mt-0.5">{incident.title}</h4>
                    </div>
                    <span className="bg-rose-100 text-rose-800 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border border-rose-250 animate-pulse">
                      {incident.status}
                    </span>
                  </div>

                  <p className="text-xs text-rose-950/80 leading-relaxed max-w-prose">
                    {incident.description}
                  </p>

                  <div className="border-t border-rose-100 pb-2 pt-4">
                    <span className="text-[10px] uppercase font-mono font-bold text-rose-800 block mb-3">Incident Timeline (Chronological):</span>
                    <div className="space-y-4 pl-4 border-l-2 border-rose-200">
                      {/* Chronological (reverse updates which are sorted newest to oldest to show oldest first) */}
                      {[...incident.updates].reverse().map((update) => (
                        <div key={update.id} className="relative transition-all">
                          <span className="absolute left-[-22px] top-1.5 w-2 h-2 rounded-full bg-rose-500 border border-white"></span>
                          <span className="text-xs font-bold text-slate-800 capitalize uppercase">{update.status}</span>
                          <span className="text-[9px] text-slate-400 ml-2 font-mono">
                            {new Date(update.createdAt).toLocaleString()}
                          </span>
                          <p className="text-xs text-slate-600 mt-1 leading-normal max-w-prose">
                            {update.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* INTERACTIVE SUBSCRIBER REGISTRATION ROW WITH NAME & EMAIL */}
        <div className="bg-slate-950 text-white rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-between gap-6 mb-8 relative overflow-hidden">
          {/* Accent decoration element matches visual theme color setting */}
          <div className="absolute top-0 right-0 w-44 h-44 rounded-full blur-2xl -mr-12 -mt-12 pointer-events-none opacity-20" style={{ backgroundColor: accentColor }}></div>
          
          <div className="space-y-1.5 w-full text-center md:text-left md:max-w-md relative z-10">
            <h4 className="font-extrabold text-white text-base tracking-tight flex items-center gap-1.5 justify-center md:justify-start">
              <Bell className="w-4.5 h-4.5 text-indigo-450" /> Subscribe to Alerts
            </h4>
            <p className="text-xs text-slate-400 leading-normal">
              Register your workspace email to get notified immediately when outages are discovered, progressed, or resolved.
            </p>
          </div>

          <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2.5 w-full relative z-10">
            <input
              type="text"
              placeholder="Your name"
              value={subName}
              onChange={(e) => setSubName(e.target.value)}
              className="w-full bg-white/10 text-white border border-white/15 focus:border-white/40 rounded-xl px-3 py-2.5 text-xs focus:outline-hidden"
            />
            <input
              type="email"
              required
              placeholder="Email address"
              value={subEmail}
              onChange={(e) => setSubEmail(e.target.value)}
              className="w-full bg-white/10 text-white border border-white/15 focus:border-white/40 rounded-xl px-3 py-2.5 text-xs focus:outline-hidden"
            />
            <button 
              type="submit"
              className="px-5 py-2.5 text-slate-950 hover:opacity-90 font-bold rounded-xl text-xs transition-opacity flex items-center justify-center gap-1.5 cursor-pointer flex-shrink-0"
              style={{ backgroundColor: accentColor, color: accentColor === '#000000' ? '#ffffff' : '#0f172a' }}
            >
              Get Alerts <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>

        {showSubSuccess && (
          <div className="p-3 bg-emerald-50 border border-emerald-150 rounded-xl text-emerald-800 text-xs font-semibold text-center mb-6 animate-fade-in">
            🎉 Alert channel registered successfully! We will broadcast diagnostics dynamically to you.
          </div>
        )}

        {/* HISTORICAL RESOLVED INCIDENTS */}
        <div className="space-y-4 text-left">
          <h3 className="font-extrabold text-slate-950 text-base tracking-tight">Past Incident Records</h3>
          
          {partitionIncidents.resolved.length === 0 ? (
            <div className="text-center py-8 bg-white rounded-2xl border border-slate-200/60 text-slate-400 text-xs font-semibold">
              No historical incident logs on record.
            </div>
          ) : (
            <div className="space-y-4">
              {partitionIncidents.resolved.map((incident) => (
                <div key={incident.id} className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 space-y-3.5 hover:shadow-xs transition-all">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <div>
                      <span className="text-[9px] text-emerald-800 bg-emerald-50 border border-emerald-155 font-bold px-2 py-0.5 rounded border max-w-fit uppercase">
                        RESOLVED
                      </span>
                      <h4 className="font-extrabold text-slate-950 text-sm tracking-tight mt-2 leading-none">{incident.title}</h4>
                    </div>
                    <span className="text-[9px] text-slate-400 font-mono self-end sm:self-auto">
                      Resolved: {incident.resolvedAt ? new Date(incident.resolvedAt).toLocaleDateString() : 'Recently'}
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 leading-normal max-w-prose">
                    {incident.description}
                  </p>

                  <div className="border-t border-slate-100 pt-3.5">
                    <span className="text-[9px] font-bold text-slate-400 block uppercase mb-1">Timeline Updates (Chronological):</span>
                    <div className="space-y-3 pl-3.5 border-l border-slate-200">
                      {[...incident.updates].reverse().map((update) => (
                        <div key={update.id} className="text-xs">
                          <span className="font-bold text-slate-705 uppercase text-slate-650 mr-1 bg-slate-100 px-1 py-0.2 rounded text-[9px] tracking-wide border">{update.status}:</span>
                          <span className="text-slate-500">{update.description}</span>
                          <span className="text-[9px] text-slate-400 font-mono ml-2">({new Date(update.createdAt).toLocaleString()})</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Branded public copyright footer */}
      <footer className="bg-slate-100 border-t border-slate-200 py-10 text-center text-slate-400 text-xs">
        {showPoweredBy ? (
          <div className="flex items-center justify-center gap-1.5 text-slate-500 font-medium">
            Powered by <Logo size={20} /> <a href="https://statusnest.netlify.app" target="_blank" rel="noopener noreferrer" className="font-bold text-indigo-600 hover:underline">StatusNest</a>
          </div>
        ) : (
          <div className="text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
            Official Corporate Infrastructure Monitor • {companyName}
          </div>
        )}
        <p className="mt-2 text-[10px] text-slate-400">Copyright © 2026. Continuous automated status sync channels.</p>
        <p className="mt-1 text-[10px] text-slate-400">Support correspondence: <a href={`mailto:${supportEmail}`} className="text-indigo-500 font-bold hover:underline">{supportEmail}</a></p>
        <div className="mt-4 pt-4 border-t border-slate-200/50 max-w-xs mx-auto">
          <button 
            type="button"
            onClick={onBackToDashboard}
            className="text-[10px] text-slate-400 hover:text-indigo-600 transition-colors font-medium underline cursor-pointer"
          >
            Are you the owner? Login to administrative dashboard
          </button>
        </div>
      </footer>
    </div>
  );
}
