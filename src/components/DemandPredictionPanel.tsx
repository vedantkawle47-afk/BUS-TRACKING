import type { DemandPrediction } from '../mockData';
import { Brain, TrendingUp } from 'lucide-react';
import { Card, CardHeader } from './ui/Card';

export default function DemandPredictionPanel({ predictions }: { predictions: DemandPrediction[] }) {
  return (
    <Card glow>
      <CardHeader
        title="Demand Prediction AI"
        subtitle="Rule-based ML forecast — suggests extra buses before overcrowding"
        action={<Brain className="w-5 h-5 text-violet-500" />}
      />
      <div className="px-5 pb-5 space-y-3">
        {predictions.map((p) => (
          <div
            key={p.id}
            className="p-4 rounded-xl border border-slate-100 bg-gradient-to-r from-violet-50/50 to-white"
          >
            <div className="flex justify-between items-start gap-2 mb-2">
              <div>
                <h4 className="text-xs font-bold text-slate-800 m-0">{p.routeName.split(':')[0]}</h4>
                <span className="text-[10px] text-violet-600 font-medium">{p.dayContext}</span>
              </div>
              <div className="text-right">
                <span className="text-lg font-extrabold text-slate-900">{p.predictedLoadPercent}%</span>
                <span className="block text-[9px] text-slate-400">predicted load</span>
              </div>
            </div>
            <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden mb-2">
              <div
                className={`h-full rounded-full ${
                  p.predictedLoadPercent >= 85 ? 'bg-red-500' : p.predictedLoadPercent >= 70 ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${p.predictedLoadPercent}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-600 m-0 flex items-start gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 shrink-0 text-violet-500 mt-0.5" />
              {p.suggestion}
            </p>
            <p className="text-[10px] text-slate-400 mt-1.5 m-0">
              +{p.expectedExtraStudents} students expected · {p.confidence}% confidence
            </p>
          </div>
        ))}
      </div>
    </Card>
  );
}
