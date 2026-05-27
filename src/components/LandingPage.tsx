import { Activity, ShieldCheck, Clock, Bell, ArrowRight, Check, Heart, ExternalLink } from 'lucide-react';
import { motion } from 'motion/react';

interface LandingPageProps {
  onEnterDashboard: () => void;
  onViewDefaultPublic: () => void;
}

export default function LandingPage({ onEnterDashboard, onViewDefaultPublic }: LandingPageProps) {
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

  return (
    <div id="landing-page" className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-950">
      {/* Header / Navigation */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 items-center justify-center flex bg-indigo-600 rounded-lg text-white font-bold text-lg shadow-sm shadow-indigo-600/40">
              S
            </div>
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
              onClick={onEnterDashboard}
              className="px-4.5 py-2 text-sm font-medium text-indigo-600 hover:text-indigo-700 transition-colors cursor-pointer"
            >
              Sign In
            </button>
            <button
              onClick={onEnterDashboard}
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
                onClick={onEnterDashboard}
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
                <button
                  onClick={onEnterDashboard}
                  className="w-full py-3 px-4 rounded-xl border border-slate-300 hover:border-indigo-600 hover:text-indigo-600 font-semibold text-slate-700 transition-all text-sm cursor-pointer"
                >
                  Deploy Free Starter Page
                </button>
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
                <button
                  onClick={onEnterDashboard}
                  className="w-full py-3 px-4 bg-indigo-600 text-white hover:bg-indigo-700 font-semibold rounded-xl text-sm transition-all shadow-md shadow-indigo-600/35 cursor-pointer"
                >
                  Start 14-Day Free Pro Trial
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Banner Footer */}
      <footer className="bg-slate-100 border-t border-slate-200 py-12 text-center text-sm text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-indigo-600 text-white flex items-center justify-center font-bold rounded text-xs">S</div>
            <span className="font-bold text-slate-800">StatusNest</span>
          </div>
          <div className="flex items-center gap-1.5 justify-center">
            Made with <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" /> by developers, for developers. Copyright © 2026. All rights reserved.
          </div>
          <div className="flex gap-4">
            <a href="#features" className="hover:underline">Privacy Policy</a>
            <span>•</span>
            <a href="#pricing" className="hover:underline">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
