import { useState } from 'react';
import type { Bus } from '../mockData';
import { updateRealBusGps } from '../lib/campusApi';
import { isSupabaseConfigured } from '../lib/supabase';
import { Card, CardHeader } from './ui/Card';
import { MapPin, Radio } from 'lucide-react';

export default function BusGPSPanel({
  buses,
  onLocalGpsUpdate,
}: {
  buses: Bus[];
  onLocalGpsUpdate: (busId: string, lat: number, lng: number, heading: number) => void;
}) {
  const [busId, setBusId] = useState(buses[0]?.id ?? '');
  const [lat, setLat] = useState('18.5912');
  const [lng, setLng] = useState('73.7389');
  const [heading, setHeading] = useState('0');
  const [speed, setSpeed] = useState('35');
  const [msg, setMsg] = useState('');

  const submit = async () => {
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);
    const h = parseFloat(heading) || 0;
    const sp = parseFloat(speed) || 0;
    if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
      setMsg('Invalid coordinates');
      return;
    }

    onLocalGpsUpdate(busId, latitude, longitude, h);

    if (isSupabaseConfigured()) {
      const res = await updateRealBusGps(busId, latitude, longitude, h, sp);
      setMsg(res.ok ? 'Saved to Supabase buses + bus_gps_logs' : `Supabase: ${res.error}`);
    } else {
      setMsg('Saved locally (add VITE_SUPABASE_* in .env.local for cloud storage)');
    }
  };

  return (
    <Card glow>
      <CardHeader
        title="Real Bus GPS Upload"
        subtitle="Paste coordinates from Google Maps or your GPS tracker device"
        action={<Radio className="w-5 h-5 text-emerald-500" />}
      />
      <div className="px-5 pb-5 space-y-3 text-xs">
        <p className="text-slate-500 m-0">
          Data stores in <strong>Supabase → buses</strong> (live map) and <strong>bus_gps_logs</strong> (history).
        </p>
        <select value={busId} onChange={(e) => setBusId(e.target.value)} className="w-full rounded-xl border px-3 py-2.5">
          {buses.map((b) => (
            <option key={b.id} value={b.id}>{b.busNumber}</option>
          ))}
        </select>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="font-semibold text-slate-600">Latitude</label>
            <input value={lat} onChange={(e) => setLat(e.target.value)} className="w-full rounded-lg border px-2 py-2 mt-1" />
          </div>
          <div>
            <label className="font-semibold text-slate-600">Longitude</label>
            <input value={lng} onChange={(e) => setLng(e.target.value)} className="w-full rounded-lg border px-2 py-2 mt-1" />
          </div>
          <div>
            <label className="font-semibold text-slate-600">Heading °</label>
            <input value={heading} onChange={(e) => setHeading(e.target.value)} className="w-full rounded-lg border px-2 py-2 mt-1" />
          </div>
          <div>
            <label className="font-semibold text-slate-600">Speed km/h</label>
            <input value={speed} onChange={(e) => setSpeed(e.target.value)} className="w-full rounded-lg border px-2 py-2 mt-1" />
          </div>
        </div>
        <button
          type="button"
          onClick={() => void submit()}
          className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center justify-center gap-2"
        >
          <MapPin className="w-4 h-4" /> Push GPS to backend
        </button>
        {msg && <p className="text-emerald-700 font-medium m-0">{msg}</p>}
      </div>
    </Card>
  );
}
