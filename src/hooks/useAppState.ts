/* eslint-disable react-hooks/set-state-in-effect, react-hooks/immutability, react-hooks/exhaustive-deps */
import { useState, useEffect, useCallback, useRef } from 'react';
import type {
  Bus,
  Route,
  Student,
  Driver,
  Notification,
  Incident,
  CheckIn,
  Rating,
  SOSAlert,
  BusConditionReport,
  BusConditionCategory,
  LateBusAlert,
  DemandPrediction,
} from '../mockData';
import { computeDemandPredictions } from '../lib/demandAi';
import type { AppRole } from '../lib/auth';
import {
  mockRoutes,
  mockUsers,
  mockStudents,
  mockDrivers,
  mockBuses,
  mockNotifications,
  mockIncidents,
  COLLEGE_LOCATION
} from '../mockData';
import {
  loadInitialCampusData,
  subscribeToBusUpdates,
  fetchCheckInsFromSupabase,
  updateBusPositionInSupabase,
  updateRealBusGps,
  insertCheckInToSupabase,
  insertSosToSupabase,
  insertRatingToSupabase,
  insertNotificationToSupabase,
  insertIncidentToSupabase,
  resolveSosInSupabase,
} from '../lib/campusApi';
import { isSupabaseConfigured } from '../lib/supabase';
import { loadCheckInsLocal, saveCheckInsLocal, loadConditionsLocal, saveConditionsLocal } from '../lib/localStore';

// Helper to interpolate between two coordinates
function interpolateCoordinates(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
  fraction: number
) {
  const lat = lat1 + (lat2 - lat1) * fraction;
  const lng = lng1 + (lng2 - lng1) * fraction;
  return { lat, lng };
}

// Calculate angle between two points for heading
function calculateHeading(lat1: number, lng1: number, lat2: number, lng2: number) {
  const dy = lat2 - lat1;
  const dx = lng2 - lng1;
  let angle = Math.atan2(dx, dy) * (180 / Math.PI);
  if (angle < 0) angle += 360;
  return angle;
}

const BUS_SCHEDULED_TIMES: Record<string, string> = {
  'bus-1': '07:15 AM',
  'bus-2': '07:05 AM',
  'bus-3': '07:20 AM',
  'bus-4': '07:10 AM',
  'bus-5': '07:25 AM',
};

const INITIAL_DELAYS: Record<string, number> = {
  'bus-1': 4,
  'bus-2': 14,
  'bus-3': 3,
  'bus-4': 6,
  'bus-5': 11,
};

