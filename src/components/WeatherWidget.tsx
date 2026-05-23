import { useEffect, useState } from 'react';
import { fetchPuneWeather, getWeatherAlertLevel, getAqiLabel } from '../lib/weatherService';
import type { WeatherData } from '../lib/weatherService';
import { Wind, Droplets, Thermometer, RefreshCw } from 'lucide-react';

interface WeatherWidgetProps {
  compact?: boolean; // compact mode for navbar
}

export default function WeatherWidget({ compact = false }: WeatherWidgetProps) {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

  const loadWeather = async () => {
    setLoading(true);
    try {
      const apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY;
      const data = await fetchPuneWeather(apiKey);
      setWeather(data);
      setLastRefresh(new Date());
    } catch {
      // keep stale data
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initial = window.setTimeout(() => {
      void loadWeather();
    }, 0);
    const interval = setInterval(loadWeather, 10 * 60 * 1000); // refresh every 10 min
    return () => {
      window.clearTimeout(initial);
      clearInterval(interval);
    };
  }, []);

  if (!weather && loading) {
    return (
      <div className={`animate-pulse bg-slate-100 rounded-xl ${compact ? 'h-8 w-32' : 'h-24 w-full'}`} />
    );
  }

  if (!weather) return null;

  const alertLevel = getWeatherAlertLevel(weather);
  const aqi = getAqiLabel(weather.aqi);

  const alertColors = {
    safe: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    caution: 'bg-amber-50 border-amber-200 text-amber-800',
    warning: 'bg-red-50 border-red-200 text-red-800',
  };

  if (compact) {
    return (
      <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold ${alertColors[alertLevel]}`}>
        <span className="text-base leading-none">{weather.icon}</span>
        <span>{weather.temp}°C</span>
        <span className="hidden sm:inline opacity-70">{weather.condition}</span>
        {alertLevel !== 'safe' && (
          <span className="hidden md:inline text-[10px] font-bold uppercase tracking-wider animate-pulse">
            {alertLevel === 'warning' ? '⚠ Alert' : '⚠ Caution'}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`rounded-2xl border p-5 space-y-4 ${alertColors[alertLevel]}`}>
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <span className="text-4xl leading-none">{weather.icon}</span>
          <div>
            <h3 className="text-base font-extrabold leading-tight m-0">{weather.city}</h3>
            <p className="text-xs opacity-70 m-0 capitalize">{weather.description}</p>
          </div>
        </div>
        <div className="text-right">
          <span className="text-3xl font-black">{weather.temp}°C</span>
          <p className="text-[10px] opacity-60 m-0">Feels {weather.feelsLike}°C</p>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2">
        <div className="flex items-center gap-1.5">
          <Droplets className="w-3.5 h-3.5 opacity-70" />
          <span className="text-xs font-semibold">{weather.humidity}%</span>
          <span className="text-[10px] opacity-60">humidity</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Wind className="w-3.5 h-3.5 opacity-70" />
          <span className="text-xs font-semibold">{weather.windSpeed} km/h</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Thermometer className="w-3.5 h-3.5 opacity-70" />
          <span className={`text-xs font-bold ${aqi.color}`}>{aqi.label}</span>
          <span className="text-[10px] opacity-60">AQI</span>
        </div>
      </div>

      {/* Alert banner */}
      {alertLevel !== 'safe' && (
        <div className="text-xs font-bold opacity-90 border-t pt-2 flex items-center gap-2">
          <span>⚠️</span>
          {alertLevel === 'warning'
            ? 'Severe weather — bus delays expected. Check schedule.'
            : 'Weather caution — possible minor delays on select routes.'}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between">
        <span className="text-[10px] opacity-50">
          Updated {lastRefresh?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
        <button
          onClick={loadWeather}
          disabled={loading}
          className="flex items-center gap-1 text-[10px] opacity-60 hover:opacity-100 transition-opacity"
        >
          <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>
    </div>
  );
}
