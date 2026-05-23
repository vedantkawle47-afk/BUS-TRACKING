import { useState, useMemo } from 'react';
import type { Bus, Route, Student, LateBusAlert, CheckIn, SOSAlert } from '../mockData';
import { mockUsers } from '../mockData';
import LateBusBanner from '../components/LateBusBanner';
import MapContainer from '../components/MapContainer';
import JourneyTimeline from '../components/JourneyTimeline';
import type { TimelineEvent } from '../components/JourneyTimeline';
import WeatherWidget from '../components/WeatherWidget';
import TrafficWidget from '../components/TrafficWidget';
import BusProgressGraph from '../components/BusProgressGraph';
import { ShieldAlert, AlertTriangle, CheckCircle, Phone } from 'lucide-react';

interface ParentDashboardProps {
  buses: Bus[];
  routes: Route[];
  students: Student[];
  parentId: string;
  checkIns: CheckIn[];
  sosAlerts: SOSAlert[];
  lateBusAlerts: LateBusAlert[];
}

export default function ParentDashboard({
  buses,
  routes,
  students,
  parentId,
  checkIns,
  sosAlerts,
  lateBusAlerts,
}: ParentDashboardProps) {
  const users = mockUsers;
  
  // Find kids for this parent
  const parentStudents = students.filter(s => s.parentId === parentId);
  const [selectedStudentId, setSelectedStudentId] = useState<string>(parentStudents[0]?.userId || '');

  // Get kid information
  const kidUser = users.find(u => u.id === selectedStudentId);
  const kidStudent = students.find(s => s.userId === selectedStudentId);

  // Find if child checked in today
  const kidCheckIn = useMemo(() => {
    return checkIns.find(c => c.studentId === selectedStudentId);
  }, [checkIns, selectedStudentId]);

  const kidBus = useMemo(() => {
    const trackedBusId = kidCheckIn?.busId ?? kidStudent?.busId;
    return trackedBusId ? buses.find(b => b.id === trackedBusId) ?? null : null;
  }, [kidCheckIn, kidStudent, buses]);

  // Construct journey timeline dynamically
  const timelineEvents = useMemo((): TimelineEvent[] => {
    const events: TimelineEvent[] = [];

    // 1. Initial info
    events.push({
      id: 'evt-morning',
      time: '07:15 AM',
      title: 'Morning Schedule Prepared',
      description: `Bus routes generated. Assigned stop for ${kidUser?.name || 'child'} is ${kidStudent?.currentStop || 'default stop'}.`,
      type: 'info',
      icon: 'clock'
    });

    // 2. Check-in event
    if (kidCheckIn && kidBus) {
      events.push({
        id: kidCheckIn.id,
        time: new Date(kidCheckIn.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        title: 'Boarded Bus Safely',
        description: `Successfully boarded ${kidBus.busNumber.split('(')[0]} at ${kidCheckIn.stopName} stop.`,
        type: 'safe',
        icon: 'mapPin'
      });

      // 3. Geofence arrival
      if (kidBus.routeProgress >= 1.0) {
        events.push({
          id: `evt-arrival-${kidBus.id}`,
          time: new Date(kidBus.lastUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          title: 'Arrived at College',
          description: `Bus entered the geofenced YCCE Campus. Attendance marked digitally.`,
          type: 'safe',
          icon: 'reward'
        });
      }

      // 4. Return journey boarding (simulated if progress goes down)
      if (kidBus.direction === -1) {
        events.push({
          id: `evt-return-${kidBus.id}`,
          time: '05:15 PM',
          title: 'Return Bus Boarded',
          description: `Successfully boarded return bus at college terminal. Heading back.`,
          type: 'safe',
          icon: 'clock'
        });
        
        if (kidBus.routeProgress <= 0.05) {
          events.push({
            id: `evt-home-${kidBus.id}`,
            time: new Date(kidBus.lastUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            title: 'Arrived at Home Stop',
            description: `Bus reached the boarding stop. Journey complete.`,
            type: 'safe',
            icon: 'mapPin'
          });
        }
      }
    }

    // 5. Active SOS events
    const activeSOS = sosAlerts.find(sos => sos.studentId === selectedStudentId && sos.status === 'active');
    if (activeSOS) {
      events.unshift({
        id: activeSOS.id,
        time: new Date(activeSOS.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        title: '🚨 EMERGENCY PANIC ACTIVE',
        description: `SOS panic button pressed on ${activeSOS.busNumber}. College admin and emergency contacts notified.`,
        type: 'alert',
        icon: 'alert'
      });
    }

    return events.reverse(); // Newest first
  }, [kidUser, kidStudent, kidCheckIn, kidBus, sosAlerts, selectedStudentId]);

  // Late alarm simulation
  const isBusLate = kidBus && kidBus.routeProgress < 0.8 && new Date().getHours() >= 9; // Simulated delay logic

  const parentUser = users.find((u) => u.id === parentId);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 text-slate-800">
      <LateBusBanner alerts={lateBusAlerts} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <WeatherWidget />
        <TrafficWidget routes={routes} buses={buses} />
      </div>

      {kidCheckIn ? (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex gap-3 items-center">
          <CheckCircle className="w-8 h-8 text-emerald-600 shrink-0" />
          <div className="text-sm">
            <strong className="text-emerald-900">{kidUser?.name} boarded via QR today</strong>
            <p className="text-emerald-700 text-xs m-0 mt-0.5">
              {kidCheckIn.busNumber} at {kidCheckIn.stopName} |{' '}
              {new Date(kidCheckIn.timestamp).toLocaleTimeString()}
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-800">
          {kidUser?.name} has not scanned bus QR yet today. Ask them to use <strong>Student - Scan Bus QR</strong>.
        </div>
      )}

      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border border-slate-800">
        <div className="space-y-1">
          <span className="text-[10px] text-primary font-bold uppercase tracking-widest">Parent Portal</span>
          <h2 className="text-xl font-bold font-heading m-0 text-white">{parentUser?.name ?? 'Parent'}</h2>
          <p className="text-xs text-slate-400">Monitoring real-time safety, geofencing, and arrival logs.</p>
        </div>

        {/* Child Selector */}
        {parentStudents.length > 1 && (
          <div className="flex items-center gap-2 bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-700">
            <span className="text-[10px] text-slate-400 font-bold uppercase">Child:</span>
            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="bg-transparent text-xs text-white focus:outline-none font-bold"
            >
              {parentStudents.map(student => {
                const u = users.find(usr => usr.id === student.userId);
                return (
                  <option key={student.userId} value={student.userId} className="bg-slate-800 text-slate-200">
                    {u?.name || 'Student'}
                  </option>
                );
              })}
            </select>
          </div>
        )}
      </div>

      {/* SOS Alert Panel if Active */}
      {sosAlerts.some(sos => sos.studentId === selectedStudentId && sos.status === 'active') && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex gap-4 items-start animate-pulse">
          <div className="p-3 bg-red-100 text-red-600 rounded-xl shrink-0 shadow-sm">
            <ShieldAlert className="w-6 h-6 animate-bounce" />
          </div>
          <div className="space-y-1 text-xs text-red-700">
            <h4 className="font-extrabold uppercase text-sm tracking-wider">🚨 Emergency SOS Active</h4>
            <p className="leading-relaxed">
              Your child, <strong>{kidUser?.name}</strong>, has triggered the panic button on <strong>{kidBus?.busNumber || 'their bus'}</strong>. College management is responding. Emergency rescue dispatcher: <strong>+91 98230 12345</strong>.
            </p>
          </div>
        </div>
      )}

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Map & Delays Panel */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Geofence and Late Alarms */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex items-start gap-3">
              <div className="p-2.5 bg-indigo-50 border border-indigo-100 text-primary rounded-xl shrink-0">
                <CheckCircle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-slate-800">Geofence Arrivals</h4>
                <p className="text-[11px] text-slate-500 leading-normal">
                  {kidBus && kidBus.routeProgress >= 1.0
                    ? `${kidUser?.name} safely reached college campus at 08:42 AM.`
                    : `${kidUser?.name}'s assigned bus is being tracked. Arrival notifications will fire when entering the college circle.`}
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex items-start gap-3">
              <div className="p-2.5 bg-amber-50 border border-amber-100 text-amber-600 rounded-xl shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-slate-800">Bus Delay Watch</h4>
                <p className="text-[11px] text-slate-500 leading-normal">
                  {isBusLate 
                    ? `Warning: Bus ${kidBus?.id.replace('bus-', '')} is running 12 mins late due to Pune peak traffic.`
                    : `No delay warnings active. Buses are performing on time (current delay < 5 mins).`}
                </p>
              </div>
            </div>
          </div>

          {/* Child's Bus Map */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-sm text-slate-800 leading-none">
                  {kidBus ? `Tracking Child's Bus: ${kidBus.busNumber.split('(')[0]}` : 'Waiting for Assigned Bus...'}
                </h3>
                <span className="text-[10px] text-slate-400">Map zooms to your child's vehicle coordinates</span>
              </div>
            </div>
            
            <MapContainer
              buses={buses}
              routes={routes}
              selectedBusId={kidBus?.id || null}
              sosAlerts={sosAlerts}
            />
          </div>
        </div>

        {/* Timeline Log & Quick Actions */}
        <div className="space-y-6">
          
          {/* Journey Timeline */}
          <JourneyTimeline
            events={timelineEvents}
            studentName={kidUser?.name || 'Child'}
          />

          {kidBus && routes.find((r) => r.id === kidBus.routeId) && (
            <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6 space-y-4">
              <h3 className="font-bold text-xs text-slate-800 border-b pb-3 border-slate-100">Child Bus Route Graph</h3>
              <BusProgressGraph bus={kidBus} route={routes.find((r) => r.id === kidBus.routeId)!} />
            </div>
          )}

          {/* Emergency contacts card */}
          <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6 space-y-4">
            <h3 className="font-bold text-xs text-slate-800 flex items-center gap-2 border-b pb-3 border-slate-100">
              <Phone className="w-4 h-4 text-primary" />
              Helpline Contacts
            </h3>
            
            <div className="space-y-3.5 text-xs text-slate-600">
              <div className="flex justify-between border-b pb-2 border-slate-50">
                <span>College Admin Hotline:</span>
                <strong className="text-slate-800 font-mono">+91 98230 12345</strong>
              </div>
              <div className="flex justify-between border-b pb-2 border-slate-50">
                <span>Bus Driver ({kidBus ? 'Ramesh' : 'Ramesh'}):</span>
                <strong className="text-slate-800 font-mono">+91 88881 11111</strong>
              </div>
              <div className="flex justify-between">
                <span>Pune Police Helpdesk:</span>
                <strong className="text-slate-800 font-mono">112</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
