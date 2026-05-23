import { useRef, useState } from 'react';
import type { Bus, BusConditionCategory } from '../mockData';
import { Wrench, Send, CheckCircle, Camera, X } from 'lucide-react';
import { Card, CardHeader } from './ui/Card';

const CATEGORIES: { id: BusConditionCategory; label: string }[] = [
  { id: 'ac', label: 'AC not working' },
  { id: 'seats', label: 'Broken seat' },
  { id: 'cleanliness', label: 'Dirty / smell' },
  { id: 'lights', label: 'Lights broken' },
  { id: 'other', label: 'Other' },
];

interface BusConditionFormProps {
  buses: Bus[];
  studentName: string;
  onSubmit: (busId: string, category: BusConditionCategory, description: string, photoUrl?: string) => boolean;
}

export default function BusConditionForm({ buses, studentName, onSubmit }: BusConditionFormProps) {
  const [busId, setBusId] = useState('');
  const [category, setCategory] = useState<BusConditionCategory>('ac');
  const [description, setDescription] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [done, setDone] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!busId || !description.trim()) return;
    if (onSubmit(busId, category, description.trim(), photoUrl || undefined)) {
      setDone(true);
      setDescription('');
      setPhotoUrl('');
      setTimeout(() => setDone(false), 3000);
    }
  };

  return (
    <Card>
      <CardHeader
        title="Report Bus Condition"
        subtitle="Maintenance request sent to admin automatically"
      />
      <form onSubmit={handleSubmit} className="px-5 pb-5 space-y-4">
        <div>
          <label className="text-xs font-semibold text-slate-600">Which bus?</label>
          <select
            value={busId}
            onChange={(e) => setBusId(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            required
          >
            <option value="">Select bus</option>
            {buses.map((b) => (
              <option key={b.id} value={b.id}>{b.busNumber}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                category === c.id
                  ? 'bg-primary text-white border-primary'
                  : 'bg-slate-50 text-slate-600 border-slate-200'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the issue (e.g. AC blowing warm air near back seats)..."
          className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm h-20 resize-none"
          required
        />
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="m-0 text-xs font-bold text-slate-700">Photo evidence</p>
              <p className="m-0 text-[10px] text-slate-400">Upload or capture a bus issue photo for admin verification.</p>
            </div>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 flex items-center gap-1.5"
            >
              <Camera className="w-4 h-4" /> Photo
            </button>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => setPhotoUrl(String(reader.result));
              reader.readAsDataURL(file);
            }}
          />
          {photoUrl && (
            <div className="relative w-32">
              <img src={photoUrl} alt="Report evidence" className="h-24 w-32 rounded-lg object-cover border border-slate-200" />
              <button
                type="button"
                onClick={() => setPhotoUrl('')}
                className="absolute -right-2 -top-2 h-6 w-6 rounded-full bg-slate-900 text-white flex items-center justify-center"
                aria-label="Remove photo"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
        <button
          type="submit"
          className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold flex items-center justify-center gap-2"
        >
          {done ? (
            <>
              <CheckCircle className="w-4 h-4" /> Report submitted
            </>
          ) : (
            <>
              <Send className="w-4 h-4" /> Submit as {studentName}
            </>
          )}
        </button>
        <p className="text-[10px] text-slate-400 flex items-center gap-1 m-0">
          <Wrench className="w-3 h-3" /> Driver & admin notified · ticket tracked in admin panel
        </p>
      </form>
    </Card>
  );
}
