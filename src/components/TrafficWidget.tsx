import { useMemo } from 'react';
import type { Route, Bus } from '../mockData';
import { AlertTriangle, Gauge, Navigation } from 'lucide-react';

interface TrafficData {
  routeId: string;
  routeName: string;
  level: 'low' | 'moderate' | 'heavy';
  extraDelayMins: number;
  hotspot: string;
}

function getTrafficLevel(routeId: string, hour: number): TrafficData['level'] {
  // Peak hours: 7-10 AM, 5-8 PM
  const isPeakMorning = hour >= 7 && hour <= 10;
  const isPeakEvening = hour >= 17 && hour <= 20;
  const isPeak = isPeakMorning || isPeakEvening;

  // Some routes are consistently worse (Hinjewadi, Kothrud, Hadapsar well-known congestion spots)
  const heavyRoutes: Record<string, boolean> = { 'route-1': true, 'route-3': true, 'route-5': true };
  const modRoutes: Record<string, boolean> = { 'route-2': true, 'route-4': true, 'route-7': true };

  if (isPeak && heavyRoutes[routeId]) return 'heavy';
  if (isPeak && modRoutes[routeId]) return 'moderate';
  if (isPeak) return 'moderate';
  if (heavyRoutes[routeId]) return 'moderate';
  return 'low';
}

function stableDelayJitter(routeId: string, hour: number) {
  const seed = routeId.split('').reduce((sum, char) => sum + char.charCodeAt(0), hour);
  return seed % 5;
}

const HOTSPOTS: Record<string, string> = {
  'route-1': 'Wakad-Balewadi stretch',
  'route-2': 'Baner Road Junction',
  'route-3': 'Deccan Gymkhana circle',
  'route-4': 'Chinchwad MIDC signal',
  'route-5': 'Kharadi IT park entry',
  'route-6': 'Swargate flyover',
  'route-7': 'Yerawada bridge',
  'route-8': 'NIBM-Kondhwa crossing',
};

const LEVEL_STYLES = {
  low: {
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    dot: 'bg-emerald-500',
    label: 'Smooth',
    delay: 0,
  },
  moderate: {
    badge: 'bg-amber-100 text-amber-800 border-amber-200',
    dot: 'bg-amber-500',
    label: 'Moderate',
    delay: 7,
  },
  heavy: {
    badge: 'bg-red-100 text-red-800 border-red-200',
    dot: 'bg-red-500',
    label: 'Heavy',
    delay: 18,
  },
};

interface TrafficWidgetProps {
  routes: Route[];
  buses: Bus[];
  compact?: boolean;
}

export default function TrafficWidget({ routes, compact = false }: TrafficWidgetProps) {
  const hour = new Date().getHours();

  const trafficData: TrafficData[] = useMemo(() => {
    return routes.map((r) => {
      const level = getTrafficLevel(r.id, hour);
      const style = LEVEL_STYLES[level];
      return {
        routeId: r.id,
        routeName: r.name.split(':')[1]?.trim() ?? r.name,
        level,
        extraDelayMins: style.delay + stableDelayJitter(r.id, hour),
        hotspot: HOTSPOTS[r.id] ?? 'City center',
      };
    });
  }, [routes, hour]);

  const heavyCount = trafficData.filter((t) => t.level === 'heavy').length;
  const modCount = trafficData.filter((t) => t.level === 'moderate').length;

  if (compact) {
    const worstLevel = heavyCount > 0 ? 'heavy' : modCount > 0 ? 'moderate' : 'low';
    const style = LEVEL_STYLES[worstLevel];
    return (
      <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold ${style.badge}`}>
        <Navigation className="w-3.5 h-3.5" />
        <span>Traffic: {style.label}</span>
        {worstLevel !== 'low' && (
          <span className="text-[10px] opacity-70">+{heavyCount > 0 ? '18' : '7'} min</span>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-amber-50 rounded-xl">
            <Gauge className="w-4 h-4 text-amber-600" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-800 leading-none">Live Traffic Congestion</h3>
            <span className="text-[10px] text-slate-400">Pune roads · updated every 5 min</span>
          </div>
        </div>
        <div className="flex gap-2 text-[10px] font-semibold">
          {heavyCount > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 border border-red-200">
              {heavyCount} Heavy
            </span>
          )}
          {modCount > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 border border-amber-200">
              {modCount} Moderate
            </span>
          )}
        </div>
      </div>

      {/* Route list */}
      <div className="space-y-2">
        {trafficData.map((t) => {
          const style = LEVEL_STYLES[t.level];
          return (
            <div key={t.routeId} className="flex items-center gap-3 py-1.5 border-b border-slate-50 last:border-0">
              <div className={`w-2 h-2 rounded-full shrink-0 ${style.dot} ${t.level === 'heavy' ? 'animate-pulse' : ''}`} />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-slate-700 truncate">{t.routeName}</p>
                <p className="text-[10px] text-slate-400 truncate">Hotspot: {t.hotspot}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {t.level !== 'low' && (
                  <span className="text-[10px] text-slate-500 font-mono">+{t.extraDelayMins}m</span>
                )}
                <span className={`text-[10px] px-2 py-0.5 rounded-full border font-bold ${style.badge}`}>
                  {style.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Peak hours advisory */}
      {(hour >= 7 && hour <= 10) || (hour >= 17 && hour <= 20) ? (
        <div className="flex items-start gap-2 bg-amber-50 border border-amber-100 rounded-xl p-3">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-[11px] text-amber-800 leading-relaxed m-0">
            <strong>Peak hour traffic active.</strong> Expect delays of 7–20 minutes on major routes. 
            Buses may arrive late — track live positions on the map.
          </p>
        </div>
      ) : null}
    </div>
  );
}
