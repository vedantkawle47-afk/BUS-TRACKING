import { Card, CardHeader } from './ui/Card';
import { Database, HardDrive, Cloud } from 'lucide-react';

export default function DataStoragePanel({
  dataSource,
  supabaseConfigured,
}: {
  dataSource: 'mock' | 'supabase';
  supabaseConfigured: boolean;
}) {
  return (
    <Card>
      <CardHeader title="Where is data stored?" subtitle="Demo vs real backend" />
      <div className="px-5 pb-5 grid sm:grid-cols-3 gap-3 text-xs">
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
          <HardDrive className="w-5 h-5 text-slate-500 mb-2" />
          <strong className="block text-slate-800">Browser</strong>
          <p className="text-slate-500 m-0 mt-1">QR attendance in localStorage when offline</p>
        </div>
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
          <Database className="w-5 h-5 text-primary mb-2" />
          <strong className="block text-slate-800">React state</strong>
          <p className="text-slate-500 m-0 mt-1">Live map, notifications (simulation)</p>
        </div>
        <div className={`p-3 rounded-xl border ${dataSource === 'supabase' ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'}`}>
          <Cloud className="w-5 h-5 text-emerald-600 mb-2" />
          <strong className="block text-slate-800">Supabase</strong>
          <p className="m-0 mt-1">
            {supabaseConfigured
              ? dataSource === 'supabase'
                ? 'Connected — buses, check_ins, GPS logs'
                : 'Key set — run seed.sql in SQL editor'
              : 'Add .env.local keys'}
          </p>
        </div>
      </div>
      <p className="px-5 pb-4 text-[10px] text-slate-400 m-0">
        Full guide: <code className="bg-slate-100 px-1 rounded">docs/REAL_DATA_AND_AUTH.md</code>
      </p>
    </Card>
  );
}
