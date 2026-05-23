import { useState } from 'react';
import type {
  Bus,
  Route,
  Driver,
  Incident,
  SOSAlert,
  CheckIn,
  BusConditionReport,
  LateBusAlert,
  DemandPrediction,
} from '../mockData';
import { mockUsers } from '../mockData';
import AdminAttendancePanel from '../components/AdminAttendancePanel';
import DemandPredictionPanel from '../components/DemandPredictionPanel';
import LateBusBanner from '../components/LateBusBanner';
import { Card, CardHeader } from '../components/ui/Card';
import { Wrench } from 'lucide-react';
import QRAttendanceHub from '../components/QRAttendanceHub';
import StudentQRRegistry from '../components/StudentQRRegistry';
import BusGPSPanel from '../components/BusGPSPanel';
import DataStoragePanel from '../components/DataStoragePanel';
import MapContainer from '../components/MapContainer';
import WeatherWidget from '../components/WeatherWidget';
import TrafficWidget from '../components/TrafficWidget';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell
} from 'recharts';
import {
  ShieldAlert, Map, Users, AlertTriangle, CloudRain, Clock, Check
} from 'lucide-react';

interface AdminDashboardProps {
  buses: Bus[];
  routes: Route[];
  drivers: Driver[];
  incidents: Incident[];
  sosAlerts: SOSAlert[];
  checkIns: CheckIn[];
  onResolveSOS: (sosId: string) => void;
  examDayMode: boolean;
  onToggleExamMode: () => void;
  weatherAlert: string | null;
  onSetWeatherAlert: (alert: string | null) => void;
  systemLog: string[];
  busConditionReports: BusConditionReport[];
  lateBusAlerts: LateBusAlert[];
  demandPredictions: DemandPrediction[];
  onResolveCondition: (id: string) => void;
  supabaseConfigured: boolean;
  dataSource: 'mock' | 'supabase';
  students: import('../mockData').Student[];
  onConductorCheckIn: (busId: string, stop: string, studentId: string) => boolean;
  onGpsUpdate: (busId: string, lat: number, lng: number, heading: number) => void;
}

