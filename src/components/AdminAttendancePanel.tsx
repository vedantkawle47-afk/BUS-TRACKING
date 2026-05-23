import type { CheckIn } from '../mockData';
import { QrCode, User } from 'lucide-react';
import { Card, CardHeader } from './ui/Card';

export default function AdminAttendancePanel({ checkIns }: { checkIns: CheckIn[] }) {
  const today = checkIns.slice(0, 20);

  return (
    <Card glow className="overflow-hidden">
      <CardHeader
        title="Today's QR Boarding Log"
        subtitle="Students identified via camera scan — synced to Supabase when connected"
        action={
          <span className="text-[10px] font-bold bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full">
            {today.length} check-ins
          </span>
        }
      />
      <div className="px-5 pb-5 max-h-72 overflow-y-auto">
        {today.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-8">
            No check-ins yet. Students scan bus QR with camera to appear here.
          </p>
        ) : (
          <table className="w-full text-xs">
            <thead>
              <tr className="text-left text-slate-400 border-b border-slate-100">
                <th className="pb-2 font-semibold">Student</th>
                <th className="pb-2 font-semibold">Bus</th>
                <th className="pb-2 font-semibold">Stop</th>
                <th className="pb-2 font-semibold">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {today.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/80">
                  <td className="py-2.5">
                    <div className="flex items-center gap-2 font-semibold text-slate-800">
                      <div className="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                        <User className="w-3.5 h-3.5" />
                      </div>
                      {c.studentName}
                    </div>
                  </td>
                  <td className="py-2.5 text-slate-600">{c.busNumber.split('(')[0].trim()}</td>
                  <td className="py-2.5 text-slate-500">{c.stopName}</td>
                  <td className="py-2.5 font-mono text-slate-500">
                    {new Date(c.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <div className="px-5 pb-4 flex items-center gap-1.5 text-[10px] text-slate-400 border-t border-slate-100 pt-3">
        <QrCode className="w-3.5 h-3.5" />
        QR payload links student ID + bus + stop automatically
      </div>
    </Card>
  );
}
