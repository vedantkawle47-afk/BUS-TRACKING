import { Clock, MapPin, ShieldAlert, Award } from 'lucide-react';

export interface TimelineEvent {
  id: string;
  time: string;
  title: string;
  description: string;
  type: 'safe' | 'warning' | 'alert' | 'info';
  icon: 'clock' | 'mapPin' | 'alert' | 'reward';
}

interface JourneyTimelineProps {
  events: TimelineEvent[];
  studentName: string;
}

export default function JourneyTimeline({ events, studentName }: JourneyTimelineProps) {
  const getIcon = (iconName: string) => {
    const baseClass = "w-4 h-4";
    switch (iconName) {
      case 'mapPin':
        return <MapPin className={baseClass} />;
      case 'alert':
        return <ShieldAlert className={baseClass} />;
      case 'reward':
        return <Award className={baseClass} />;
      case 'clock':
      default:
        return <Clock className={baseClass} />;
    }
  };

  const getColorClasses = (type: string) => {
    switch (type) {
      case 'safe':
        return {
          bg: 'bg-emerald-100 text-emerald-700 border-emerald-300',
          dot: 'bg-emerald-500',
          line: 'border-emerald-200'
        };
      case 'warning':
        return {
          bg: 'bg-amber-100 text-amber-700 border-amber-300',
          dot: 'bg-amber-500',
          line: 'border-amber-200'
        };
      case 'alert':
        return {
          bg: 'bg-rose-100 text-rose-700 border-rose-300',
          dot: 'bg-rose-500',
          line: 'border-rose-200'
        };
      case 'info':
      default:
        return {
          bg: 'bg-blue-100 text-blue-700 border-blue-300',
          dot: 'bg-blue-500',
          line: 'border-blue-200'
        };
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6 space-y-6">
      <div className="flex justify-between items-center border-b pb-4 border-slate-100">
        <div>
          <h3 className="text-base font-bold text-slate-800">Journey Log</h3>
          <p className="text-xs text-slate-500">Today's tracking log for <strong className="text-slate-700">{studentName}</strong></p>
        </div>
        <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-semibold uppercase tracking-wider">
          Live Timeline
        </span>
      </div>

      {events.length === 0 ? (
        <div className="text-center py-10 space-y-2">
          <Clock className="w-10 h-10 text-slate-300 mx-auto animate-pulse" />
          <p className="text-xs text-slate-400">No events logged yet for today.</p>
          <p className="text-[10px] text-slate-400">Updates appear automatically when check-ins or locations report.</p>
        </div>
      ) : (
        <div className="relative pl-6 space-y-6 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-100">
          {events.map((event) => {
            const colors = getColorClasses(event.type);
            return (
              <div key={event.id} className="relative group animate-[fadeIn_0.4s]">
                {/* Custom node marker */}
                <div className={`absolute -left-[21px] top-1.5 w-[12px] h-[12px] rounded-full border-2 border-white ring-4 ring-slate-50 ${colors.dot} z-10 transition-transform duration-300 group-hover:scale-125`}></div>

                {/* Event card content */}
                <div className="bg-slate-50 hover:bg-slate-100/75 transition-colors border border-slate-100 rounded-xl p-4 flex gap-3.5 items-start">
                  <div className={`p-2 rounded-lg border ${colors.bg} shrink-0`}>
                    {getIcon(event.icon)}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-bold text-slate-800">{event.title}</h4>
                      <span className="text-[10px] text-slate-400 font-medium font-mono">{event.time}</span>
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed">{event.description}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
