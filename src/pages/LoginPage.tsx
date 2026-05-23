import { useState } from 'react';
import {
  Bus,
  Eye,
  EyeOff,
  GraduationCap,
  Shield,
  Users,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';
import type { AppRole } from '../lib/auth';
import { DEMO_CREDENTIALS } from '../lib/auth';
import { useAuth } from '../context/AuthContext';

interface LoginPageProps {
  initialRole?: AppRole;
  onBack: () => void;
  onSuccess: () => void;
}

const roleConfig: Record<
  AppRole,
  { label: string; icon: typeof GraduationCap; gradient: string; desc: string }
> = {
  student: {
    label: 'Student',
    icon: GraduationCap,
    gradient: 'from-blue-600 to-indigo-600',
    desc: 'Scan QR, track bus, SOS & rewards',
  },
  parent: {
    label: 'Parent',
    icon: Users,
    gradient: 'from-violet-600 to-purple-600',
    desc: 'Child journey, late alerts & safety',
  },
  admin: {
    label: 'Admin',
    icon: Shield,
    gradient: 'from-slate-800 to-slate-950',
    desc: 'Fleet map, attendance & analytics',
  },
};

export default function LoginPage({ initialRole = 'student', onBack, onSuccess }: LoginPageProps) {
  const { login } = useAuth();
  const [role, setRole] = useState<AppRole>(initialRole);
  const [email, setEmail] = useState(DEMO_CREDENTIALS[initialRole][0].email);
  const [password, setPassword] = useState(DEMO_CREDENTIALS[initialRole][0].password);
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRoleChange = (r: AppRole) => {
    setRole(r);
    setEmail(DEMO_CREDENTIALS[r][0].email);
    setPassword(DEMO_CREDENTIALS[r][0].password);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const result = await login(role, email, password);
    setLoading(false);
    if (result.ok) onSuccess();
    else setError(result.error ?? 'Login failed');
  };

  const cfg = roleConfig[role];
  const RoleIcon = cfg.icon;

  return (
    <div className="min-h-screen flex bg-slate-950">
      <div className={`hidden lg:flex lg:w-[45%] bg-gradient-to-br ${cfg.gradient} p-12 flex-col justify-between text-white relative overflow-hidden`}>
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_30%_20%,white,transparent_50%)]" />
        <div className="relative z-10">
          <button onClick={onBack} className="flex items-center gap-2 text-white/70 hover:text-white text-sm mb-10">
            <ArrowLeft className="w-4 h-4" /> Back to home
          </button>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur">
              <Bus className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold m-0">CampusTrack</h1>
              <p className="text-sm text-white/70 m-0">YCCE Nagpur · Smart Fleet</p>
            </div>
          </div>
        </div>
        <div className="relative z-10 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-white/15 flex items-center justify-center">
              <RoleIcon className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-3xl font-bold m-0">{cfg.label} Portal</h2>
              <p className="text-white/80 m-0 mt-1">{cfg.desc}</p>
            </div>
          </div>
          <ul className="space-y-3 text-sm text-white/85">
            <li className="flex gap-2"><Sparkles className="w-4 h-4 shrink-0" /> Live GPS + QR boarding logs</li>
            <li className="flex gap-2"><Sparkles className="w-4 h-4 shrink-0" /> Supabase backend sync</li>
            <li className="flex gap-2"><Sparkles className="w-4 h-4 shrink-0" /> AI demand & late bus alerts</li>
          </ul>
        </div>
        <p className="relative z-10 text-xs text-white/50">© 2026 CampusTrack · DTIL Innovation Lab</p>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 bg-slate-50">
        <div className="w-full max-w-md space-y-6">
          <button onClick={onBack} className="lg:hidden flex items-center gap-2 text-slate-500 text-sm">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>

          <div className="text-center lg:text-left">
            <h2 className="text-2xl font-bold text-slate-900 m-0">Sign in</h2>
            <p className="text-sm text-slate-500 mt-1">Choose your portal and enter credentials</p>
          </div>

          <div className="grid grid-cols-3 gap-2 p-1 bg-slate-200/80 rounded-xl">
            {(['student', 'parent', 'admin'] as AppRole[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => handleRoleChange(r)}
                className={`py-2.5 rounded-lg text-xs font-bold capitalize transition-all ${
                  role === r ? 'bg-white text-primary shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-lg space-y-4">
            {error && (
              <div className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 pr-10 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3.5 rounded-xl text-white font-bold text-sm bg-gradient-to-r ${cfg.gradient} hover:opacity-95 disabled:opacity-60 transition-all shadow-lg`}
            >
              {loading ? 'Signing in…' : `Enter ${cfg.label} Dashboard`}
            </button>
          </form>

          <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 text-xs text-indigo-900 space-y-2">
            <p className="font-bold m-0">Demo accounts (pre-filled)</p>
            {DEMO_CREDENTIALS[role].map((c) => (
              <button
                key={c.email}
                type="button"
                onClick={() => {
                  setEmail(c.email);
                  setPassword(c.password);
                }}
                className="block w-full text-left hover:bg-indigo-100/80 rounded-lg px-2 py-1.5 transition-colors"
              >
                <span className="font-semibold">{c.hint}</span>
                <span className="text-indigo-600 block">{c.email}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
