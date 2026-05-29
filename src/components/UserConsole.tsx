import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  LogOut, 
  Globe, 
  RefreshCw, 
  Plus, 
  Trash, 
  Shield, 
  Layers 
} from 'lucide-react';
import Logo from './Logo';

interface UserConsoleProps {
  userEmail: string;
  onLogout: () => void;
}

interface CustomMonitor {
  id: string;
  name: string;
  url: string;
  status: 'active' | 'paused';
  health: 'operational' | 'degraded' | 'down';
  responseTime: number; // in ms
  history: number[]; // response time history
}

export default function UserConsole({ userEmail, onLogout }: UserConsoleProps) {
  const [activeTab, setActiveTab] = useState<'monitors' | 'subscriptions'>('monitors');
  
  // Custom user monitors loaded from localStorage for true interactive fidelity
  const [monitors, setMonitors] = useState<CustomMonitor[]>(() => {
    const saved = localStorage.getItem(`statusnest_monitors_${userEmail}`);
    if (saved) return JSON.parse(saved);
    
    // Fallback Initial interactive workspace data
    return [
      {
        id: 'mon-1',
        name: 'My Personal API Gateway',
        url: 'https://api.myproject.com/v1/health',
        status: 'active',
        health: 'operational',
        responseTime: 184,
        history: [190, 185, 210, 195, 178, 182, 184]
      },
      {
        id: 'mon-2',
        name: 'Superb Client Landing Page',
        url: 'https://myproject.com',
        status: 'active',
        health: 'operational',
        responseTime: 312,
        history: [305, 340, 290, 310, 312, 330, 312]
      }
    ];
  });

  // User input states for adding a target custom monitor
  const [newMonitorName, setNewMonitorName] = useState('');
  const [newMonitorUrl, setNewMonitorUrl] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [pingingId, setPingingId] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(`statusnest_monitors_${userEmail}`, JSON.stringify(monitors));
  }, [monitors, userEmail]);

  const handleAddMonitor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMonitorName || !newMonitorUrl) return;

    let formattedUrl = newMonitorUrl.trim();
    if (!/^https?:\/\//i.test(formattedUrl)) {
      formattedUrl = 'https://' + formattedUrl;
    }

    const newMon: CustomMonitor = {
      id: `mon-${Date.now()}`,
      name: newMonitorName.trim(),
      url: formattedUrl,
      status: 'active',
      health: 'operational',
      responseTime: Math.floor(Math.random() * 200) + 100,
      history: [120, 150, 180, 210, 140, 170, Math.floor(Math.random() * 200) + 100]
    };

    setMonitors([newMon, ...monitors]);
    setNewMonitorName('');
    setNewMonitorUrl('');
    setIsAdding(false);
  };

  const handleDeleteMonitor = (id: string) => {
    setMonitors(monitors.filter(m => m.id !== id));
  };

  const handleToggleStatus = (id: string) => {
    setMonitors(monitors.map(m => {
      if (m.id === id) {
        return {
          ...m,
          status: m.status === 'active' ? 'paused' : 'active'
        };
      }
      return m;
    }));
  };

  const handlePingMonitor = (id: string) => {
    setPingingId(id);
    setTimeout(() => {
      setMonitors(prev => prev.map(m => {
        if (m.id === id) {
          const newTime = Math.floor(Math.random() * 280) + 70;
          const randomOutcome = Math.random();
          let healthState: 'operational' | 'degraded' | 'down' = 'operational';
          if (randomOutcome > 0.95) healthState = 'down';
          else if (randomOutcome > 0.85) healthState = 'degraded';

          const updatedHistory = [...m.history.slice(1), newTime];
          return {
            ...m,
            responseTime: newTime,
            health: healthState,
            history: updatedHistory
          };
        }
        return m;
      }));
      setPingingId(null);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-slate-55 text-slate-800 font-sans pb-16 selection:bg-indigo-150 selection:text-indigo-900">
      {/* Upper Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo size={36} />
            <div>
              <span className="font-sans font-black text-lg tracking-tight text-slate-900 block leading-none">StatusNest</span>
              <span className="text-[10px] text-slate-450 font-semibold tracking-wider uppercase">User Subscriber Workspace</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:inline-flex items-center gap-1.5 bg-indigo-50 border border-indigo-100 rounded-full px-3 py-1 text-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-650 animate-pulse"></span>
              <span className="text-indigo-800 font-semibold text-[11px]">User Engine Connected</span>
            </div>
            
            <div className="h-6 w-[1px] bg-slate-200 hidden sm:block"></div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200 max-w-[170px] truncate">
                {userEmail}
              </span>
              <button 
                onClick={onLogout}
                className="flex items-center gap-1 text-xs text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-100 font-semibold px-3 py-1.5 rounded-lg transition-all cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* Core Workspace Description banner */}
        <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 mb-8 relative overflow-hidden shadow-xl">
          <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-indigo-600/10 rounded-full filter blur-3xl pointer-events-none"></div>
          <div className="relative z-10 max-w-3xl text-left">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-indigo-300 bg-indigo-950/80 px-2.5 py-1 rounded-md border border-indigo-900 mb-4">
              <Layers className="w-3.5 h-3.5" /> Normal User Dashboard Active
            </span>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white mb-2">Welcome to your Personal Workspace</h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              As a registered developer account, you have distinct sandboxed workspace capabilities. Set up your custom URL monitors ("My Works") to track performance, inspect check latencies, and capture operational status sequences.
            </p>
          </div>
        </div>

        {/* Workspace Switch Tabs */}
        <div className="flex border-b border-slate-200 gap-1.5 mb-8">
          <button
            onClick={() => setActiveTab('monitors')}
            className={`pb-3.5 px-4 font-bold text-sm border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'monitors'
                ? 'border-indigo-600 text-indigo-700'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Target Web Monitors ({monitors.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('subscriptions')}
            className={`pb-3.5 px-4 font-bold text-sm border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'subscriptions'
                ? 'border-indigo-600 text-indigo-700'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>Operational Roles & Guard</span>
          </button>
        </div>

        {/* Tab 1: Custom Endpoint Performance Monitors */}
        {activeTab === 'monitors' && (
          <div className="space-y-6 text-left">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-extrabold text-xl text-slate-950 tracking-tight">Active API & Endpoint Targets</h2>
                <p className="text-xs text-slate-500 mt-1">Configure and inspect manual mock targets simulating high-frequency interval check cycles.</p>
              </div>
              <button
                onClick={() => setIsAdding(!isAdding)}
                className="inline-flex items-center gap-1.5 px-4.5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm active:scale-97 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{isAdding ? 'Close Builder' : 'Add Custom Target URL'}</span>
              </button>
            </div>

            {/* Expandable Monitor Builder */}
            {isAdding && (
              <form onSubmit={handleAddMonitor} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4 max-w-2xl">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100 text-slate-800">
                  <Globe className="w-4 h-4 text-indigo-600" />
                  <span className="font-bold text-sm">Deploy New Endpoint Checker</span>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase">Service / API Name</label>
                    <input
                      type="text"
                      required
                      value={newMonitorName}
                      onChange={(e) => setNewMonitorName(e.target.value)}
                      placeholder="e.g. Supabase Auth Microservice"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase">Monitor Target Address (URL)</label>
                    <input
                      type="text"
                      required
                      value={newMonitorUrl}
                      onChange={(e) => setNewMonitorUrl(e.target.value)}
                      placeholder="e.g. api.myapp.com/health"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-3 text-xs font-bold">
                  <button 
                    type="button" 
                    onClick={() => setIsAdding(false)}
                    className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 cursor-pointer shadow-xs"
                  >
                    Register Monitor Target
                  </button>
                </div>
              </form>
            )}

            {/* Monitors Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {monitors.map((mon) => (
                <div 
                  key={mon.id}
                  className={`bg-white rounded-2xl border p-5 shadow-xs transition-all relative ${
                    mon.status === 'paused' ? 'border-slate-200 opacity-65' : 'border-indigo-100 hover:border-indigo-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="overflow-hidden">
                      <h3 className="font-bold text-slate-900 text-sm truncate">{mon.name}</h3>
                      <span className="text-[11px] text-slate-400 font-mono block mt-0.5 truncate">{mon.url}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {mon.status === 'active' ? (
                        <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md flex items-center gap-1 border ${
                          mon.health === 'operational' 
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-100' 
                            : mon.health === 'degraded' 
                            ? 'bg-amber-50 text-amber-800 border-amber-100'
                            : 'bg-rose-50 text-rose-800 border-rose-100'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            mon.health === 'operational' ? 'bg-emerald-500 animate-ping' : mon.health === 'degraded' ? 'bg-amber-500' : 'bg-rose-500 animate-pulse'
                          }`}></span>
                          {mon.health}
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-md uppercase font-bold tracking-wider">
                          Paused
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Horizontal visual history bar (the last 7 pings sequence) */}
                  <div className="mb-4">
                    <div className="flex items-baseline justify-between text-[11px] text-slate-400 font-mono mb-2">
                      <span>Historical Uptime Blocks (Latest)</span>
                      <span>Avg <strong>{mon.responseTime}ms</strong></span>
                    </div>
                    
                    <div className="flex gap-1 h-8 items-end bg-slate-50 rounded-lg p-1.5 border border-slate-100">
                      {mon.history.map((t, index) => (
                        <div 
                          key={index}
                          className={`flex-1 rounded-xs transition-all ${
                            mon.status === 'paused' 
                              ? 'bg-slate-200' 
                              : index === mon.history.length - 1 && pingingId === mon.id
                              ? 'bg-indigo-300 animate-pulse'
                              : mon.health === 'down' ? 'bg-rose-500' : 'bg-indigo-500'
                          }`}
                          style={{ height: `${Math.min(100, Math.max(15, (t / 400) * 100))}%` }}
                          title={`Ping latency: ${t}ms`}
                        ></div>
                      ))}
                    </div>
                  </div>

                  {/* Operational Settings buttons footer */}
                  <div className="flex items-center justify-between pt-3.5 border-t border-slate-100 text-xs font-bold gap-3">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(mon.id)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
                      >
                        {mon.status === 'active' ? 'Hold' : 'Resume'}
                      </button>
                      
                      <button
                        type="button"
                        onClick={() => handleDeleteMonitor(mon.id)}
                        className="px-2 py-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-55 hover:border-rose-100 cursor-pointer border border-transparent"
                        title="Delete target"
                      >
                        <Trash className="w-4 h-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={mon.status === 'paused' || pingingId === mon.id}
                      onClick={() => handlePingMonitor(mon.id)}
                      className="px-3.5 py-1.5 text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 rounded-lg transition-all flex items-center gap-1.5 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${pingingId === mon.id ? 'animate-spin' : ''}`} />
                      <span>{pingingId === mon.id ? 'Pinging...' : 'Trigger Ping'}</span>
                    </button>
                  </div>
                </div>
              ))}

              {monitors.length === 0 && (
                <div className="col-span-full border-2 border-dashed border-slate-200 rounded-2xl p-10 text-center text-slate-400">
                  <Globe className="w-10 h-10 mx-auto text-slate-300 mb-3" />
                  <p className="font-bold text-slate-600">No Custom Destination URL Monitors Declared</p>
                  <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">Click "Add Custom Target URL" above to configure your endpoint check telemetry logs.</p>
                </div>
              )}
            </div>
          </div>
        )}



        {/* Tab 3: Security & Operational Roles guidelines */}
        {activeTab === 'subscriptions' && (
          <div className="space-y-6 text-left max-w-4xl">
            <div>
              <h2 className="font-extrabold text-xl text-slate-950 tracking-tight">StatusNest Operational Guard & Security</h2>
              <p className="text-xs text-slate-500 mt-1">Understanding credentials verification boundary conditions and database segregation rules.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3.5 shadow-xs">
                <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 mb-2">
                  <Shield className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-900 text-sm">Administrative Console Role</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Only the memorized chief administrator credential holds read/write clearance to create new main services status timelines, resolve pending incidents, modify white-labeling logos, and control organizational operational variables.
                </p>
                <div className="bg-rose-50 border border-rose-100 p-3 rounded-lg">
                  <span className="text-[10px] text-rose-700 uppercase font-black tracking-wider block mb-1">Authorization Lock</span>
                  <span className="text-xs text-slate-600 leading-relaxed block">
                    Regular user profiles are strictly locked out of the administration console dashboard using Postgres triggers and UI verification constraints.
                  </span>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3.5 shadow-xs">
                <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center text-emerald-600 mb-2">
                  <Activity className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-900 text-sm">User & Developer Workspace</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Developer users leverage this safe environment to catalog custom mock ping check structures, test API endpoint response latencies, and capture operational status sequences.
                </p>
                <div className="bg-indigo-50 border border-indigo-100 p-3 rounded-lg">
                  <span className="text-[10px] text-indigo-700 uppercase font-black tracking-wider block mb-1">State persistence</span>
                  <span className="text-xs text-slate-600 leading-relaxed block">
                    All endpoint targets, latencies, and check frequencies are securely cached against your email profile index in local storage for instant testing without server cold starts.
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
