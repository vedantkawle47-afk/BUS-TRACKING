import { useState } from 'react';
import type { Bus, Route, Student, User, LateBusAlert, BusConditionCategory, CheckIn, SOSAlert } from '../mockData';
import MapContainer from '../components/MapContainer';
import QRAttendanceHub from '../components/QRAttendanceHub';
import SOSButton from '../components/SOSButton';
import BusConditionForm from '../components/BusConditionForm';
import LateBusBanner from '../components/LateBusBanner';
import WeatherWidget from '../components/WeatherWidget';
import TrafficWidget from '../components/TrafficWidget';
import BusProgressGraph from '../components/BusProgressGraph';
import {
  Map,
  QrCode,
  ShieldAlert,
  Award,
  Star,
  Bus as BusIcon,
  Compass,
  Gift,
  Clock,
  Wrench,
  X
} from 'lucide-react';

interface StudentDashboardProps {
  buses: Bus[];
  routes: Route[];
  student: Student;
  user: User;
  onCheckIn: (busId: string, stopName: string, studentId: string) => boolean;
  onTriggerSOS: (busId: string) => void;
  onSubmitRating: (driverId: string, rating: 'smooth' | 'aggressive' | 'dangerous', comment: string) => void;
  checkIns: CheckIn[];
  sosAlerts?: SOSAlert[];
  lateBusAlerts: LateBusAlert[];
  onReportCondition: (busId: string, category: BusConditionCategory, description: string, photoUrl?: string) => boolean;
}

