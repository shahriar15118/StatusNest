import { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import Dashboard from './components/Dashboard';
import PublicStatusPage from './components/PublicStatusPage';
import UserConsole from './components/UserConsole';
import { Service, Incident, Settings, Subscriber, Maintenance, ActivityAction } from './types';
import { 
  INITIAL_SERVICES, 
  INITIAL_INCIDENTS, 
  INITIAL_SETTINGS, 
  INITIAL_SUBSCRIBERS 
} from './initialData';

export default function App() {
  // Session User State holds authenticated login identity
  const [loggedInUser, setLoggedInUser] = useState<{ role: 'admin' | 'user'; email: string } | null>(() => {
    const saved = localStorage.getItem('statusnest_logged_in_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Navigation Router: 'landing', 'dashboard', 'public', or 'user_console'
  const [currentView, setCurrentView] = useState<'landing' | 'dashboard' | 'public' | 'user_console'>(() => {
    const savedView = localStorage.getItem('statusnest_current_view');
    const savedUser = localStorage.getItem('statusnest_logged_in_user');
    const parsedUser = savedUser ? JSON.parse(savedUser) : null;

    if (savedView === 'dashboard') {
      return parsedUser?.role === 'admin' ? 'dashboard' : 'landing';
    }
    if (savedView === 'user_console') {
      return parsedUser?.role === 'user' ? 'user_console' : 'landing';
    }
    if (savedView === 'public') {
      return 'public';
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

  const [maintenances, setMaintenances] = useState<Maintenance[]>(() => {
    const saved = localStorage.getItem('statusnest_maintenances');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'maint-1',
        title: 'Database Schema Migration & Indexes',
        affectedServices: ['database-cluster'],
        startTime: new Date(Date.now() + 18 * 3600 * 1000).toISOString().slice(0, 16), // ~18 hours from now
        endTime: new Date(Date.now() + 20 * 3600 * 1000).toISOString().slice(0, 16),
        description: 'Scheduled maintenance window to execute structural schema updates and apply query optimizations.',
        status: 'scheduled',
        createdAt: new Date().toISOString()
      }
    ];
  });

  const [activities, setActivities] = useState<ActivityAction[]>(() => {
    const saved = localStorage.getItem('statusnest_activities');
    if (saved) return JSON.parse(saved);
    return [
      { id: 'act-1', action: 'API Gateway verified and operational', timestamp: new Date(Date.now() - 3 * 60000).toISOString() },
      { id: 'act-2', action: 'Database replica synchronization monitored successfully', timestamp: new Date(Date.now() - 14 * 60000).toISOString() },
      { id: 'act-3', action: 'Workspace subscription parameters verified', timestamp: new Date(Date.now() - 2 * 3600000).toISOString() },
      { id: 'act-4', action: 'Initial demo datasets loaded into Local Workspace', timestamp: new Date(Date.now() - 24 * 3600000).toISOString() }
    ];
  });

  // Save session states and route indicators to localStorage
  useEffect(() => {
    if (loggedInUser) {
      localStorage.setItem('statusnest_logged_in_user', JSON.stringify(loggedInUser));
    } else {
      localStorage.removeItem('statusnest_logged_in_user');
    }
  }, [loggedInUser]);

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

  useEffect(() => {
    localStorage.setItem('statusnest_maintenances', JSON.stringify(maintenances));
  }, [maintenances]);

  useEffect(() => {
    localStorage.setItem('statusnest_activities', JSON.stringify(activities));
  }, [activities]);

  const handleAddActivity = (actionText: string) => {
    const newAct: ActivityAction = {
      id: `act-${Date.now()}`,
      action: actionText,
      timestamp: new Date().toISOString()
    };
    setActivities(prev => [newAct, ...prev.slice(0, 19)]); // limit size to max 20 activity events
  };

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
    handleAddActivity(`New subscriber alerts registration requested: ${emailLower}`);
  };

  return (
    <div className="w-full min-h-screen bg-slate-50 transition-all duration-300">
      
      {/* 1. MARKETING LANDING PAGE VIEW */}
      {currentView === 'landing' && (
        <LandingPage 
          onEnterDashboard={(role, email) => {
            setLoggedInUser({ role, email });
            if (role === 'admin') {
              setCurrentView('dashboard');
            } else {
              setCurrentView('user_console');
            }
          }}
          onViewDefaultPublic={() => setCurrentView('public')}
        />
      )}

      {/* 2. CREATOR CONSOLE DASHBOARD VIEW */}
      {currentView === 'dashboard' && loggedInUser?.role === 'admin' && (
        <Dashboard 
          services={services}
          incidents={incidents}
          settings={settings}
          subscribers={subscribers}
          maintenances={maintenances}
          activities={activities}
          onUpdateServices={setServices}
          onUpdateIncidents={setIncidents}
          onUpdateSettings={setSettings}
          onUpdateSubscribers={setSubscribers}
          onUpdateMaintenances={setMaintenances}
          onAddActivity={handleAddActivity}
          onLogout={() => {
            setLoggedInUser(null);
            setCurrentView('landing');
          }}
          onViewPublic={() => setCurrentView('public')}
        />
      )}

      {/* 3. USER SUBSCRIBER MONITOR & SQL WORKSPACE */}
      {currentView === 'user_console' && loggedInUser?.role === 'user' && (
        <UserConsole 
          userEmail={loggedInUser.email}
          onLogout={() => {
            setLoggedInUser(null);
            setCurrentView('landing');
          }}
        />
      )}

      {/* 4. PUBLIC BRANDED STATUS PAGE VIEW */}
      {currentView === 'public' && (
        <PublicStatusPage 
          services={services}
          incidents={incidents}
          settings={settings}
          subscribers={subscribers}
          maintenances={maintenances}
          onAddSubscriberFromPublic={handleAddNewSubscriberFromPublic}
          onBackToDashboard={() => {
            if (loggedInUser?.role === 'admin') {
              setCurrentView('dashboard');
            } else if (loggedInUser?.role === 'user') {
              setCurrentView('user_console');
            } else {
              setCurrentView('landing');
            }
          }}
        />
      )}

    </div>
  );
}