export default function AdminDashboard({
  buses,
  routes,
  drivers,
  incidents,
  sosAlerts,
  checkIns,
  onResolveSOS,
  examDayMode,
  onToggleExamMode,
  weatherAlert,
  onSetWeatherAlert,
  systemLog,
  busConditionReports,
  lateBusAlerts,
  demandPredictions,
  onResolveCondition,
  supabaseConfigured,
  dataSource,
  students,
  onConductorCheckIn,
  onGpsUpdate,
}: AdminDashboardProps) {
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [selectedBusId, setSelectedBusId] = useState<string | null>(null);
  const [customWeatherText, setCustomWeatherText] = useState<string>('');

  // 1. Calculations for Statistics
  const activeBuses = buses.filter(b => b.currentStatus === 'active').length;
  const studentsOnboard = buses.reduce((acc, curr) => acc + curr.currentOccupancy, 0);
  const activeSOSCount = sosAlerts.filter(s => s.status === 'active').length;

  // 2. Data for Charts
  // Delay per route chart (mocked minutes of delay)
  const delayChartData = [
    { name: 'Route 1', delay: 4 },
    { name: 'Route 2', delay: 8 },
    { name: 'Route 3', delay: 3 },
  ];

  // Passenger distributions
  const passengerData = buses.map(b => ({
    name: b.busNumber.split('(')[0].trim(),
    value: b.currentOccupancy
  }));

  const COLORS = ['#0066FF', '#10B981', '#F59E0B', '#EF4444'];

  // On-time performance over last 7 days (mocked)
  const performanceData = [
    { day: 'Mon', onTime: 94 },
    { day: 'Tue', onTime: 96 },
    { day: 'Wed', onTime: 90 },
    { day: 'Thu', onTime: 95 },
    { day: 'Fri', onTime: 92 },
    { day: 'Sat', onTime: 98 },
    { day: 'Sun', onTime: 97 },
  ];

  // Handle weather alert change
  const handleWeatherChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (customWeatherText.trim() === '') {
      onSetWeatherAlert(null);
    } else {
      onSetWeatherAlert(customWeatherText);
    }
  };

  // Get driver safety classification color
  const getSafetyColorClass = (score: number) => {
    if (score >= 80) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (score >= 60) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-slate-800">
      
      {/* Page Title & Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold font-heading m-0 text-slate-900">Admin Control Center</h2>
          <p className="text-xs text-slate-500">College fleet overview, active tracking logs, and safety scorecards.</p>
        </div>
        
        {/* Smart Modes Triggers */}
        <div className="flex items-center gap-3">
          {/* Exam Mode Toggle */}
          <button
            onClick={onToggleExamMode}
            className={`px-4 py-2.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-2 shadow-sm ${
              examDayMode
                ? 'bg-indigo-600 text-white border-indigo-700 hover:bg-indigo-700'
                : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Exam Mode: {examDayMode ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      </div>

      {/* Stats Counter Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Stat 1 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-[10px] text-slate-400 font-bold uppercase">Students Onboard</span>
            <strong className="text-xl text-slate-800">{studentsOnboard} students</strong>
          </div>
        </div>

        {/* Stat 2 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-emerald-100 text-emerald-600 rounded-xl">
            <Map className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-[10px] text-slate-400 font-bold uppercase">Active Vehicles</span>
            <strong className="text-xl text-slate-800">{activeBuses} / {buses.length}</strong>
          </div>
        </div>

        {/* Stat 3 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className={`p-3 rounded-xl ${activeSOSCount > 0 ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-slate-100 text-slate-400'}`}>
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-[10px] text-slate-400 font-bold uppercase">Active SOS Alerts</span>
            <strong className={`text-xl ${activeSOSCount > 0 ? 'text-red-600 font-extrabold' : 'text-slate-800'}`}>
              {activeSOSCount} Active
            </strong>
          </div>
        </div>

        {/* Stat 4 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-amber-100 text-amber-600 rounded-xl">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-[10px] text-slate-400 font-bold uppercase">Incidents Logged</span>
            <strong className="text-xl text-slate-800">{incidents.length} Flagged</strong>
          </div>
        </div>
      </div>

      <LateBusBanner alerts={lateBusAlerts} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <WeatherWidget />
        <TrafficWidget routes={routes} buses={buses} />
      </div>

      <DataStoragePanel dataSource={dataSource} supabaseConfigured={supabaseConfigured} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <BusGPSPanel buses={buses} onLocalGpsUpdate={onGpsUpdate} />
        <AdminAttendancePanel checkIns={checkIns} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DemandPredictionPanel predictions={demandPredictions} />
        <QRAttendanceHub
          mode="conductor"
          busList={buses}
          routes={routes}
          students={students}
          users={mockUsers}
          onCheckIn={onConductorCheckIn}
        />
      </div>

      <StudentQRRegistry students={students} users={mockUsers} />

      {busConditionReports.length > 0 && (
        <Card>
          <CardHeader title="Bus Condition Reports" subtitle="From student QR portal" />
          <div className="px-5 pb-5 space-y-2">
            {busConditionReports.map((r) => (
              <div
                key={r.id}
                className="flex justify-between items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs"
              >
                <div>
                  <strong className="text-slate-800">{r.busNumber.split('(')[0]}</strong>
                  <span className="text-slate-500 ml-2">{r.category}</span>
                  <p className="text-slate-500 m-0 mt-0.5">{r.studentName}: {r.description}</p>
                  {r.photoUrl && (
                    <img src={r.photoUrl} alt="Bus condition evidence" className="mt-2 h-20 w-28 rounded-lg object-cover border border-slate-200" />
                  )}
                </div>
                {r.status === 'open' ? (
                  <button
                    type="button"
                    onClick={() => onResolveCondition(r.id)}
                    className="shrink-0 px-3 py-1.5 bg-emerald-600 text-white rounded-lg font-bold flex items-center gap-1"
                  >
                    <Wrench className="w-3.5 h-3.5" /> Fix
                  </button>
                ) : (
                  <span className="text-emerald-600 font-bold">Resolved</span>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      <p className="text-[10px] text-slate-400 text-center">
        Backend: {dataSource === 'supabase' ? 'Supabase connected' : 'Local demo'}
        {supabaseConfigured ? ' · API key configured' : ' · Add VITE_SUPABASE_URL in .env.local'}
      </p>

      {/* SOS Active Section */}
      {activeSOSCount > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-5 space-y-4 animate-[fadeIn_0.5s]">
          <h3 className="text-sm font-extrabold text-red-700 flex items-center gap-2 border-b pb-2 border-red-200/50 uppercase tracking-wider">
            <ShieldAlert className="w-5 h-5 animate-bounce" />
            CRITICAL SOS LOGS
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sosAlerts.filter(s => s.status === 'active').map(sos => (
              <div key={sos.id} className="bg-white p-4 border border-red-100 rounded-xl shadow-sm flex justify-between items-center gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <strong className="text-slate-800 text-xs">{sos.studentName}</strong>
                    <span className="text-[10px] text-red-500 font-bold border border-red-100 px-2 py-0.5 rounded-full uppercase">
                      Emergency Alert
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">Bus: {sos.busNumber} • Phone: {sos.studentPhone}</p>
                  <p className="text-[10px] text-slate-400">Triggered: {new Date(sos.timestamp).toLocaleTimeString()}</p>
                </div>
                <button
                  onClick={() => onResolveSOS(sos.id)}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 shrink-0"
                >
                  <Check className="w-4 h-4" />
                  Resolve
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Fleet Live Map */}
      <div className="space-y-4">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="font-bold text-sm text-slate-800 leading-none">Fleet Real-Time Location Map</h3>
            <span className="text-[10px] text-slate-400">Centered on Pune campus network. Showing active vehicles on maps.</span>
          </div>
          
          <div className="flex gap-2 flex-wrap">
            {/* Route filter */}
            <select
              className="text-xs bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-700 focus:outline-none"
              onChange={(e) => setSelectedRouteId(e.target.value || null)}
              value={selectedRouteId || ''}
            >
              <option value="">All Routes</option>
              {routes.map(r => (
                <option key={r.id} value={r.id}>{r.name.split(':')[0]}</option>
              ))}
            </select>
            {/* Bus selector */}
            <select
              className="text-xs bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-700 focus:outline-none"
              onChange={(e) => setSelectedBusId(e.target.value || null)}
              value={selectedBusId || ''}
            >
              <option value="">Track All Buses</option>
              {buses.map(b => (
                <option key={b.id} value={b.id}>{b.busNumber.split('(')[0]}</option>
              ))}
            </select>
          </div>
        </div>

        <MapContainer
          buses={buses}
          routes={routes}
          selectedBusId={selectedBusId}
          selectedRouteId={selectedRouteId}
          sosAlerts={sosAlerts}
        />
      </div>

      {/* Recharts Analytics Grids */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Delay analysis */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
          <div>
            <h3 className="font-bold text-xs text-slate-800 leading-none">Route Delay Analytics</h3>
            <span className="text-[10px] text-slate-400">Average schedule delay in minutes</span>
          </div>
          <div className="h-48 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={delayChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="delay" fill="#0066FF" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Passenger distributions */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
          <div>
            <h3 className="font-bold text-xs text-slate-800 leading-none">Passenger Distribution</h3>
            <span className="text-[10px] text-slate-400">Current active passenger load counts</span>
          </div>
          <div className="h-48 w-full text-xs flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={passengerData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {passengerData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend layout="horizontal" align="center" verticalAlign="bottom" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* On time performance */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
          <div>
            <h3 className="font-bold text-xs text-slate-800 leading-none">On-Time Performance</h3>
            <span className="text-[10px] text-slate-400">Percentage of runs finishing within ETA threshold</span>
          </div>
          <div className="h-48 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" />
                <YAxis domain={[80, 100]} />
                <Tooltip />
                <Line type="monotone" dataKey="onTime" stroke="#10B981" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Driver Scorecard & Incident logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Driver Scorecard */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4 overflow-hidden">
          <div>
            <h3 className="font-bold text-xs text-slate-800 leading-none">Driver Performance Scorecard</h3>
            <span className="text-[10px] text-slate-400">Risk profiles based on ratings and sudden braking violations</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-semibold">
                  <th className="pb-3">Driver Name</th>
                  <th className="pb-3 text-center">Safety Score</th>
                  <th className="pb-3 text-center">Active Trips</th>
                  <th className="pb-3 text-center">Violations</th>
                  <th className="pb-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-slate-700">
                {drivers.map(driver => {
                  const driverUser = mockUsers.find(u => u.id === driver.userId);
                  const scoreClass = getSafetyColorClass(driver.safetyScore);
                  return (
                    <tr key={driver.userId}>
                      <td className="py-3 font-semibold text-slate-800">{driverUser?.name || 'Driver'}</td>
                      <td className="py-3 text-center">
                        <span className={`px-2 py-0.5 rounded-full font-bold border ${scoreClass}`}>
                          {driver.safetyScore} / 100
                        </span>
                      </td>
                      <td className="py-3 text-center font-mono font-medium">{driver.tripsCount}</td>
                      <td className="py-3 text-center font-bold text-red-500 font-mono">{driver.complaintsCount}</td>
                      <td className="py-3 text-center">
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold uppercase">
                          {driver.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Driving Incident Feed & Weather Controls */}
        <div className="space-y-6">
          {/* Weather Configuration Box */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5 space-y-4">
            <h3 className="font-bold text-xs text-slate-800 flex items-center gap-2 border-b pb-2 border-slate-50">
              <CloudRain className="w-4 h-4 text-primary" />
              Weather-Based Dispatch Alert
            </h3>
            
            <form onSubmit={handleWeatherChange} className="space-y-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Warning Notice Text</label>
                <input
                  type="text"
                  value={customWeatherText}
                  onChange={(e) => setCustomWeatherText(e.target.value)}
                  placeholder="e.g. Heavy rain at 5PM - Bus departing 30m early"
                  className="w-full text-xs border border-slate-200 rounded-lg p-2 focus:outline-none focus:border-primary text-slate-700 bg-slate-50"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 bg-primary hover:bg-primary-hover text-white text-[11px] font-bold py-1.5 rounded-lg transition-colors shadow-sm"
                >
                  Set Warning
                </button>
                {weatherAlert && (
                  <button
                    type="button"
                    onClick={() => {
                      onSetWeatherAlert(null);
                      setCustomWeatherText('');
                    }}
                    className="border border-slate-200 hover:bg-slate-50 text-slate-600 text-[11px] font-bold py-1.5 px-3 rounded-lg transition-colors"
                  >
                    Clear
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Incident Feed */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5 space-y-4">
            <h3 className="font-bold text-xs text-slate-800 flex items-center gap-2 border-b pb-2 border-slate-50">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Real-Time Incident Stream
            </h3>

            <div className="space-y-3.5 max-h-48 overflow-y-auto pr-1">
              {incidents.length === 0 ? (
                <p className="text-[11px] text-slate-400 text-center py-4">No violations logged today.</p>
              ) : (
                incidents.map(inc => (
                  <div key={inc.id} className="border-l-2 border-amber-500 pl-3 space-y-1">
                    <div className="flex justify-between items-center text-[10px]">
                      <strong className="text-slate-800 capitalize">{inc.type.replace('_', ' ')}</strong>
                      <span className="text-slate-400 font-mono">{new Date(inc.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <p className="text-[10px] text-slate-500 leading-normal">
                      {inc.busNumber.split('(')[0]} clocked at {inc.speed} km/h. Report generated.
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>

      {/* Simulator Monitoring System Logs (Bottom console) */}
      <div className="bg-slate-950 text-emerald-400 p-5 rounded-2xl border border-slate-800 font-mono text-xs space-y-3 shadow-lg">
        <div className="flex justify-between items-center border-b pb-2 border-slate-800">
          <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">System Activity Logs</span>
          <span className="text-[10px] text-emerald-500 animate-pulse uppercase">● Active Simulator</span>
        </div>
        <div className="h-28 overflow-y-auto space-y-1 text-[10px] leading-relaxed select-text">
          {systemLog.map((log, index) => (
            <div key={index}>{log}</div>
          ))}
        </div>
      </div>
    </div>
  );
}
