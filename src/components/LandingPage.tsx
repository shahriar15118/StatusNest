import { useState, FormEvent } from 'react';
import { Activity, ShieldCheck, Clock, Bell, ArrowRight, Check, Heart, ExternalLink, X, Mail, Lock, User, Eye, EyeOff } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Logo from './Logo';

interface LandingPageProps {
  onEnterDashboard: (role: 'admin' | 'user', email: string) => void;
  onViewDefaultPublic: () => void;
}

export default function LandingPage({ onEnterDashboard, onViewDefaultPublic }: LandingPageProps) {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [activePolicy, setActivePolicy] = useState<'terms' | 'privacy' | 'refund' | null>(null);

  const features = [
    {
      icon: <Activity className="w-6 h-6 text-indigo-600" />,
      title: "Real-time System Monitor",
      description: "Showcase live system component status automatically, providing developers and customers instant clarity on system health."
    },
    {
      icon: <Bell className="w-6 h-6 text-indigo-600" />,
      title: "Proactive Subscriber Alerts",
      description: "Allow your customers to subscribe to updates. Send immediate emails or webhooks when incidents occur or get resolved."
    },
    {
      icon: <ShieldCheck className="w-6 h-6 text-indigo-600" />,
      title: "Dynamic Incident History",
      description: "Track investigational details, post-mortem notes, and timestamps to build trust through operational transparency."
    },
    {
      icon: <Clock className="w-6 h-6 text-indigo-600" />,
      title: "90-day Uptime Visualization",
      description: "Display daily status blocks modeling historical performance. Instantly convey long-term consistency."
    }
  ];

  const handleOpenAuth = (mode: 'signin' | 'signup') => {
    setAuthMode(mode);
    setErrorMessage('');
    setSuccessMessage('');
    setEmail('');
    setPassword('');
    setName('');
    setAcceptedTerms(false);
    setIsAuthModalOpen(true);
  };

  const handleAuthSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setIsLoading(true);

    const emailTrim = email.trim().toLowerCase();

    setTimeout(() => {
      if (authMode === 'signin') {
        if (!emailTrim || !password) {
          setErrorMessage('Please fill in all security credentials.');
          setIsLoading(false);
          return;
        }

        // 1. Check Admin Credentials (Memorized, no hint list prompts)
        if (emailTrim === 'admin@statusnest.com') {
          if (password === 'admin123') {
            setSuccessMessage('Welcome back, Admin! Redirecting to Creator Console...');
            setTimeout(() => {
              setIsLoading(false);
              setIsAuthModalOpen(false);
              onEnterDashboard('admin', emailTrim);
            }, 800);
          } else {
            setErrorMessage('Administrative credential verification failed. Incorrect password.');
            setIsLoading(false);
          }
          return;
        }

        // 2. Check Custom User Registrations in simulated db
        const registeredUsersList = JSON.parse(localStorage.getItem('statusnest_registered_users') || '[]');
        const foundUser = registeredUsersList.find((u: any) => u.email === emailTrim);

        if (foundUser) {
          if (foundUser.password === password) {
            setSuccessMessage(`Welcome back, ${foundUser.name}! Opening your subscriber workspace...`);
            setTimeout(() => {
              setIsLoading(false);
              setIsAuthModalOpen(false);
              onEnterDashboard('user', emailTrim);
            }, 800);
          } else {
            setErrorMessage('Access denied! Password does not match our records for this user.');
            setIsLoading(false);
          }
        } else {
          setErrorMessage('Email address unrecognized. Please create a user account first!');
          setIsLoading(false);
        }

      } else {
        // Sign-up (registering user)
        const nameTrim = name.trim();
        if (!nameTrim || !emailTrim || password.length < 6) {
          setErrorMessage(password.length < 6 ? 'Password must be at least 6 characters.' : 'Please outline workspace name and a valid email address.');
          setIsLoading(false);
          return;
        }

        // CRITICAL CHECK: Terms checkbox must be ticked to register
        if (!acceptedTerms) {
          setErrorMessage('Registration blocked! You must click to accept the Terms of Service and Privacy Policy.');
          setIsLoading(false);
          return;
        }

        // Avoid duplicate emails
        const registeredUsersList = JSON.parse(localStorage.getItem('statusnest_registered_users') || '[]');
        const exists = registeredUsersList.some((u: any) => u.email === emailTrim) || emailTrim === 'admin@statusnest.com';
        if (exists) {
          setErrorMessage('An account with this email address is already provisioned.');
          setIsLoading(false);
          return;
        }

        // Save registry safely simulating DB state
        const newUser = {
          name: nameTrim,
          email: emailTrim,
          password: password,
          createdAt: new Date().toISOString()
        };
        registeredUsersList.push(newUser);
        localStorage.setItem('statusnest_registered_users', JSON.stringify(registeredUsersList));

        setSuccessMessage('Account created successfully! Registering credential schema...');
        setTimeout(() => {
          setIsLoading(false);
          setIsAuthModalOpen(false);
          onEnterDashboard('user', emailTrim);
        }, 1000);
      }
    }, 1200);
  };

  const fillDemoCredentials = () => {
    setEmail('admin@statusnest.com');
    setPassword('admin123');
  };

  return (
    <div id="landing-page" className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-950">
      {/* Header / Navigation */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Logo size={36} />
            <span className="font-sans font-bold text-xl tracking-tight text-slate-900">
              StatusNest
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-indigo-600 transition-colors">Features</a>
            <a href="#pricing" className="hover:text-indigo-600 transition-colors">Pricing</a>
            <button onClick={onViewDefaultPublic} className="flex items-center gap-1 hover:text-indigo-600 transition-colors cursor-pointer">
              Live Demo <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </nav>

          <div className="flex items-center gap-4">
            <button
              onClick={() => handleOpenAuth('signin')}
              className="px-4.5 py-2 text-sm font-medium text-indigo-600 hover:text-indigo-700 transition-colors cursor-pointer"
            >
              Sign In
            </button>
            <button
              onClick={() => handleOpenAuth('signup')}
              className="px-5 py-2.5 text-sm font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 active:scale-95 shadow-sm shadow-indigo-600/20 hover:shadow-indigo-600/30 transition-all cursor-pointer"
            >
              Get Started Free
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-12 pb-20 md:py-28 overflow-hidden bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 border border-indigo-100 rounded-full text-xs font-semibold text-indigo-700 mb-6"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-pulse"></span>
              The Modern Status Page SaaS Builder
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 leading-tight"
            >
              Elegantly build trust when systems go <span className="text-indigo-600">down</span>.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mt-6 text-lg sm:text-xl text-slate-600 leading-relaxed max-w-2xl mx-auto"
            >
              Showcase uptime, declare active incidents, and coordinate subscriber notifications on a stunningly personalized public status canvas. Set up in 2 minutes.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <button
                onClick={() => handleOpenAuth('signup')}
                className="w-full sm:w-auto px-7 py-3 text-base font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-lg shadow-indigo-600/25 active:scale-97 hover:shadow-indigo-600/35 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                Create Your Status Page Free
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={onViewDefaultPublic}
                className="w-full sm:w-auto px-7 py-3 text-base font-semibold bg-slate-100 text-slate-800 hover:bg-slate-200 rounded-lg active:scale-97 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                View Live Example Page
              </button>
            </motion.div>
          </div>

          {/* Interactive Screen Mockup */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="mt-16 md:mt-20 max-w-5xl mx-auto border border-slate-200 rounded-2xl bg-white shadow-2xl p-4 sm:p-6 overflow-hidden md:scale-103"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 bg-red-400 rounded-full block"></span>
                <span className="w-3.5 h-3.5 bg-yellow-400 rounded-full block"></span>
                <span className="w-3.5 h-3.5 bg-green-400 rounded-full block"></span>
                <span className="text-xs text-slate-400 font-mono ml-3 sm:inline hidden">status.yourbrand.com/public</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-green-600 rounded-full animate-bounce"></span> Live Demo Preview
                </span>
              </div>
            </div>

            {/* Simulated Live View */}
            <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 sm:p-6 text-left">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-indigo-600 text-white font-extrabold flex items-center justify-center text-sm">
                    SN
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">StatusNest Inc.</h3>
                    <p className="text-xs text-slate-500">Official Status Console</p>
                  </div>
                </div>
                <div className="px-4 py-2.5 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-800 font-semibold text-sm flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  All Systems Fully Operational
                </div>
              </div>

              {/* Service list row */}
              <div className="space-y-4">
                <div className="bg-white p-4 rounded-lg border border-slate-200/60 shadow-xs">
                  <div className="flex items-center justify-between text-sm font-medium text-slate-800 mb-2">
                    <span>API Gateway</span>
                    <span className="text-emerald-600 text-xs font-semibold">Operational</span>
                  </div>
                  <div className="flex gap-0.5 sm:gap-1">
                    {Array.from({ length: 30 }).map((_, i) => (
                      <span
                        key={i}
                        className={`h-6 flex-1 rounded-sm ${
                          i === 28 ? 'bg-amber-300' : 'bg-emerald-400'
                        }`}
                        title="99.9% Uptime"
                      ></span>
                    ))}
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-mono">
                    <span>90d ago</span>
                    <span>99.94% uptime</span>
                    <span>Today</span>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-lg border border-slate-200/60 shadow-xs">
                  <div className="flex items-center justify-between text-sm font-medium text-slate-800 mb-2">
                    <span>Web Application</span>
                    <span className="text-emerald-600 text-xs font-semibold">Operational</span>
                  </div>
                  <div className="flex gap-0.5 sm:gap-1">
                    {Array.from({ length: 30 }).map((_, i) => (
                      <span key={i} className="h-6 flex-1 rounded-sm bg-emerald-400" title="100% Uptime"></span>
                    ))}
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-mono">
                    <span>90d ago</span>
                    <span>100% uptime</span>
                    <span>Today</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-slate-50 border-t border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Frictionless incident communication
            </h2>
            <p className="mt-4 text-base sm:text-lg text-slate-600">
              Stop fielding duplicates during downtime. Keep clients, teammates, and stakeholders satisfied with clean and reliable live reporting feeds.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feat, idx) => (
              <div
                key={idx}
                className="bg-white rounded-xl p-6 border border-slate-200 hover:border-indigo-200 transition-all shadow-xs hover:shadow-md groups"
              >
                <div className="w-12 h-12 rounded-lg bg-indigo-50 flex items-center justify-center mb-5 transition-transform group-hover:scale-110">
                  {feat.icon}
                </div>
                <h3 className="font-bold text-slate-900 text-lg mb-2">{feat.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{feat.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Honest, predictable pricing
            </h2>
            <p className="mt-4 text-base sm:text-lg text-slate-600">
              No hidden contracts or multi-thousand dollar setups. Choose the plan that perfectly matches your current engineering scale.
            </p>
          </div>

          <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
            {/* Starter Plan */}
            <div className="bg-white rounded-2xl border border-slate-200 p-8 flex flex-col justify-between relative shadow-sm hover:border-slate-300 transition-all">
              <div>
                <div className="mb-4">
                  <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-md">Starter Page</span>
                </div>
                <div className="flex items-baseline gap-1 mb-2">
                  <span className="text-4xl font-extrabold text-slate-950">$15</span>
                  <span className="text-sm text-slate-500 font-medium">/ month</span>
                </div>
                <p className="text-sm text-slate-600 mb-6">Excellent for small developer workspaces, internal APIs, and solo founder projects.</p>
                <hr className="border-slate-100 my-5" />
                <ul className="space-y-4 text-sm text-slate-600">
                  <li className="flex items-center gap-3">
                    <Check className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                    <span>Up to 3 Monitored Services</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <Check className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                    <span>Unlimited Incident Reports</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <Check className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                    <span>Basic Email Subscriber Alerts</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <Check className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                    <span>Standard StatusNest URL Slug</span>
                  </li>
                </ul>
              </div>
              <div className="mt-8">
                <a
                  href="https://buy.paddle.com/checkout/custom/pri_01kssr7vzerhzwr6gp5v7evb2p"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-4 rounded-xl border border-slate-300 hover:border-indigo-600 hover:text-indigo-600 font-semibold text-slate-700 transition-all text-sm cursor-pointer text-center block"
                >
                  Deploy Free Starter Page
                </a>
              </div>
            </div>

            {/* Pro Plan */}
            <div className="bg-slate-900 rounded-2xl border-2 border-indigo-600 p-8 flex flex-col justify-between relative shadow-xl text-white">
              <div className="absolute -top-3.5 right-6 bg-indigo-600 text-white text-xs font-bold tracking-wider px-3 py-1 rounded-full uppercase">
                Most Popular
              </div>
              <div>
                <div className="mb-4">
                  <span className="text-xs font-semibold text-indigo-200 bg-indigo-900/60 px-2.5 py-1 rounded-md border border-indigo-800">Pro Upgrade</span>
                </div>
                <div className="flex items-baseline gap-1 mb-2">
                  <span className="text-4xl font-extrabold text-white">$39</span>
                  <span className="text-sm text-slate-400 font-medium">/ month</span>
                </div>
                <p className="text-sm text-slate-400 mb-6">Designed for expanding SaaS companies, enterprises, and real-time API aggregators.</p>
                <hr className="border-slate-800 my-5" />
                <ul className="space-y-4 text-sm text-slate-300">
                  <li className="flex items-center gap-3">
                    <Check className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                    <span>Unlimited Status Services <span className="text-[10px] font-bold text-indigo-300 px-1 bg-indigo-950 rounded">PRO</span></span>
                  </li>
                  <li className="flex items-center gap-3">
                    <Check className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                    <span>Custom domain (status.yourcompany.com) <span className="text-[10px] font-bold text-indigo-300 px-1 bg-indigo-950 rounded">PRO</span></span>
                  </li>
                  <li className="flex items-center gap-3">
                    <Check className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                    <span>REST API & Automated Pings <span className="text-[10px] font-bold text-indigo-300 px-1 bg-indigo-950 rounded">PRO</span></span>
                  </li>
                  <li className="flex items-center gap-3">
                    <Check className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                    <span>Remove StatusNest Branding logo</span>
                  </li>
                </ul>
              </div>
              <div className="mt-8">
                <a
                  href="https://buy.paddle.com/checkout/custom/pri_01kssreasy38xgqa64vb1k6ns9"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-4 bg-indigo-600 text-white hover:bg-indigo-700 font-semibold rounded-xl text-sm transition-all shadow-md shadow-indigo-600/35 cursor-pointer text-center block"
                >
                  Upgrade to Pro
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Banner Footer */}
      <footer className="bg-slate-100 border-t border-slate-200 py-12 text-center text-sm text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <Logo size={28} />
            <span className="font-bold text-slate-800">StatusNest</span>
          </div>
          <div className="flex items-center gap-1.5 justify-center">
            Made with <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" /> by developers, for developers. Copyright © 2026. All rights reserved.
          </div>
          <div className="flex gap-4 flex-wrap justify-center text-xs sm:text-sm">
            <a
              href="/privacy.html"
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                e.preventDefault();
                setActivePolicy('privacy');
              }}
              className="text-slate-500 hover:text-indigo-600 font-medium transition-colors hover:underline cursor-pointer"
            >
              Privacy Policy
            </a>
            <span className="text-slate-300">•</span>
            <a
              href="/terms.html"
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                e.preventDefault();
                setActivePolicy('terms');
              }}
              className="text-slate-500 hover:text-indigo-600 font-medium transition-colors hover:underline cursor-pointer"
            >
              Terms of Service
            </a>
            <span className="text-slate-300">•</span>
            <a
              href="/refund.html"
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                e.preventDefault();
                setActivePolicy('refund');
              }}
              className="text-slate-500 hover:text-indigo-600 font-medium transition-colors hover:underline cursor-pointer"
            >
              Refund Policy
            </a>
          </div>
        </div>
      </footer>

      {/* Modern Credentials Login / Sign Up Modal */}
      <AnimatePresence>
        {isAuthModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !isLoading && setIsAuthModalOpen(false)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs cursor-pointer"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              transition={{ type: 'spring', duration: 0.4 }}
              className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-10 p-6 sm:p-8"
            >
              <button
                disabled={isLoading}
                onClick={() => setIsAuthModalOpen(false)}
                className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 transition-colors disabled:opacity-40 cursor-pointer p-1 rounded-lg hover:bg-slate-50"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex flex-col items-center text-center mb-6">
                <div className="w-11 h-11 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mb-3">
                  <Lock className="w-5 h-5" />
                </div>
                <h3 className="font-sans font-bold text-xl text-slate-900">
                  {authMode === 'signin' ? 'Sign into StatusNest' : 'Create StatusPage Profile'}
                </h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm">
                  {authMode === 'signin' 
                    ? 'Manage active services, declare incidents, and manage subscribers' 
                    : 'Get started configuring branded status panels for your architecture'
                  }
                </p>
              </div>

              {/* Login / Signup Selector Tabs */}
              <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-lg mb-6">
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => { setAuthMode('signin'); setErrorMessage(''); setSuccessMessage(''); }}
                  className={`py-2 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                    authMode === 'signin' 
                      ? 'bg-white text-slate-900 shadow-sm' 
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => { setAuthMode('signup'); setErrorMessage(''); setSuccessMessage(''); }}
                  className={`py-2 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                    authMode === 'signup' 
                      ? 'bg-white text-slate-900 shadow-sm' 
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Create Account
                </button>
              </div>

              <form onSubmit={handleAuthSubmit} className="space-y-4 text-left">
                {authMode === 'signup' && (
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1.5">Workspace Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        required
                        disabled={isLoading}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Acme Tech Ops"
                        className="w-full pl-9.5 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      disabled={isLoading}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full pl-9.5 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      disabled={isLoading}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-9.5 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                    />
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {authMode === 'signup' && (
                  <div className="flex items-start gap-2.5 mt-2">
                    <input
                      id="accept-terms-checkbox"
                      type="checkbox"
                      required
                      disabled={isLoading}
                      checked={acceptedTerms}
                      onChange={(e) => setAcceptedTerms(e.target.checked)}
                      className="mt-1 w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 cursor-pointer accent-indigo-600"
                    />
                    <label htmlFor="accept-terms-checkbox" className="text-xs text-slate-500 leading-normal select-none cursor-pointer">
                      I agree to the {' '}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          setActivePolicy('terms');
                        }}
                        className="text-indigo-600 hover:underline font-medium cursor-pointer"
                      >
                        Terms of Service
                      </button>{' '}
                      and{' '}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          setActivePolicy('privacy');
                        }}
                        className="text-indigo-600 hover:underline font-medium cursor-pointer"
                      >
                        Privacy Policy
                      </button>
                    </label>
                  </div>
                )}

                {/* Error / Success Banners */}
                {errorMessage && (
                  <div className="p-3 bg-rose-50 border border-rose-100 rounded-lg text-rose-800 text-xs font-medium leading-relaxed">
                    {errorMessage}
                  </div>
                )}

                {successMessage && (
                  <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-lg text-emerald-800 text-xs font-medium leading-relaxed flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                    {successMessage}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 px-4 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 active:scale-98 transition-all shadow-md shadow-indigo-600/20 hover:shadow-indigo-600/30 text-sm flex items-center justify-center gap-2 disabled:opacity-85 disabled:pointer-events-none cursor-pointer mt-4"
                >
                  {isLoading ? (
                    <>
                      <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Verifying credentials...
                    </>
                  ) : (
                    <span>{authMode === 'signin' ? 'Sign In' : 'Create Account'}</span>
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modern Legal Agreements Modal */}
      <AnimatePresence>
        {activePolicy && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActivePolicy(null)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs cursor-pointer"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              transition={{ type: 'spring', duration: 0.4 }}
              className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-10 flex flex-col max-h-[85vh]"
            >
              <button
                onClick={() => setActivePolicy(null)}
                className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer p-1 rounded-lg hover:bg-slate-50 z-20"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Title Header */}
              <div className="p-6 border-b border-slate-100 text-left">
                <div className="flex items-center gap-2 mb-1.5">
                  <ShieldCheck className="w-5 h-5 text-indigo-600" />
                  <span className="text-xs font-semibold text-indigo-600 tracking-wider uppercase font-mono">Legal Agreements</span>
                </div>
                <h3 className="font-sans font-bold text-2xl text-slate-900">
                  StatusNest Documentation
                </h3>
              </div>

              {/* Switch tabs */}
              <div className="flex bg-slate-50 border-b border-slate-100 p-2 gap-1.5 text-center">
                <button
                  type="button"
                  onClick={() => setActivePolicy('terms')}
                  className={`flex-1 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer ${
                    activePolicy === 'terms'
                      ? 'bg-white text-indigo-600 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Terms of Service
                </button>
                <button
                  type="button"
                  onClick={() => setActivePolicy('privacy')}
                  className={`flex-1 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer ${
                    activePolicy === 'privacy'
                      ? 'bg-white text-indigo-600 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Privacy Policy
                </button>
                <button
                  type="button"
                  onClick={() => setActivePolicy('refund')}
                  className={`flex-1 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer ${
                    activePolicy === 'refund'
                      ? 'bg-white text-indigo-600 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Refund Policy
                </button>
              </div>

              {/* Policy Body */}
              <div className="p-6 overflow-y-auto text-slate-600 text-sm leading-relaxed space-y-6 text-left">
                {activePolicy === 'terms' && (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-150 gap-2">
                      <h4 className="font-bold text-lg text-slate-800">Terms of Service</h4>
                      <span className="text-xs text-slate-400 font-mono">Last updated: May 29, 2026</span>
                    </div>

                    <div className="space-y-4">
                      <p className="font-medium text-slate-700">
                        By using StatusNest at <a href="https://statusnest.netlify.app" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline inline-flex items-center gap-0.5">statusnest.netlify.app <ExternalLink className="w-3 h-3" /></a>, you agree to these legal terms.
                      </p>

                      <div className="space-y-3">
                        <div>
                          <h5 className="font-bold text-slate-800 text-sm">1. Acceptance of Terms</h5>
                          <p className="text-slate-500 text-xs">By using StatusNest, you confirm you are at least 18 years old and agree to these terms. If you disagree, do not use the service.</p>
                        </div>

                        <div>
                          <h5 className="font-bold text-slate-800 text-sm">2. Description of Service</h5>
                          <p className="text-slate-500 text-xs">StatusNest is a SaaS platform for creating public status pages to communicate the operational status of services to customers. We offer Starter ($15/mo) and Pro ($39/mo) plans.</p>
                        </div>

                        <div>
                          <h5 className="font-bold text-slate-800 text-sm">3. Accounts</h5>
                          <p className="text-slate-500 text-xs">You are responsible for keeping your account credentials secure and for all activity under your account.</p>
                        </div>

                        <div>
                          <h5 className="font-bold text-slate-800 text-sm">4. Payments & Subscriptions</h5>
                          <p className="text-slate-500 text-xs flex flex-col gap-1">
                            <span>Payments are processed securely via Paddle on a recurring monthly basis.</span>
                            <span className="font-mono bg-slate-50 p-2 rounded text-[11px] block text-indigo-700">
                              • Starter Plan: $15/mo (up to 3 services)<br />
                              • Pro Plan: $39/mo (unlimited services)
                            </span>
                            <span>Prices are stated in USD and may include local taxes.</span>
                          </p>
                        </div>

                        <div>
                          <h5 className="font-bold text-slate-800 text-sm">5. Cancellation</h5>
                          <p className="text-slate-500 text-xs">You may cancel anytime. Your plan stays active until the end of the billing period. No partial refunds for unused time.</p>
                        </div>

                        <div>
                          <h5 className="font-bold text-slate-800 text-sm">6. Acceptable Use</h5>
                          <p className="text-slate-500 text-xs">You agree not to publish false status information, violate any laws, attempt to hack our systems, or resell the service without permission.</p>
                        </div>

                        <div>
                          <h5 className="font-bold text-slate-800 text-sm">7. Intellectual Property</h5>
                          <p className="text-slate-500 text-xs">StatusNest's platform and design are owned by StatusNest. You retain ownership of content you create.</p>
                        </div>

                        <div>
                          <h5 className="font-bold text-slate-800 text-sm">8. Limitation of Liability</h5>
                          <p className="text-slate-500 text-xs">The service is provided "as is." We are not liable for indirect or consequential damages, downtime, or data loss.</p>
                        </div>

                        <div>
                          <h5 className="font-bold text-slate-800 text-sm">9. Changes</h5>
                          <p className="text-slate-500 text-xs">We may update these terms at any time. Continued use means acceptance.</p>
                        </div>

                        <div>
                          <h5 className="font-bold text-slate-800 text-sm">10. Contact</h5>
                          <p className="text-slate-500 text-xs">
                            For support or inquiries regarding our terms, write to: <a href="mailto:shahriarrahama@gmail.com" className="text-indigo-600 hover:underline">shahriarrahama@gmail.com</a>
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activePolicy === 'privacy' && (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-150 gap-2">
                      <h4 className="font-bold text-lg text-slate-800">Privacy Policy</h4>
                      <span className="text-xs text-slate-400 font-mono">Last updated: May 29, 2026</span>
                    </div>

                    <div className="space-y-4">
                      <p className="font-medium text-slate-700">
                        Your privacy is extremely important to us. Here is how we collect and protect your data:
                      </p>

                      <div className="space-y-3">
                        <div>
                          <h5 className="font-bold text-slate-800 text-sm">1. Information We Collect</h5>
                          <p className="text-slate-500 text-xs">Name, email, and security password hash on registration. Billing and payment details are processed securely via Paddle (we never store Credit Card numbers in our database). We also track content you create including services, incidents, updates, and general page analytics.</p>
                        </div>

                        <div>
                          <h5 className="font-bold text-slate-800 text-sm">2. How We Use It</h5>
                          <p className="text-slate-500 text-xs">To authenticate accounts, authorize administration consoles, process payments securely, deliver subscriber updates, improve application speed, and reply to technical requests.</p>
                        </div>

                        <div>
                          <h5 className="font-bold text-slate-800 text-sm">3. Data Sharing</h5>
                          <p className="text-slate-500 text-xs">We do not sell any of your email information or data. We share only necessary details with Paddle (for payment processing) and Supabase (for secure cloud database storage).</p>
                        </div>

                        <div>
                          <h5 className="font-bold text-slate-800 text-sm">4. Public Pages</h5>
                          <p className="text-slate-500 text-xs font-semibold text-indigo-600 bg-indigo-50 p-3 rounded-lg leading-relaxed">
                            Status pages you construct are publicly visible by design. Any status alerts, metric logs, or uptime historical summaries you declare are publicly accessible to anyone with security links.
                          </p>
                        </div>

                        <div>
                          <h5 className="font-bold text-slate-800 text-sm">5. Cookies</h5>
                          <p className="text-slate-500 text-xs">We use only required, essential cookies for active system navigation and persistent custom dashboard sessions. No advertising trackers are deployed.</p>
                        </div>

                        <div>
                          <h5 className="font-bold text-slate-800 text-sm">6. Security</h5>
                          <p className="text-slate-500 text-xs">We secure operational traffic via robust HTTPS secure network protocols and cryptographically secure password hashing (BCrypt variant). Still, please note no system is 100% immune from threats.</p>
                        </div>

                        <div>
                          <h5 className="font-bold text-slate-800 text-sm">7. Data Retention</h5>
                          <p className="text-slate-500 text-xs">All metric and status logs are retained for the lifetime of your active profile. Data removal requests are addressed and executed within 30 business days.</p>
                        </div>

                        <div>
                          <h5 className="font-bold text-slate-800 text-sm">8. Your Rights</h5>
                          <p className="text-slate-500 text-xs font-medium">You hold complete control to verify, edit, download, or fully remove your status configuration anytime by contacting support.</p>
                        </div>

                        <div>
                          <h5 className="font-bold text-slate-800 text-sm">9. Changes</h5>
                          <p className="text-slate-500 text-xs">Any core adjustments are signaled on this panel and broadcasted to active administrators via email alerts.</p>
                        </div>

                        <div>
                          <h5 className="font-bold text-slate-800 text-sm">10. Contact</h5>
                          <p className="text-slate-500 text-xs">
                            Queries regarding details or data access? Contact us directly: <a href="mailto:shahriarrahama@gmail.com" className="text-indigo-600 hover:underline">shahriarrahama@gmail.com</a>
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activePolicy === 'refund' && (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-150 gap-2">
                      <h4 className="font-bold text-lg text-slate-800">Refund Policy</h4>
                      <span className="text-xs text-slate-400 font-mono">Last updated: May 29, 2026</span>
                    </div>

                    <div className="space-y-4">
                      <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-xl">
                        <h5 className="font-bold text-indigo-950 text-sm mb-1 font-sans">Our Promise</h5>
                        <p className="text-indigo-800 text-xs leading-relaxed">
                          We offer a generous <strong>7-day money-back guarantee</strong> on all new subscriptions, no questions asked.
                        </p>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <h5 className="font-bold text-slate-800 text-sm">1. 7-Day Guarantee</h5>
                          <p className="text-slate-500 text-xs">If you are unsatisfied for any reason within 7 days of your first payment, email us for a full refund. This policy applies to both Starter and Pro plans.</p>
                        </div>

                        <div>
                          <h5 className="font-bold text-slate-800 text-sm">2. How to Request</h5>
                          <p className="text-slate-500 text-xs flex flex-col gap-2">
                            <span>To request your refund, write to us:</span>
                            <span className="font-mono bg-slate-50 p-2.5 rounded text-[11px] block text-indigo-700 leading-relaxed border border-slate-100">
                              To: <strong>shahriarrahama@gmail.com</strong><br />
                              Subject: Refund Request - [Your Account Email]
                            </span>
                            <span>Please include your workspace details. We process all refunds within 5–7 business days back to your original payment card via Paddle.</span>
                          </p>
                        </div>

                        <div>
                          <h5 className="font-bold text-slate-800 text-sm">3. Renewals</h5>
                          <p className="text-slate-500 text-xs">Refunds are not issued for recurring monthly renewals. Cancel before your next billing date to avoid future charges.</p>
                        </div>

                        <div>
                          <h5 className="font-bold text-slate-800 text-sm">4. Cancellation vs Refund</h5>
                          <p className="text-slate-500 text-xs">Cancelling stops future billing but doesn't trigger a refund. Contact us directly if you want a refund within the 7-day window.</p>
                        </div>

                        <div>
                          <h5 className="font-bold text-slate-800 text-sm">5. Exceptions</h5>
                          <p className="text-slate-500 text-xs">We reserve the right to deny refunds in cases of clear abuse or Terms of Service violations.</p>
                        </div>

                        <div>
                          <h5 className="font-bold text-slate-800 text-sm">6. Contact</h5>
                          <p className="text-slate-500 text-xs">
                            Any issues? Reach out anytime at <a href="mailto:shahriarrahama@gmail.com" className="text-indigo-600 hover:underline">shahriarrahama@gmail.com</a>
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Policy Footer */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-400 font-mono">StatusNest Legal Agreements</span>
                <button
                  type="button"
                  onClick={() => setActivePolicy(null)}
                  className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg hover:bg-indigo-700 active:scale-95 transition-all shadow-sm cursor-pointer"
                >
                  Close Document
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
