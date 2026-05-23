import type { LateBusAlert } from '../mockData';
import { Clock } from 'lucide-react';

export default function LateBusBanner({ alerts }: { alerts: LateBusAlert[] }) {
  if (alerts.length === 0) return null;

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-2">
      <h3 className="text-sm font-bold text-amber-900 flex items-center gap-2 m-0">
        <Clock className="w-4 h-4" />
        Late Bus Alerts ({alerts.length})
      </h3>
      <div className="grid sm:grid-cols-2 gap-2">
        {alerts.map((a) => (
          <div key={a.id} className="bg-white rounded-xl px-3 py-2 border border-amber-100 text-xs">
            <strong className="text-amber-900">{a.busNumber.split('(')[0].trim()}</strong>
            <span className="text-amber-700 font-bold ml-2">+{a.delayMinutes} min</span>
            <p className="text-slate-500 m-0 mt-0.5">
              Scheduled {a.scheduledTime} · {a.reason}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