export default function StudentDashboard({
  buses,
  routes,
  student,
  user,
  onCheckIn,
  onTriggerSOS,
  onSubmitRating,
  checkIns,
  sosAlerts = [],
  lateBusAlerts,
  onReportCondition,
}: StudentDashboardProps) {
  const [activeTab, setActiveTab] = useState<'map' | 'scan' | 'sos' | 'rewards' | 'report'>('scan');
  const [selectedBusId, setSelectedBusId] = useState<string | null>(null);
  
  // Rating state
  const [showRatingModal, setShowRatingModal] = useState<boolean>(false);
  const [ratingVal, setRatingVal] = useState<'smooth' | 'aggressive' | 'dangerous' | null>(null);
  const [ratingComment, setRatingComment] = useState<string>('');
  const [ratingSubmitted, setRatingSubmitted] = useState<boolean>(false);

  // Find if student checked in today
  const lastCheckIn = checkIns.find(c => c.studentId === student.userId);
  const myAttendance = checkIns.filter(c => c.studentId === student.userId).slice(0, 5);
  const currentBus = lastCheckIn ? buses.find(b => b.id === lastCheckIn.busId) : null;
  const currentRoute = currentBus ? routes.find(r => r.id === currentBus.routeId) : routes[0];

  const handleRatingSubmit = () => {
    if (!currentBus || !ratingVal) return;
    onSubmitRating(currentBus.driverId, ratingVal, ratingComment);
    setRatingSubmitted(true);
    setTimeout(() => {
      setShowRatingModal(false);
      setRatingSubmitted(false);
      setRatingVal(null);
      setRatingComment('');
    }, 1500);
  };

  const rewardCoupons = [
    { title: "Free Canteen Coffee", cost: 30, desc: "Redeem for hot beverage at main YCCE canteen." },
    { title: "Extra Library Book Credit", cost: 60, desc: "Borrow 1 additional book for 15 days." },
    { title: "Lab Printing Credit (20 sheets)", cost: 100, desc: "Redeem at CSE Department computer lab." }
  ];

  const tabs = [
    { id: 'map' as const, label: 'Live Map', icon: Map },
    { id: 'scan' as const, label: 'QR Scan', icon: QrCode },
    { id: 'sos' as const, label: 'SOS', icon: ShieldAlert },
    { id: 'report' as const, label: 'Bus Report', icon: Wrench },
    { id: 'rewards' as const, label: 'Rewards', icon: Award },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <LateBusBanner alerts={lateBusAlerts} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <WeatherWidget />
        <TrafficWidget routes={routes} buses={buses} />
      </div>

      <div className="bg-gradient-to-r from-primary via-indigo-600 to-violet-600 rounded-2xl p-6 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <h2 className="text-xl font-extrabold font-heading leading-tight m-0 text-white">
            Welcome back, {user.name}!
          </h2>
          <p className="text-xs text-blue-100">
            Roll: {student.rollNumber} | Route: {currentRoute?.name.split(':')[0] || 'Unassigned'}
          </p>
        </div>
        
        <div className="flex gap-4 shrink-0 bg-white/10 px-4 py-2.5 rounded-xl border border-white/10 backdrop-blur-sm text-xs">
          <div>
            <span className="block text-[10px] text-blue-200 font-semibold uppercase tracking-wider">Default Stop</span>
            <strong className="text-white">{student.currentStop || 'Not Boarded'}</strong>
          </div>
          <div className="border-l border-white/20 pl-4">
            <span className="block text-[10px] text-blue-200 font-semibold uppercase tracking-wider">Rewards Points</span>
            <strong className="text-yellow-300 flex items-center gap-1">
              <Gift className="w-3.5 h-3.5 fill-current" />
              {student.rewardsPoints} pts
            </strong>
          </div>
        </div>
      </div>

      <div className="bg-white p-1.5 rounded-2xl border border-slate-100 flex flex-wrap gap-1 shadow-sm">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`flex-1 min-w-[80px] py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === t.id ? 'bg-primary text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      {/* Main Grid View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Columns (changes with tab) */}
        <div className="lg:col-span-2 space-y-6">
          {activeTab === 'map' && (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-sm text-slate-800 leading-none">College Fleet Live Tracker</h3>
                  <span className="text-[10px] text-slate-400">Map updates automatically every 3 seconds</span>
                </div>
                {/* Bus select to snap map */}
                <select
                  className="text-xs bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-700 focus:outline-none focus:border-primary"
                  onChange={(e) => setSelectedBusId(e.target.value || null)}
                  value={selectedBusId || ''}
                >
                  <option value="">-- Track Specific Bus --</option>
                  {buses.map(b => (
                    <option key={b.id} value={b.id}>{b.busNumber}</option>
                  ))}
                </select>
              </div>
              <MapContainer
                buses={buses}
                routes={routes}
                selectedBusId={selectedBusId}
                sosAlerts={sosAlerts}
              />
            </div>
          )}

          {activeTab === 'scan' && (
            <QRAttendanceHub
              mode="student"
              busList={buses}
              routes={routes}
              student={student}
              user={user}
              onCheckIn={onCheckIn}
            />
          )}

          {activeTab === 'report' && (
            <BusConditionForm
              buses={buses}
              studentName={user.name}
              onSubmit={onReportCondition}
            />
          )}

          {activeTab === 'sos' && (
            <SOSButton
              onTriggerSOS={onTriggerSOS}
              buses={buses}
              activeBusId={currentBus?.id || buses[0]?.id || ''}
            />
          )}

          {activeTab === 'rewards' && (
            <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6 space-y-6">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-800">Student Rewards Catalog</h3>
                <p className="text-xs text-slate-500">Earn points for using college transit instead of personal vehicles. Lower your carbon footprint!</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {rewardCoupons.map((c, idx) => {
                  const canAfford = student.rewardsPoints >= c.cost;
                  return (
                    <div key={idx} className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex flex-col justify-between space-y-4">
                      <div className="space-y-1">
                        <span className="inline-block text-[9px] bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 rounded-full">
                          {c.cost} Points
                        </span>
                        <h4 className="text-xs font-bold text-slate-800">{c.title}</h4>
                        <p className="text-[11px] text-slate-500 leading-normal">{c.desc}</p>
                      </div>
                      <button
                        disabled={!canAfford}
                        className={`w-full py-1.5 rounded-lg text-[10px] font-bold transition-all ${
                          canAfford 
                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white' 
                            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        {canAfford ? 'Redeem Coupon' : 'Insufficient Points'}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100 flex items-start gap-3">
                <div className="p-2 bg-emerald-100 text-emerald-700 rounded-lg shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-emerald-800">Carbon Footprint Saved</h4>
                  <p className="text-[11px] text-emerald-700 leading-relaxed">
                    By riding the college bus instead of driving a personal vehicle, you saved approximately <strong>24.5 kg of CO2 emissions</strong> this month!
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Info Panels */}
        <div className="space-y-6">
          {/* Card: Checked-in Bus Details */}
          {currentBus ? (
            <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6 space-y-4">
              <div className="flex items-center justify-between border-b pb-3 border-slate-100">
                <div className="flex items-center gap-2">
                  <BusIcon className="w-5 h-5 text-primary" />
                  <h3 className="font-bold text-xs text-slate-800">My Boarded Bus</h3>
                </div>
                <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full uppercase">
                  Active Trip
                </span>
              </div>

              <div className="space-y-3">
                <div>
                  <span className="block text-[9px] text-slate-400 font-bold uppercase">Bus Details</span>
                  <strong className="text-xs text-slate-800">{currentBus.busNumber}</strong>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="block text-[9px] text-slate-400 font-bold uppercase">Boarded Stop</span>
                    <span className="text-xs text-slate-700 font-semibold">{lastCheckIn?.stopName ?? student.currentStop ?? 'Boarding stop'}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] text-slate-400 font-bold uppercase">Boarded Time</span>
                    <span className="text-xs text-slate-700 font-mono">
                      {lastCheckIn ? new Date(lastCheckIn.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--'}
                    </span>
                  </div>
                </div>

                <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 text-xs text-slate-600 space-y-2">
                  <div className="flex justify-between">
                    <span>Route ETA to Campus:</span>
                    <strong className="text-slate-800">~12 minutes</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Driver Name:</span>
                    <strong className="text-slate-800">Ramesh Shinde</strong>
                  </div>
                </div>

                {/* Driver rating trigger */}
                <button
                  onClick={() => setShowRatingModal(true)}
                  className="w-full bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold py-2.5 rounded-xl transition-colors flex items-center justify-center gap-1.5 shadow"
                >
                  <Star className="w-4 h-4 text-yellow-400 fill-current" />
                  Rate Driving Safety
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6 text-center py-10 space-y-4">
              <Compass className="w-12 h-12 text-slate-300 mx-auto animate-pulse" />
              <div className="space-y-1">
                <h4 className="font-bold text-xs text-slate-800">Not Checked In</h4>
                <p className="text-[11px] text-slate-500 leading-normal max-w-56 mx-auto">
                  Go to the Check-in tab and scan the bus QR code to track your boarding status.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('scan')}
                className="bg-primary hover:bg-primary-hover text-white text-xs font-semibold px-4 py-2 rounded-xl transition-colors"
              >
                Scan QR Now
              </button>
            </div>
          )}

          {currentBus && currentRoute && (
            <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6 space-y-4">
              <h3 className="font-bold text-xs text-slate-800 border-b pb-3 border-slate-100">My Bus Progress</h3>
              <BusProgressGraph bus={currentBus} route={currentRoute} />
            </div>
          )}

          <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6 space-y-4">
            <h3 className="font-bold text-xs text-slate-800 flex items-center gap-2 border-b pb-3 border-slate-100">
              <QrCode className="w-4 h-4 text-primary" />
              My QR Attendance
            </h3>
            {myAttendance.length === 0 ? (
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-4 text-[11px] text-slate-500">
                No QR attendance yet. Scan the bus QR to send your attendance to admin and parent dashboard.
              </div>
            ) : (
              <div className="space-y-2">
                {myAttendance.map((entry) => (
                  <div key={entry.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <strong className="text-slate-800">{entry.busNumber}</strong>
                      <span className="font-mono text-[10px] text-slate-500">
                        {new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="m-0 mt-1 text-[11px] text-slate-500">
                      Marked present at {entry.stopName}. Admin attendance updated.
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Card: Scheduled Departures */}
          <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6 space-y-4">
            <h3 className="font-bold text-xs text-slate-800 flex items-center gap-2 border-b pb-3 border-slate-100">
              <Clock className="w-4 h-4 text-primary" />
              Morning Route Schedule
            </h3>
            
            <div className="space-y-3.5 text-xs">
              <div className="flex justify-between items-start gap-4">
                <div>
                  <h4 className="font-semibold text-slate-700">Route 1 (Hinjewadi)</h4>
                  <span className="text-[10px] text-slate-400">First stop: Infotech Park Gate</span>
                </div>
                <strong className="text-slate-800 text-right">07:15 AM</strong>
              </div>
              <div className="flex justify-between items-start gap-4">
                <div>
                  <h4 className="font-semibold text-slate-700">Route 2 (Wakad - Baner)</h4>
                  <span className="text-[10px] text-slate-400">First stop: Wakad Datta Mandir</span>
                </div>
                <strong className="text-slate-800 text-right">07:05 AM</strong>
              </div>
              <div className="flex justify-between items-start gap-4">
                <div>
                  <h4 className="font-semibold text-slate-700">Route 3 (Kothrud - Deccan)</h4>
                  <span className="text-[10px] text-slate-400">First stop: Kothrud Depot</span>
                </div>
                <strong className="text-slate-800 text-right">07:20 AM</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Driver Rating Modal */}
      {showRatingModal && currentBus && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[9999] animate-[fadeIn_0.2s]">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-6 border border-slate-100 text-slate-800">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-bold text-slate-900 text-base">Rate Driving Safety</h4>
                <p className="text-xs text-slate-500">Provide feedback on Ramesh Shinde's driving quality</p>
              </div>
              <button 
                onClick={() => setShowRatingModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-50 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!ratingSubmitted ? (
              <div className="space-y-4">
                {/* 3 emoji rating selectors */}
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setRatingVal('smooth')}
                    className={`p-4 border rounded-xl flex flex-col items-center justify-center gap-2 transition-all ${
                      ratingVal === 'smooth'
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <span className="text-2xl">🟢</span>
                    <strong className="text-xs">Smooth</strong>
                  </button>

                  <button
                    onClick={() => setRatingVal('aggressive')}
                    className={`p-4 border rounded-xl flex flex-col items-center justify-center gap-2 transition-all ${
                      ratingVal === 'aggressive'
                        ? 'border-amber-500 bg-amber-50 text-amber-800'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <span className="text-2xl">🟡</span>
                    <strong className="text-xs">Aggressive</strong>
                  </button>

                  <button
                    onClick={() => setRatingVal('dangerous')}
                    className={`p-4 border rounded-xl flex flex-col items-center justify-center gap-2 transition-all ${
                      ratingVal === 'dangerous'
                        ? 'border-red-500 bg-red-50 text-red-800'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <span className="text-2xl">🔴</span>
                    <strong className="text-xs">Dangerous</strong>
                  </button>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-600">Comments or incident description</label>
                  <textarea
                    value={ratingComment}
                    onChange={(e) => setRatingComment(e.target.value)}
                    placeholder="Enter details about sudden brakes, speed, phone usage or route changes..."
                    className="w-full text-xs border border-slate-200 rounded-xl p-3 h-20 resize-none focus:outline-none focus:border-primary text-slate-700"
                  />
                </div>

                <button
                  onClick={handleRatingSubmit}
                  disabled={!ratingVal}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold py-2.5 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow"
                >
                  Submit Driving Rating
                </button>
              </div>
            ) : (
              <div className="text-center py-6 space-y-3 animate-pulse">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-lg">
                  ✓
                </div>
                <h4 className="font-bold text-slate-800 text-sm">Rating Submitted!</h4>
                <p className="text-xs text-slate-400">Thank you for helping keep campus transit safe.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
