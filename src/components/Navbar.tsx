import { Bell, LogOut } from 'lucide-react';
import { useState } from 'react';
import type { Notification } from '../mockData';
import type { AppRole } from '../lib/auth';

interface NavbarProps {
  userName: string;
  userId: string;
  currentRole: AppRole;
  notifications: Notification[];
  onMarkRead: (id: string) => void;
  weatherAlert: string | null;
  examDayMode: boolean;
  onLogout: () => void;
  dataSource: 'mock' | 'supabase';
  backendReady: boolean;
}

export default function Navbar({
  userName,
  userId,
  currentRole,
  notifications,
  onMarkRead,
  weatherAlert,
  examDayMode,
  onLogout,
  dataSource,
  backendReady,
}: NavbarProps) {
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);

  const displayNotifs = notifications.filter((n) => n.userId === userId);
  const unreadCount = displayNotifs.filter((n) => !n.read).length;

  return (
    <nav className="sticky top-0 z-[5000] w-full bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-indigo-400 flex items-center justify-center font-bold text-sm shadow-lg">
              CT
            </div>
            <div className="hidden sm:block">
              <h1 className="text-sm font-extrabold m-0 text-white leading-none">CampusTrack</h1>
              <span className="text-[9px] text-slate-400 uppercase tracking-widest">
                {currentRole} portal
              </span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-3 text-[10px] font-semibold">
            {weatherAlert && (
              <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/20">
                🌧 {weatherAlert}
              </span>
            )}
            {examDayMode && (
              <span className="px-2.5 py-1 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/20">
                Exam mode ON
              </span>
            )}
            <span
              className={`px-2.5 py-1 rounded-full border ${
                backendReady && dataSource === 'supabase'
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/20'
                  : 'bg-amber-500/15 text-amber-300 border-amber-500/20'
              }`}
            >
              {backendReady ? (dataSource === 'supabase' ? '● Supabase' : '● Demo data') : '…'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                onClick={() => setShowNotifDropdown(!showNotifDropdown)}
                className="relative p-2 rounded-xl hover:bg-slate-800"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-red-500 text-[9px] font-bold rounded-full flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
              {showNotifDropdown && (
                <div className="absolute right-0 mt-2 w-80 bg-white text-slate-800 rounded-2xl shadow-2xl border z-[9999] max-h-80 overflow-y-auto">
                  <div className="px-4 py-3 border-b font-bold text-xs">Notifications</div>
                  {displayNotifs.length === 0 ? (
                    <p className="p-4 text-xs text-slate-400 text-center">No notifications</p>
                  ) : (
                    displayNotifs.slice(0, 8).map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => onMarkRead(n.id)}
                        className={`w-full text-left px-4 py-3 border-b border-slate-50 hover:bg-slate-50 ${!n.read ? 'bg-blue-50/50' : ''}`}
                      >
                        <div className="text-[11px] font-bold text-slate-800">{n.title}</div>
                        <p className="text-[10px] text-slate-500 m-0 mt-0.5">{n.message}</p>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            <div className="hidden sm:block text-right border-l border-slate-700 pl-3">
              <div className="text-xs font-bold text-slate-200 truncate max-w-[140px]">{userName}</div>
              <div className="text-[9px] text-slate-500 capitalize">{currentRole}</div>
            </div>

            <button
              onClick={onLogout}
              className="p-2 rounded-xl hover:bg-red-500/20 text-slate-400 hover:text-red-300"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
