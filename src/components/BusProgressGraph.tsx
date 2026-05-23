import { useMemo } from 'react';
import type { Bus, Route } from '../mockData';
import { MapPin, CheckCircle, Clock } from 'lucide-react';

interface BusProgressGraphProps {
  bus: Bus;
  route: Route;
  compact?: boolean;
}

export default function BusProgressGraph({ bus, route, compact = false }: BusProgressGraphProps) {
  const stops = route.stops.sort((a, b) => a.sequence - b.sequence);
  const progress = Math.max(0, Math.min(1, bus.routeProgress));

  // Determine which stop index the bus is currently "at" or between
  const currentStopIndex = useMemo(() => {
    const segmentSize = 1 / (stops.length - 1);
    return Math.min(Math.floor(progress / segmentSize), stops.length - 2);
  }, [progress, stops.length]);

  const segmentProgress = useMemo(() => {
    const segmentSize = 1 / (stops.length - 1);
    const segBase = currentStopIndex * segmentSize;
    return Math.min((progress - segBase) / segmentSize, 1);
  }, [progress, currentStopIndex, stops.length]);

  // ETA: rough estimate
  const estMinutesPerStop = 8;
  const getEta = (stopIdx: number) => {
    if (stopIdx <= currentStopIndex) return null;
    const stopsLeft = stopIdx - currentStopIndex;
    const minsLeft = Math.round(stopsLeft * estMinutesPerStop - segmentProgress * estMinutesPerStop);
    return minsLeft <= 0 ? 'Arriving' : `~${minsLeft} min`;
  };

  const occupancyPercent = Math.round((bus.currentOccupancy / bus.capacity) * 100);
  const occupancyColor = occupancyPercent >= 90 ? 'text-red-600' : occupancyPercent >= 70 ? 'text-amber-600' : 'text-emerald-600';

  if (compact) {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between text-[10px] text-slate-500">
          <span className="font-semibold text-slate-700 truncate">{route.name.split(':')[0]}</span>
          <span className={`font-bold ${occupancyColor}`}>{occupancyPercent}% full</span>
        </div>
        <div className="relative h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="absolute left-0 top-0 h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-700"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
        <div className="flex justify-between text-[9px] text-slate-400">
          <span>{stops[0]?.name.split(' ')[0]}</span>
          <span>{stops[stops.length - 1]?.name.split(' ')[0]}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Bus info header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-bold text-slate-800">{bus.busNumber}</p>
          <p className="text-[10px] text-slate-400">{route.name.split(':')[1]?.trim()}</p>
        </div>
        <div className="text-right">
          <span className={`text-xs font-bold ${occupancyColor}`}>{bus.currentOccupancy}/{bus.capacity}</span>
          <p className="text-[10px] text-slate-400">passengers</p>
        </div>
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Background track */}
        <div className="absolute left-3 top-4 bottom-4 w-0.5 bg-slate-100 rounded-full" />

        {/* Progress track */}
        <div
          className="absolute left-3 top-4 w-0.5 bg-gradient-to-b from-blue-500 to-indigo-600 rounded-full transition-all duration-700"
          style={{ height: `${progress * (stops.length > 1 ? 100 : 0)}%`, maxHeight: 'calc(100% - 32px)' }}
        />

        <div className="space-y-3">
          {stops.map((stop, idx) => {
            const isCompleted = idx < currentStopIndex || (idx === currentStopIndex && segmentProgress > 0.5);
            const isCurrent = idx === currentStopIndex;
            const isActive = isCurrent && segmentProgress > 0;
            const eta = getEta(idx);

            return (
              <div key={stop.name} className="flex items-center gap-3 relative">
                {/* Dot */}
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 z-10 transition-all ${
                  isCompleted
                    ? 'bg-indigo-600 border-indigo-600'
                    : isActive
                    ? 'bg-blue-500 border-blue-500 animate-pulse shadow-lg shadow-blue-200'
                    : 'bg-white border-slate-200'
                }`}>
                  {isCompleted ? (
                    <CheckCircle className="w-3 h-3 text-white" />
                  ) : isActive ? (
                    <div className="w-2 h-2 bg-white rounded-full" />
                  ) : (
                    <MapPin className="w-3 h-3 text-slate-300" />
                  )}
                </div>

                {/* Stop info */}
                <div className="flex-1 min-w-0 flex items-center justify-between gap-2 py-1">
                  <div className="min-w-0">
                    <p className={`text-xs font-semibold truncate ${
                      isCompleted ? 'text-indigo-700' : isActive ? 'text-blue-700 font-bold' : 'text-slate-500'
                    }`}>
                      {stop.name}
                    </p>
                    {isActive && (
                      <span className="text-[10px] text-blue-500 font-bold animate-pulse">🚌 Bus here</span>
                    )}
                  </div>
                  {eta && (
                    <div className="flex items-center gap-1 shrink-0">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span className="text-[10px] text-slate-500 font-mono">{eta}</span>
                    </div>
                  )}
                  {isCompleted && (
                    <span className="text-[10px] text-emerald-600 font-bold shrink-0">✓ Done</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Overall progress bar */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-[10px] text-slate-500">
          <span>Route Progress</span>
          <span className="font-bold text-indigo-600">{Math.round(progress * 100)}%</span>
        </div>
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-700"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
