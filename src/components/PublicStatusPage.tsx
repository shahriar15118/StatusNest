import React, { useState } from 'react';
import { 
  ArrowLeft, 
  CheckCircle, 
  AlertCircle, 
  XOctagon, 
  Bell, 
  ExternalLink, 
  HelpCircle,
  Clock,
  ShieldCheck,
  Send,
  Heart
} from 'lucide-react';
import { Service, Incident, Settings, Subscriber, ServiceStatus, IncidentStatus } from '../types';

interface PublicStatusPageProps {
  services: Service[];
  incidents: Incident[];
  settings: Settings;
  subscribers: Subscriber[];
  onAddSubscriberFromPublic: (email: string) => void;
  onBackToDashboard: () => void;
}

export default function PublicStatusPage({
  services,
  incidents,
  settings,
  subscribers,
  onAddSubscriberFromPublic,
  onBackToDashboard
}: PublicStatusPageProps) {
  const [subEmail, setSubEmail] = useState('');
  const [showSubSuccess, setShowSubSuccess] = useState(false);
  
  // Custom status parameters
  const serviceOverallState = React.useMemo(() => {
    const statuses = services.map(s => s.status);
    if (statuses.includes('major-outage')) {
      return { 
        text: 'Major Outage - Some Systems Down', 
        bg: 'bg-rose-50 border-rose-200 text-rose-800', 
        dot: 'bg-rose-500',
        icon: <XOctagon className="w-6 h-6 text-rose-600 flex-shrink-0" />
      };
    }
    if (statuses.includes('partial-outage')) {
      return { 
        text: 'Partial Outage - Investigating Core Latency', 
        bg: 'bg-orange-50 border-orange-200 text-orange-850', 
        dot: 'bg-orange-500',
        icon: <AlertCircle className="w-6 h-6 text-orange-600 flex-shrink-0" />
      };
    }
    if (statuses.includes('degraded')) {
      return { 
        text: 'Degraded Performance on Secondary Nodes', 
        bg: 'bg-yellow-50 border-yellow-250 text-yellow-900', 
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
    onAddSubscriberFromPublic(subEmail.trim());
    setSubEmail('');
    setShowSubSuccess(true);
    setTimeout(() => {
      setShowSubSuccess(false);
    }, 4000);
  };

  const getDayColor = (dayState: 'operational' | 'degraded' | 'partial-outage' | 'major-outage') => {
    switch (dayState) {
      case 'operational': return 'bg-emerald-500';
      case 'degraded': return 'bg-yellow-400';
      case 'partial-outage': return 'bg-orange-400';
      case 'major-outage': return 'bg-red-500';
    }
  };

  const getServiceStatusText = (status: ServiceStatus) => {
    switch (status) {
      case 'operational': return { text: 'Operational', color: 'text-emerald-600 font-bold' };
      case 'degraded': return { text: 'Degraded Performance', color: 'text-yellow-600 font-bold' };
      case 'partial-outage': return { text: 'Partial Outage', color: 'text-orange-600 font-bold' };
      case 'major-outage': return { text: 'Major Outage', color: 'text-red-600 font-bold' };
    }
  };

  // Average 30 day uptime value
  const averageUptime = React.useMemo(() => {
    if (services.length === 0) return 100;
    const sum = services.reduce((acc, s) => acc + s.uptime, 0);
    return Number((sum / services.length).toFixed(2));
  }, [services]);

  return (
    <div id="public-status-page" className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col justify-between selection:bg-slate-200">
      
      {/* SaaS Preview Navigation Bar Overlay */}
      <div className="bg-slate-900 text-white text-xs px-4 py-2 flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
          <span className="text-slate-300 font-semibold">Public Status Page Sandbox View</span>
        </div>
        <button 
          onClick={onBackToDashboard}
          className="flex items-center gap-1 text-indigo-300 hover:text-indigo-200 transition-colors bg-white/5 hover:bg-white/10 px-3 py-1 rounded-md border border-white/10 cursor-pointer font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Creator Dashboard
        </button>
      </div>

      <div className="flex-1 py-10 md:py-16 max-w-3xl w-full mx-auto px-4 sm:px-6">
        
        {/* Page Top Branding Row */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 mb-8">
          <div className="flex items-center gap-3.5">
            {settings.logoUrl ? (
              <img 
                src={settings.logoUrl} 
                alt={`${settings.companyName} Logotype`} 
                className="w-12 h-12 object-cover rounded-xl border border-slate-200 bg-white"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-12 h-12 bg-indigo-600 text-white flex items-center justify-center font-extrabold text-lg rounded-xl shadow-md">
                {settings.companyName.substring(0, 2).toUpperCase()}
              </div>
            )}
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight leading-none">{settings.companyName}</h1>
              <p className="text-xs text-slate-400 mt-1 font-semibold block uppercase tracking-wider">Live System operational report</p>
            </div>
          </div>
          
          <span className="text-xs text-slate-400 font-mono">
            Updated: {new Date().toLocaleTimeString()} UTC
          </span>
        </div>

        {/* Global System Status Announcement Banner */}
        <div className={`p-5 rounded-2xl border ${serviceOverallState.bg} flex items-center gap-4.5 mb-8 shadow-xs`}>
          {serviceOverallState.icon}
          <div>
            <h2 className="font-extrabold text-base tracking-tight leading-normal">{serviceOverallState.text}</h2>
            <p className="text-xs opacity-85 mt-0.5 font-medium">Automatic diagnostics continuously sync metrics with active incident states.</p>
          </div>
        </div>

        {/* Component Services List Panel */}
        <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs mb-8">
          <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center flex-wrap gap-2">
            <h3 className="font-extrabold text-slate-950 text-sm tracking-tight">Active Infrastructure Components</h3>
            <span className="text-[11px] bg-slate-200 text-slate-700 rounded-full py-0.5 px-2.5 font-bold tracking-tight">
              Average Uptime: {averageUptime}%
            </span>
          </div>

          <div className="p-5 sm:p-6 divide-y divide-slate-100 space-y-6">
            {services.length === 0 ? (
              <div className="text-center py-6 text-slate-400 text-sm">No operational components currently added.</div>
            ) : (
              services.map((service, idx) => {
                const statText = getServiceStatusText(service.status);
                return (
                  <div key={service.id || idx} className={`${idx > 0 ? 'pt-6' : ''} space-y-3 text-left`}>
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-sm text-slate-850">{service.name}</span>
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

                    <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                      <span>90 days ago</span>
                      <span className="font-semibold text-slate-500">{service.uptime}% Uptime</span>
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
                <div key={incident.id} className="bg-rose-50/40 border border-rose-100 rounded-2xl overflow-hidden p-5 sm:p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div>
                      <span className="text-[9px] text-slate-400 uppercase tracking-wider font-mono">Discovered: {new Date(incident.createdAt).toUTCString()}</span>
                      <h4 className="font-extrabold text-rose-900 text-base leading-tight mt-0.5">{incident.title}</h4>
                    </div>
                    <span className="bg-rose-100 text-rose-800 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border border-rose-200/50 animate-pulse">
                      {incident.status}
                    </span>
                  </div>

                  <p className="text-xs text-rose-950/80 leading-relaxed max-w-prose">
                    {incident.description}
                  </p>

                  <div className="border-t border-rose-100/50 pt-4">
                    <span className="text-[10px] uppercase font-mono font-bold text-rose-850 block mb-3">Live updates:</span>
                    <div className="space-y-4 pl-4 border-l-2 border-rose-200">
                      {incident.updates.map((update) => (
                        <div key={update.id} className="relative">
                          <span className="absolute left-[-22px] top-1.5 w-2 h-2 rounded-full bg-rose-500 border border-white"></span>
                          <span className="text-xs font-bold text-slate-800 capitalize">{update.status}</span>
                          <span className="text-[9px] text-slate-450 ml-2 font-mono">
                            {new Date(update.createdAt).toUTCString()}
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

        {/* FIXED CUSTOM SUBSCRIBER REGISTRATION ROW */}
        <div className="bg-slate-950 text-white rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 mb-8 relative overflow-hidden">
          {/* Accent decoration element matches visual theme color setting */}
          <div className="absolute top-0 right-0 w-44 h-44 rounded-full blur-2xl -mr-12 -mt-12 pointer-events-none opacity-30" style={{ backgroundColor: settings.accentColor }}></div>
          
          <div className="space-y-1 md:max-w-xs text-center md:text-left">
            <h4 className="font-extrabold text-white text-base tracking-tight flex items-center gap-1.5 justify-center md:justify-start">
              <Bell className="w-4.5 h-4.5" /> Subscribe to Alerts
            </h4>
            <p className="text-xs text-slate-400 leading-normal">
              Get immediate alerts when downtime occurs or gets resolved. No promotion spam.
            </p>
          </div>

          <form onSubmit={handleSubscribe} className="flex gap-2 w-full md:w-auto flex-shrink-0 relative z-10">
            <input
              type="email"
              required
              required-pattern=".+@.+\..+"
              placeholder="Enter your email"
              value={subEmail}
              onChange={(e) => setSubEmail(e.target.value)}
              className="w-full md:w-48 bg-white/10 text-white border border-white/15 focus:border-white/40 rounded-xl px-3 py-2.5 text-xs focus:outline-hidden text-center md:text-left"
            />
            <button 
              type="submit"
              className="px-4.5 py-2.5 text-slate-950 hover:bg-opacity-90 font-bold rounded-xl text-xs transition-opacity flex items-center justify-center gap-1.5 cursor-pointer flex-shrink-0"
              style={{ backgroundColor: settings.accentColor, color: settings.accentColor === '#000000' ? '#ffffff' : '#0f172a' }}
            >
              Get Alerts <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>

        {showSubSuccess && (
          <div className="p-3 bg-emerald-50 border border-emerald-150 rounded-xl text-emerald-800 text-xs font-semibold text-center mb-6 animate-fade-in">
            🎉 Alert targeted registered successfully. We will monitor and notify you immediately of incidents!
          </div>
        )}

        {/* INACTIVE / PAST RESOLVED HISTORICAL INCIDENTS */}
        <div className="space-y-4">
          <h3 className="font-extrabold text-slate-950 text-base tracking-tight">Past Incident Records</h3>
          
          {partitionIncidents.resolved.length === 0 ? (
            <div className="text-center py-8 bg-white rounded-2xl border border-slate-200/60 text-slate-400 text-xs font-semibold">
              No historical incident logs on record.
            </div>
          ) : (
            <div className="space-y-4">
              {partitionIncidents.resolved.map((incident) => (
                <div key={incident.id} className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 space-y-3.5">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <div>
                      <span className="text-[10px] text-slate-400 font-mono font-bold block bg-slate-100 border border-slate-200 px-2 py-0.5 rounded max-w-fit">
                        RESOLVED
                      </span>
                      <h4 className="font-extrabold text-slate-950 text-sm tracking-tight mt-2.5 leading-none">{incident.title}</h4>
                    </div>
                    <span className="text-[9px] text-slate-400 font-mono self-end sm:self-auto">
                      Resolved: {incident.resolvedAt ? new Date(incident.resolvedAt).toLocaleDateString() : 'Recently'}
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 leading-normal max-w-prose">
                    {incident.description}
                  </p>

                  <div className="border-t border-slate-100 pt-3.5 space-y-3 pl-3 border-l-2 border-indigo-200">
                    {incident.updates.slice(0, 1).map((update) => (
                      <div key={update.id} className="text-xs">
                        <span className="font-bold text-slate-700 capitalize mr-1">{update.status}:</span>
                        <span className="text-slate-500">{update.description}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Public Page branding footer */}
      <footer className="bg-slate-100 border-t border-slate-200 py-10 text-center text-slate-400 text-xs">
        <div className="flex items-center justify-center gap-1">
          Powered by <div className="w-5 h-5 bg-slate-800 text-white flex items-center justify-center font-bold rounded text-[10px] scale-90">S</div> <span className="font-bold text-slate-600">StatusNest</span>
        </div>
        <p className="mt-2 text-[10px] text-slate-400">Copyright © 2026. Official organizational uptime console.</p>
      </footer>
    </div>
  );
}
