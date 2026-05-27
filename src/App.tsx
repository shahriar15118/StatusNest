import { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import Dashboard from './components/Dashboard';
import PublicStatusPage from './components/PublicStatusPage';
import { Service, Incident, Settings, Subscriber } from './types';
import { 
  INITIAL_SERVICES, 
  INITIAL_INCIDENTS, 
  INITIAL_SETTINGS, 
  INITIAL_SUBSCRIBERS 
} from './initialData';

export default function App() {
  // Navigation Router: 'landing', 'dashboard', or 'public'
  const [currentView, setCurrentView] = useState<'landing' | 'dashboard' | 'public'>(() => {
    const savedView = localStorage.getItem('statusnest_current_view');
    if (savedView === 'dashboard' || savedView === 'public' || savedView === 'landing') {
      return savedView;
    }
    return 'landing';
  });

  // Dynamic States loaded with fallback to pre-loaded realistic demo datasets
  const [services, setServices] = useState<Service[]>(() => {
    const saved = localStorage.getItem('statusnest_services');
    return saved ? JSON.parse(saved) : INITIAL_SERVICES;
  });

  const [incidents, setIncidents] = useState<Incident[]>(() => {
    const saved = localStorage.getItem('statusnest_incidents');
    return saved ? JSON.parse(saved) : INITIAL_INCIDENTS;
  });

  const [settings, setSettings] = useState<Settings>(() => {
    const saved = localStorage.getItem('statusnest_settings');
    return saved ? JSON.parse(saved) : INITIAL_SETTINGS;
  });

  const [subscribers, setSubscribers] = useState<Subscriber[]>(() => {
    const saved = localStorage.getItem('statusnest_subscribers');
    return saved ? JSON.parse(saved) : INITIAL_SUBSCRIBERS;
  });

  // Track state changes and sync to client-side localStorage
  useEffect(() => {
    localStorage.setItem('statusnest_current_view', currentView);
  }, [currentView]);

  useEffect(() => {
    localStorage.setItem('statusnest_services', JSON.stringify(services));
  }, [services]);

  useEffect(() => {
    localStorage.setItem('statusnest_incidents', JSON.stringify(incidents));
  }, [incidents]);

  useEffect(() => {
    localStorage.setItem('statusnest_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('statusnest_subscribers', JSON.stringify(subscribers));
  }, [subscribers]);

  // Public Alerts flow addition integration callback
  const handleAddNewSubscriberFromPublic = (email: string) => {
    const emailLower = email.trim().toLowerCase();
    const isDup = subscribers.some(s => s.email.toLowerCase() === emailLower);
    if (isDup) return;

    const newSub: Subscriber = {
      id: `sub-${Date.now()}`,
      email: emailLower,
      createdAt: new Date().toISOString()
    };
    setSubscribers([newSub, ...subscribers]);
  };

  return (
    <div className="w-full min-h-screen bg-slate-50 transition-all duration-300">
      
      {/* 1. MARKETING LANDING PAGE VIEW */}
      {currentView === 'landing' && (
        <LandingPage 
          onEnterDashboard={() => setCurrentView('dashboard')}
          onViewDefaultPublic={() => setCurrentView('public')}
        />
      )}

      {/* 2. CREATOR CONSOLE DASHBOARD VIEW */}
      {currentView === 'dashboard' && (
        <Dashboard 
          services={services}
          incidents={incidents}
          settings={settings}
          subscribers={subscribers}
          onUpdateServices={setServices}
          onUpdateIncidents={setIncidents}
          onUpdateSettings={setSettings}
          onUpdateSubscribers={setSubscribers}
          onLogout={() => setCurrentView('landing')}
          onViewPublic={() => setCurrentView('public')}
        />
      )}

      {/* 3. PUBLIC BRANDED STATUS PAGE VIEW */}
      {currentView === 'public' && (
        <PublicStatusPage 
          services={services}
          incidents={incidents}
          settings={settings}
          subscribers={subscribers}
          onAddSubscriberFromPublic={handleAddNewSubscriberFromPublic}
          onBackToDashboard={() => setCurrentView('dashboard')}
        />
      )}

    </div>
  );
}
