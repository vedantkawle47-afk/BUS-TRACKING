import {
  Bus,
  MapPin,
  QrCode,
  Shield,
  Brain,
  Clock,
  Wrench,
  ChevronRight,
  Sparkles,
  BarChart3,
  Users,
  GraduationCap,
} from 'lucide-react';
import type { AppRole } from '../lib/auth';

interface LandingPageProps {
  onLogin: (role: AppRole) => void;
}

export default function LandingPage({ onLogin }: LandingPageProps) {
  const features = [
    { icon: QrCode, title: 'QR Camera Check-in', desc: 'Scan bus QR — parents & admin see who boarded instantly.' },
    { icon: MapPin, title: 'Live Fleet Map', desc: 'Google Maps / MapLibre tracking with route overlays.' },
    { icon: Shield, title: 'SOS Panic Button', desc: 'One tap alerts admin + parents with live coordinates.' },
    { icon: Clock, title: 'Late Bus Alerts', desc: 'Auto-notify when a bus runs 10+ minutes behind schedule.' },
    { icon: Wrench, title: 'Bus Condition Reports', desc: 'Students flag AC, seats, cleanliness — maintenance queue.' },
    { icon: Brain, title: 'Demand Prediction AI', desc: 'Predicts crowding and suggests extra buses proactively.' },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-x-hidden">
      <nav className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-indigo-400 flex items-center justify-center shadow-lg shadow-primary/30">
            <Bus className="w-5 h-5" />
          </div>
          <span className="font-extrabold text-lg tracking-tight">CampusTrack</span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onLogin('student')}
            className="hidden sm:block px-4 py-2 text-sm font-semibold text-slate-300 hover:text-white"
          >
            Student Login
          </button>
          <button
            onClick={() => onLogin('admin')}
            className="px-5 py-2.5 rounded-full bg-primary hover:bg-primary-hover text-sm font-bold shadow-lg shadow-primary/25 transition-all"
          >
            Get Started
          </button>
        </div>
      </nav>

      <section className="relative max-w-6xl mx-auto px-6 pt-8 pb-24">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-violet-600/20 rounded-full blur-[100px] pointer-events-none" />

        <div className="relative grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-semibold text-indigo-300">
              <Sparkles className="w-3.5 h-3.5" />
              Built for YCCE Nagpur · Supabase Backend
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.1] m-0 tracking-tight">
              College bus safety,{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-indigo-400">
                finally visible.
              </span>
            </h1>
            <p className="text-lg text-slate-400 max-w-lg leading-relaxed m-0">
              GPS tracking, QR attendance, parent notifications, driver scorecards, and AI demand forecasting — one platform for your entire fleet.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => onLogin('student')}
                className="px-6 py-3.5 rounded-xl bg-primary hover:bg-primary-hover font-bold text-sm flex items-center gap-2 shadow-xl shadow-primary/20"
              >
                <GraduationCap className="w-4 h-4" />
                Student Login
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onLogin('parent')}
                className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 font-bold text-sm flex items-center gap-2"
              >
                <Users className="w-4 h-4" />
                Parent Login
              </button>
              <button
                onClick={() => onLogin('admin')}
                className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 font-bold text-sm flex items-center gap-2"
              >
                <BarChart3 className="w-4 h-4" />
                Admin Login
              </button>
            </div>
          </div>

          <div className="relative hidden lg:block">
            <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-slate-800/80 to-slate-900/90 p-6 shadow-2xl backdrop-blur">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Live Fleet
                </span>
                <span className="text-[10px] text-slate-500">3 buses active</span>
              </div>
              <div className="aspect-[4/3] rounded-2xl bg-slate-800/50 border border-slate-700/50 flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 opacity-30 bg-[linear-gradient(45deg,#1e293b_25%,transparent_25%)] bg-[length:20px_20px]" />
                <MapPin className="w-16 h-16 text-primary/40" />
                <div className="absolute top-1/4 left-1/3 w-3 h-3 rounded-full bg-primary shadow-lg shadow-primary/50" />
                <div className="absolute top-1/2 right-1/4 w-3 h-3 rounded-full bg-emerald-500" />
                <div className="absolute bottom-1/3 left-1/2 w-3 h-3 rounded-full bg-amber-500" />
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                {['QR Scan', 'SOS Safe', 'AI Predict'].map((t) => (
                  <div key={t} className="py-2 rounded-lg bg-white/5 text-[10px] font-bold text-slate-400">
                    {t}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-16">
        <h2 className="text-2xl font-bold text-center mb-10">Everything your campus needs</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f) => (
            <div
              key={f.title}
              className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-primary/30 hover:bg-white/[0.07] transition-all group"
            >
              <div className="w-10 h-10 rounded-xl bg-primary/20 text-primary flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <f.icon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm mb-1">{f.title}</h3>
              <p className="text-xs text-slate-400 m-0 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-white/10 py-12 text-center text-slate-500 text-xs">
        CampusTrack © 2026 · Design Thinking Innovation Lab · Backend: Supabase PostgreSQL
      </section>
    </div>
  );
}
