import { useState, useEffect } from 'react';
import { AlertOctagon, ShieldAlert, Phone, X, Check } from 'lucide-react';
import type { Bus } from '../mockData';

interface SOSButtonProps {
  onTriggerSOS: (busId: string) => void;
  buses: Bus[];
  activeBusId: string;
}

export default function SOSButton({ onTriggerSOS, buses, activeBusId }: SOSButtonProps) {
  const [showConfirm, setShowConfirm] = useState<boolean>(false);
  const [isAlertActive, setIsAlertActive] = useState<boolean>(false);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  // Timer for active emergency
  useEffect(() => {
    if (!isAlertActive) return;
    const interval = window.setInterval(() => {
      setElapsedSeconds(prev => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isAlertActive]);

  const handleTrigger = () => {
    onTriggerSOS(activeBusId || buses[0]?.id || 'unknown');
    setElapsedSeconds(0);
    setIsAlertActive(true);
    setShowConfirm(false);
  };

  const handleCancel = () => {
    setIsAlertActive(false);
    setElapsedSeconds(0);
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remaining.toString().padStart(2, '0')}`;
  };

  const currentBus = buses.find(b => b.id === activeBusId);

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-white rounded-2xl shadow-md border border-slate-100 max-w-md mx-auto">
      {!isAlertActive ? (
        <div className="text-center space-y-5 w-full">
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-slate-800 flex items-center justify-center gap-2">
              <ShieldAlert className="w-5.5 h-5.5 text-danger" />
              Safety SOS Panic System
            </h3>
            <p className="text-xs text-slate-500">Press in case of medical emergency, accident, or immediate danger</p>
          </div>

          <div className="relative flex items-center justify-center py-6">
            {/* Outer Ring Animating */}
            <div className="absolute w-32 h-32 bg-red-100 rounded-full animate-ping opacity-60"></div>
            <div className="absolute w-28 h-28 bg-red-200 rounded-full animate-pulse opacity-40"></div>
            
            {/* Main Button */}
            <button
              onClick={() => setShowConfirm(true)}
              className="relative w-24 h-24 rounded-full bg-red-600 hover:bg-red-700 text-white font-bold text-lg shadow-lg flex items-center justify-center border-4 border-white transition-all transform active:scale-95 animate-sos-pulse"
            >
              SOS
            </button>
          </div>

          <div className="text-[10px] text-slate-400 bg-slate-50 p-2 rounded-lg border border-slate-100">
            Clicking this will simulate sharing your current GPS coordinates, bus details and timestamps with college admin and family.
          </div>
        </div>
      ) : (
        <div className="w-full text-center space-y-6 bg-red-50 p-6 rounded-2xl border border-red-200 animate-[fadeIn_0.5s]">
          <div className="relative w-16 h-16 bg-red-600 rounded-full flex items-center justify-center mx-auto text-white shadow-lg animate-bounce">
            <AlertOctagon className="w-9 h-9" />
          </div>

          <div className="space-y-1">
            <h3 className="text-xl font-extrabold text-red-700 tracking-wide uppercase animate-pulse">EMERGENCY MODE ACTIVE</h3>
            <p className="text-xs text-red-600 font-semibold">Broadcasting Live Location...</p>
          </div>

          {/* Timer & Meta Info */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-red-100 text-left text-xs space-y-2.5">
            <div className="flex justify-between border-b pb-2 border-slate-100">
              <span className="text-slate-500 font-medium">Alert Duration:</span>
              <strong className="text-slate-800 font-mono text-sm">{formatTime(elapsedSeconds)}</strong>
            </div>
            <div className="flex justify-between border-b pb-2 border-slate-100">
              <span className="text-slate-500 font-medium">Assigned Bus:</span>
              <strong className="text-slate-800">{currentBus?.busNumber.split('(')[0] || 'Bus 1'}</strong>
            </div>
            <div className="flex justify-between border-b pb-2 border-slate-100">
              <span className="text-slate-500 font-medium">Last Coordinates:</span>
              <strong className="text-slate-800 font-mono text-[10px]">
                {currentBus?.latitude?.toFixed(5) || '21.1000'}, {currentBus?.longitude?.toFixed(5) || '78.9785'}
              </strong>
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="flex items-center gap-2 text-emerald-600 font-semibold text-[11px]">
                <div className="w-4 h-4 rounded-full bg-emerald-100 flex items-center justify-center text-[10px]">✓</div>
                <span>College Admin alerted via central console</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-600 font-semibold text-[11px]">
                <div className="w-4 h-4 rounded-full bg-emerald-100 flex items-center justify-center text-[10px]">✓</div>
                <span>Parents notified via instant SMS & App Push</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-600 font-semibold text-[11px]">
                <div className="w-4 h-4 rounded-full bg-emerald-100 flex items-center justify-center text-[10px]">✓</div>
                <span>Driver display console flashing emergency warning</span>
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <a
              href="tel:+919823012345"
              className="flex-1 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm"
            >
              <Phone className="w-4 h-4 text-emerald-600" />
              Call Admin
            </a>
            <button
              onClick={handleCancel}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow"
            >
              <X className="w-4 h-4" />
              Cancel Alert
            </button>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[9999] animate-[fadeIn_0.2s]">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 space-y-4 border border-slate-100">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                <AlertOctagon className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-slate-900 text-base">Trigger SOS Emergency?</h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  This will broadcast your location to college management and notify your parents immediately.
                </p>
              </div>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 border border-slate-200 text-slate-600 hover:bg-slate-50 py-2 rounded-xl text-xs font-semibold transition-colors"
              >
                No, Go Back
              </button>
              <button
                onClick={handleTrigger}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1"
              >
                <Check className="w-4 h-4" />
                Yes, Trigger
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