export function useAppState(authUserId?: string | null, authRole?: AppRole | null) {
  const [currentRole, setCurrentRole] = useState<'student' | 'parent' | 'admin' | 'driver'>(
    authRole ?? 'admin'
  );
  
  // Core Entities
  const [buses, setBuses] = useState<Bus[]>(mockBuses);
  const [routes, setRoutes] = useState<Route[]>(mockRoutes);
  const [dataSource, setDataSource] = useState<'mock' | 'supabase'>('mock');
  const [backendReady, setBackendReady] = useState(false);
  const routesRef = useRef<Route[]>(mockRoutes);
  const checkInsRef = useRef<CheckIn[]>([]);
  const studentsRef = useRef<Student[]>(mockStudents);

  const [students, setStudents] = useState<Student[]>(mockStudents);
  const [drivers, setDrivers] = useState<Driver[]>(mockDrivers);
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);
  const [incidents, setIncidents] = useState<Incident[]>(mockIncidents);
  const [checkIns, setCheckIns] = useState<CheckIn[]>(() => loadCheckInsLocal());
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [sosAlerts, setSosAlerts] = useState<SOSAlert[]>([]);
  const [busConditionReports, setBusConditionReports] = useState<BusConditionReport[]>(() =>
    loadConditionsLocal()
  );
  const [lateBusAlerts, setLateBusAlerts] = useState<LateBusAlert[]>([]);
  const [demandPredictions, setDemandPredictions] = useState<DemandPrediction[]>([]);
  const [busDelays, setBusDelays] = useState<Record<string, number>>(INITIAL_DELAYS);
  const lateNotifiedRef = useRef<Set<string>>(new Set());
  
  // Settings & Modes
  const [examDayMode, setExamDayMode] = useState<boolean>(false);
  const [weatherAlert, setWeatherAlert] = useState<string | null>(null);
  const [systemLog, setSystemLog] = useState<string[]>(["CampusTrack monitoring system initialized."]);

  // Current active selections for demo simulation
  const [activeStudentId, setActiveStudentId] = useState<string>("user-student-1");

  useEffect(() => {
    if (authUserId && authRole === 'student') {
      setActiveStudentId(authUserId);
      setCurrentRole('student');
    } else if (authRole === 'parent') {
      setCurrentRole('parent');
    } else if (authRole === 'admin') {
      setCurrentRole('admin');
    }
  }, [authUserId, authRole]);

  useEffect(() => {
    routesRef.current = routes;
  }, [routes]);

  useEffect(() => {
    checkInsRef.current = checkIns;
  }, [checkIns]);

  useEffect(() => {
    studentsRef.current = students;
  }, [students]);

  // Load Supabase fleet data on startup
  useEffect(() => {
    let unsubscribe: (() => void) | null = null;

    loadInitialCampusData().then(async ({ buses: loadedBuses, routes: loadedRoutes, source }) => {
      setBuses(loadedBuses);
      setRoutes(loadedRoutes);
      setDataSource(source);
      setBackendReady(true);

      const remoteCheckIns = await fetchCheckInsFromSupabase();
      const local = loadCheckInsLocal();
      if (remoteCheckIns?.length) {
        setCheckIns(remoteCheckIns);
        saveCheckInsLocal(remoteCheckIns);
      } else if (local.length) {
        setCheckIns(local);
      }
      const label = source === 'supabase' ? 'Supabase' : 'local demo';
      setSystemLog((prev) => [
        `[${new Date().toLocaleTimeString()}] Backend connected (${label}).`,
        ...prev,
      ].slice(0, 50));

      if (source === 'supabase') {
        unsubscribe = subscribeToBusUpdates((remoteBuses) => {
          setBuses((prev) =>
            prev.map((local) => {
              const remote = remoteBuses.find((b) => b.id === local.id);
              if (!remote) return local;
              return {
                ...local,
                latitude: remote.latitude,
                longitude: remote.longitude,
                heading: remote.heading,
                currentOccupancy: remote.currentOccupancy,
                currentStatus: remote.currentStatus,
                lastUpdated: remote.lastUpdated,
              };
            })
          );
        });
      }
    });

    return () => unsubscribe?.();
  }, []);

  // Demand prediction AI (recomputes on fleet / exam mode changes)
  useEffect(() => {
    setDemandPredictions(computeDemandPredictions(buses, routes, examDayMode));
  }, [buses, routes, examDayMode]);

  // Slowly vary delays for demo realism
  useEffect(() => {
    const t = setInterval(() => {
      setBusDelays((prev) => {
        const next = { ...prev };
        Object.keys(next).forEach((id) => {
          const delta = Math.random() > 0.6 ? (Math.random() > 0.5 ? 1 : -1) : 0;
          next[id] = Math.max(0, Math.min(25, (next[id] ?? 0) + delta));
        });
        return next;
      });
    }, 45000);
    return () => clearInterval(t);
  }, []);

  // Add system log helper
  const addLog = useCallback((msg: string) => {
    setSystemLog(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev].slice(0, 50));
  }, []);

  useEffect(() => {
    const alerts: LateBusAlert[] = [];
    buses.forEach((bus) => {
      const delay = busDelays[bus.id] ?? 0;
      if (delay < 10 || bus.currentStatus !== 'active') return;
      const route = routes.find((r) => r.id === bus.routeId);
      alerts.push({
        id: `late-${bus.id}`,
        busId: bus.id,
        busNumber: bus.busNumber,
        routeName: route?.name.split(':')[0] ?? 'Route',
        delayMinutes: delay,
        scheduledTime: BUS_SCHEDULED_TIMES[bus.id] ?? '07:00 AM',
        reason: delay >= 15 ? 'Heavy traffic on main corridor' : 'Minor delay at boarding stops',
        timestamp: new Date().toISOString(),
      });

      if (!lateNotifiedRef.current.has(bus.id)) {
        lateNotifiedRef.current.add(bus.id);
        const msg = `${bus.busNumber.split('(')[0].trim()} is running ${delay} minutes late today.`;
        studentsRef.current.forEach((student) => {
          setNotifications((prev) => [
            {
              id: `notif-late-${bus.id}-${student.userId}`,
              userId: student.parentId,
              title: '⏱️ Bus Running Late',
              message: msg,
              type: 'delay',
              read: false,
              timestamp: new Date().toISOString(),
            },
            ...prev,
          ]);
        });
        setNotifications((prev) => [
          {
            id: `notif-late-admin-${bus.id}`,
            userId: 'user-admin-1',
            title: `Late Bus: ${bus.busNumber.split('(')[0].trim()}`,
            message: msg,
            type: 'delay',
            read: false,
            timestamp: new Date().toISOString(),
          },
          ...prev,
        ]);
        addLog(`Late alert: ${bus.busNumber} delayed ${delay} min.`);
      }
    });
    setLateBusAlerts(alerts);
  }, [busDelays, buses, routes, addLog]);

  // Get active student details
  const getActiveStudentDetails = useCallback(() => {
    const student = students.find(s => s.userId === activeStudentId);
    const user = mockUsers.find(u => u.id === activeStudentId);
    return { student, user };
  }, [students, activeStudentId]);

  // Switch role and clear temporary state if needed
  const switchRole = useCallback((role: 'student' | 'parent' | 'admin' | 'driver') => {
    setCurrentRole(role);
    addLog(`Switched view to: ${role.toUpperCase()}`);
  }, [addLog]);

  // Simulated GPS movement loop for buses
  useEffect(() => {
    const interval = setInterval(() => {
      setBuses(prevBuses =>
        prevBuses.map(bus => {
          if (bus.currentStatus !== 'active') return bus;

          const route = routesRef.current.find(r => r.id === bus.routeId);
          if (!route || route.stops.length < 2) return bus;

          // Increment/decrement progress along route
          const speedFactor = 0.015; // Speed of simulation
          let nextProgress = bus.routeProgress + speedFactor * bus.direction;
          let nextDirection = bus.direction;

          if (nextProgress >= 1.0) {
            nextProgress = 1.0;
            nextDirection = -1; // Reverse direction back home
            addLog(`${bus.busNumber} reached destination: College Campus. Switched route direction.`);
            
            // Auto check-out students who reached college
            // (In a real system, detected via college geofence)
            triggerArrivalNotification(bus.id, true, bus.busNumber);
          } else if (nextProgress <= 0.0) {
            nextProgress = 0.0;
            nextDirection = 1; // Reverse direction back to college
            addLog(`${bus.busNumber} completed return route. Switched route direction.`);
            triggerArrivalNotification(bus.id, false, bus.busNumber);
          }

          // Interpolate coordinate based on stops list
          const totalStops = route.stops.length;
          const segmentIndex = Math.min(
            Math.floor(nextProgress * (totalStops - 1)),
            totalStops - 2
          );

          const startStop = route.stops[segmentIndex];
          const endStop = route.stops[segmentIndex + 1];

          // Fraction within this specific segment
          const segmentProgress = (nextProgress * (totalStops - 1)) - segmentIndex;
          const { lat, lng } = interpolateCoordinates(
            startStop.lat,
            startStop.lng,
            endStop.lat,
            endStop.lng,
            segmentProgress
          );

          // Calculate heading angle
          const heading = calculateHeading(bus.latitude, bus.longitude, lat, lng);

          // Occasional random incident generator (harsh braking, overspeeding)
          if (Math.random() < 0.01) {
            triggerRandomIncident(bus);
          }

          const updated: Bus = {
            ...bus,
            latitude: lat,
            longitude: lng,
            heading: heading || bus.heading,
            routeProgress: nextProgress,
            direction: nextDirection,
            lastUpdated: new Date().toISOString()
          };

          if (dataSource === 'supabase') {
            void updateBusPositionInSupabase(updated);
          }

          return updated;
        })
      );
    }, 3000); // Ticks every 3s

    return () => clearInterval(interval);
  }, [addLog, dataSource]);

  // Helper to trigger geofence arrival notification
  const triggerArrivalNotification = (busId: string, isCollege: boolean, busNumber: string) => {
    const dest = isCollege ? "College Campus" : "Starting Terminal";
    
    studentsRef.current.forEach(student => {
      const isCheckedIn = checkInsRef.current.some(c => c.studentId === student.userId && c.busId === busId);
      if (isCheckedIn) {
        const parentId = student.parentId;
        const studentUser = mockUsers.find(u => u.id === student.userId);
        
        const newNotif: Notification = {
          id: `notif-${Date.now()}-${student.userId}`,
          userId: parentId,
          title: "Safe Arrival Geofence",
          message: `${studentUser?.name || 'Your child'} has reached ${dest} on ${busNumber}.`,
          type: "check_in",
          read: false,
          timestamp: new Date().toISOString()
        };

        setNotifications(prev => [newNotif, ...prev]);
        addLog(`Geofence: Parent notification sent for ${studentUser?.name} reaching ${dest}.`);
      }
    });
  };

  // Helper to trigger a random driving incident (for demo/dashboard)
  const triggerRandomIncident = (bus: Bus) => {
    const types: Incident['type'][] = ['harsh_brake', 'sudden_stop', 'overspeeding'];
    const chosenType = types[Math.floor(Math.random() * types.length)];
    const speed = chosenType === 'overspeeding' ? 72.5 : 35.8;

    const newIncident: Incident = {
      id: `inc-${Date.now()}`,
      busId: bus.id,
      busNumber: bus.busNumber,
      type: chosenType,
      speed,
      latitude: bus.latitude,
      longitude: bus.longitude,
      timestamp: new Date().toISOString()
    };

    setIncidents(prev => [newIncident, ...prev]);
    void insertIncidentToSupabase(newIncident);
    addLog(`Incident: ${bus.busNumber} flagged for ${chosenType.replace('_', ' ')} at speed ${speed} km/h.`);

    // Deduct driver safety points
    setDrivers(prevDrivers =>
      prevDrivers.map(d => {
        if (d.userId === bus.driverId) {
          const deduction = chosenType === 'harsh_brake' ? 5 : 8;
          return {
            ...d,
            safetyScore: Math.max(0, d.safetyScore - deduction),
            complaintsCount: d.complaintsCount + 1
          };
        }
        return d;
      })
    );

    // Alert Admin
    const newNotif: Notification = {
      id: `notif-${Date.now()}-admin`,
      userId: "user-admin-1",
      title: `Critical Alert: ${chosenType.toUpperCase().replace('_', ' ')}`,
      message: `${bus.busNumber} flagged. Speed: ${speed} km/h. Location logged.`,
      type: "sos",
      read: false,
      timestamp: new Date().toISOString()
    };
    setNotifications(prev => [newNotif, ...prev]);
    void insertNotificationToSupabase(newNotif);
  };

  const reportBusCondition = useCallback(
    (
      busId: string,
      category: BusConditionCategory,
      description: string,
      studentId: string,
      studentName: string,
      photoUrl?: string
    ) => {
      const bus = buses.find((b) => b.id === busId);
      if (!bus) return false;

      const report: BusConditionReport = {
        id: `cond-${Date.now()}`,
        busId,
        busNumber: bus.busNumber,
        studentId,
        studentName,
        category,
        description,
        status: 'open',
        timestamp: new Date().toISOString(),
        photoUrl,
      };

      setBusConditionReports((prev) => {
      const next = [report, ...prev];
      saveConditionsLocal(next);
      return next;
    });
      addLog(`Maintenance: ${studentName} reported ${category} on ${bus.busNumber}.`);

      const adminNotif: Notification = {
        id: `notif-cond-${Date.now()}`,
        userId: 'user-admin-1',
        title: 'Bus Condition Report',
        message: `${studentName}: ${category} - "${description}" on ${bus.busNumber}${photoUrl ? ' (photo attached)' : ''}`,
        type: 'system',
        read: false,
        timestamp: new Date().toISOString(),
      };
      setNotifications((prev) => [adminNotif, ...prev]);
      void insertNotificationToSupabase(adminNotif);
      return true;
    },
    [buses, addLog]
  );

  const resolveBusCondition = useCallback((reportId: string) => {
    setBusConditionReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, status: 'resolved' as const } : r))
    );
    addLog(`Maintenance ticket ${reportId} marked resolved.`);
  }, [addLog]);

  // 1. Student Check-in Action (QR camera identifies logged-in student)
  const checkInStudent = useCallback((busId: string, stopName: string, overrideStudentId?: string) => {
    const bus = buses.find(b => b.id === busId);
    if (!bus) return false;

    const sid = overrideStudentId ?? activeStudentId;
    const student = students.find(s => s.userId === sid);
    const user = mockUsers.find(u => u.id === sid);
    if (!student || !user) return false;

    // Check if already checked in to this bus
    const alreadyCheckedIn = checkIns.some(c => c.studentId === student.userId && c.busId === busId);
    if (alreadyCheckedIn) {
      addLog(`Student ${user.name} is already checked in to ${bus.busNumber}.`);
      return true;
    }

    const newCheckIn: CheckIn = {
      id: `check-${Date.now()}`,
      studentId: student.userId,
      studentName: user.name,
      tripId: `trip-${busId}`,
      busId: bus.id,
      busNumber: bus.busNumber,
      stopName,
      timestamp: new Date().toISOString()
    };

    setCheckIns(prev => {
      const next = [newCheckIn, ...prev];
      saveCheckInsLocal(next);
      return next;
    });
    void insertCheckInToSupabase(newCheckIn);

    // Update student's stop
    setStudents(prev =>
      prev.map(s => (s.userId === student.userId ? { ...s, currentStop: stopName, rewardsPoints: s.rewardsPoints + 15 } : s))
    );

    // Increase bus occupancy
    setBuses(prev =>
      prev.map(b => (b.id === busId ? { ...b, currentOccupancy: Math.min(b.capacity, b.currentOccupancy + 1) } : b))
    );

    addLog(`Student ${user.name} checked in on ${bus.busNumber} at ${stopName}.`);

    // Create notifications for parent
    const parentNotif: Notification = {
      id: `notif-${Date.now()}-parent`,
      userId: student.parentId,
      title: "Boarding Notification",
      message: `${user.name} boarded ${bus.busNumber} at ${stopName} at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`,
      type: "check_in",
      read: false,
      timestamp: new Date().toISOString()
    };
    
    // Create notifications for admin
    const adminNotif: Notification = {
      id: `notif-${Date.now()}-admin-check`,
      userId: "user-admin-1",
      title: "Student Boarded",
      message: `${user.name} boarded ${bus.busNumber} at ${stopName}.`,
      type: "check_in",
      read: false,
      timestamp: new Date().toISOString()
    };

    setNotifications(prev => [parentNotif, adminNotif, ...prev]);
    void insertNotificationToSupabase(parentNotif);
    void insertNotificationToSupabase(adminNotif);
    return true;
  }, [buses, checkIns, activeStudentId, students, addLog]);

  // 2. SOS Alert Trigger
  const triggerSOS = useCallback((busId: string) => {
    const bus = buses.find(b => b.id === busId);
    const { student, user } = getActiveStudentDetails();
    if (!student || !user) return;

    const newSOS: SOSAlert = {
      id: `sos-${Date.now()}`,
      studentId: student.userId,
      studentName: user.name,
      studentPhone: user.phone,
      busId: bus?.id || "unknown",
      busNumber: bus?.busNumber || "Unknown Bus",
      latitude: bus?.latitude || COLLEGE_LOCATION.lat,
      longitude: bus?.longitude || COLLEGE_LOCATION.lng,
      status: 'active',
      timestamp: new Date().toISOString()
    };

    setSosAlerts(prev => [newSOS, ...prev]);
    void insertSosToSupabase(newSOS);
    addLog(`EMERGENCY: SOS panic button pressed by student ${user.name} on ${newSOS.busNumber}!`);

    // Alert Parents and Admin
    const parentNotif: Notification = {
      id: `notif-${Date.now()}-sos-parent`,
      userId: student.parentId,
      title: "⚠️ EMERGENCY SOS ALERT",
      message: `${user.name} pressed the Panic Button on ${newSOS.busNumber}. Emergency services notified. Live location tracking enabled.`,
      type: "sos",
      read: false,
      timestamp: new Date().toISOString()
    };

    const adminNotif: Notification = {
      id: `notif-${Date.now()}-sos-admin`,
      userId: "user-admin-1",
      title: `🚨 EMERGENCY SOS: ${user.name.toUpperCase()}`,
      message: `Student ${user.name} has triggered an SOS alert from ${newSOS.busNumber}. Coordinates: ${newSOS.latitude.toFixed(4)}, ${newSOS.longitude.toFixed(4)}.`,
      type: "sos",
      read: false,
      timestamp: new Date().toISOString()
    };

    setNotifications(prev => [parentNotif, adminNotif, ...prev]);
    void insertNotificationToSupabase(parentNotif);
    void insertNotificationToSupabase(adminNotif);
  }, [buses, getActiveStudentDetails, addLog]);

  // 3. Resolve SOS Alert
  const resolveSOS = useCallback((sosId: string) => {
    setSosAlerts(prev =>
      prev.map(s => (s.id === sosId ? { ...s, status: 'resolved' } : s))
    );
    void resolveSosInSupabase(sosId);
    const alert = sosAlerts.find(s => s.id === sosId);
    addLog(`SOS Alert ${sosId} resolved by admin.`);

    if (alert) {
      const student = students.find(s => s.userId === alert.studentId);
      if (student) {
        const notif: Notification = {
          id: `notif-${Date.now()}-sos-resolve`,
          userId: student.parentId,
          title: "SOS Alert Resolved",
          message: `The emergency SOS alert triggered by ${alert.studentName} has been resolved and closed by administrative staff.`,
          type: "system",
          read: false,
          timestamp: new Date().toISOString()
        };
        setNotifications(prev => [notif, ...prev]);
      }
    }
  }, [sosAlerts, students, addLog]);

  // 4. Rate Driver
  const submitDriverRating = useCallback((driverId: string, rating: 'smooth' | 'aggressive' | 'dangerous', comment: string) => {
    const { student, user } = getActiveStudentDetails();
    if (!student || !user) return;

    const driverUser = mockUsers.find(u => u.id === driverId);

    const newRating: Rating = {
      id: `rate-${Date.now()}`,
      studentId: student.userId,
      studentName: user.name,
      driverId,
      driverName: driverUser?.name || 'Driver',
      tripId: `trip-${driverId}-${Date.now()}`,
      rating,
      comment,
      timestamp: new Date().toISOString()
    };

    setRatings(prev => [newRating, ...prev]);
    void insertRatingToSupabase(newRating);

    // Recalculate driver metrics
    setDrivers(prevDrivers =>
      prevDrivers.map(d => {
        if (d.userId === driverId) {
          const scoreMap = { smooth: 100, aggressive: 50, dangerous: 0 };
          const numericRating = scoreMap[rating];
          const updatedRatings = [...d.recentRatings, numericRating === 100 ? 3 : numericRating === 50 ? 2 : 1];
          
          // Weighted moving average score
          const totalPoints = updatedRatings.reduce((sum, r) => sum + (r === 3 ? 100 : r === 2 ? 60 : 20), 0);
          const newScore = Math.round(totalPoints / updatedRatings.length);

          const complaints = rating === 'dangerous' ? d.complaintsCount + 1 : d.complaintsCount;

          return {
            ...d,
            safetyScore: newScore,
            recentRatings: updatedRatings,
            complaintsCount: complaints
          };
        }
        return d;
      })
    );

    addLog(`Driver Rating: ${user.name} rated driver ${driverUser?.name || 'Driver'} as ${rating.toUpperCase()}.`);

    // If same driver gets a dangerous rating, send alert notification to admin
    if (rating === 'dangerous') {
      const adminNotif: Notification = {
        id: `notif-${Date.now()}-admin-warn`,
        userId: "user-admin-1",
        title: "⚠️ Aggressive Driver Flagged",
        message: `Driver ${driverUser?.name} rated DANGEROUS by student ${user.name}. Comment: "${comment}"`,
        type: "sos",
        read: false,
        timestamp: new Date().toISOString()
      };
      setNotifications(prev => [adminNotif, ...prev]);
    }
  }, [drivers, getActiveStudentDetails, addLog]);

  // 5. Toggle Exam Day Smart Mode
  const toggleExamDayMode = useCallback(() => {
    setExamDayMode(prev => {
      const next = !prev;
      addLog(`Exam Day Smart Mode ${next ? 'ACTIVATED' : 'DEACTIVATED'}.`);
      
      // Notify students
      students.forEach(student => {
        const notif: Notification = {
          id: `notif-${Date.now()}-${student.userId}-exam`,
          userId: student.userId,
          title: next ? "⏰ Exam Day Schedule Active" : "Regular Schedule Active",
          message: next 
            ? "Tomorrow is an exam day. Buses will depart 30 minutes EARLIER than regular schedule." 
            : "College has reverted to regular bus schedule timings.",
          type: "exam",
          read: false,
          timestamp: new Date().toISOString()
        };
        setNotifications(prevNotifs => [notif, ...prevNotifs]);
      });

      return next;
    });
  }, [students, addLog]);

  // 6. Set Weather Alerts
  const setSystemWeatherAlert = useCallback((alertText: string | null) => {
    setWeatherAlert(alertText);
    if (alertText) {
      addLog(`Weather Alert Issued: ${alertText}`);
      // Notify all users
      mockUsers.forEach(user => {
        const notif: Notification = {
          id: `notif-${Date.now()}-${user.id}-weather`,
          userId: user.id,
          title: "🌧️ Weather Warning",
          message: `${alertText}. Plan departures accordingly.`,
          type: "weather",
          read: false,
          timestamp: new Date().toISOString()
        };
        setNotifications(prev => [notif, ...prev]);
      });
    } else {
      addLog("Weather alert cleared.");
    }
  }, [addLog]);

  // Read notification
  const markNotificationAsRead = useCallback((notifId: string) => {
    setNotifications(prev =>
      prev.map(n => (n.id === notifId ? { ...n, read: true } : n))
    );
  }, []);

  return {
    currentRole,
    switchRole,
    buses,
    routes,
    students,
    dataSource,
    backendReady,
    supabaseConfigured: isSupabaseConfigured(),
    drivers,
    notifications,
    incidents,
    checkIns,
    ratings,
    sosAlerts,
    examDayMode,
    weatherAlert,
    systemLog,
    activeStudentId,
    setActiveStudentId,
    getActiveStudentDetails,
    checkInStudent,
    triggerSOS,
    resolveSOS,
    submitDriverRating,
    toggleExamDayMode,
    setSystemWeatherAlert,
    markNotificationAsRead,
    addLog,
    busConditionReports,
    lateBusAlerts,
    demandPredictions,
    busDelays,
    reportBusCondition,
    resolveBusCondition,
    updateRealBusGps: useCallback(
      (busId: string, lat: number, lng: number, heading: number) => {
        setBuses((prev) =>
          prev.map((b) =>
            b.id === busId
              ? {
                  ...b,
                  latitude: lat,
                  longitude: lng,
                  heading,
                  lastUpdated: new Date().toISOString(),
                }
              : b
          )
        );
        void updateRealBusGps(busId, lat, lng, heading);
        addLog(`Real GPS updated for bus ${busId}: ${lat}, ${lng}`);
      },
      [addLog]
    ),
  };
}
