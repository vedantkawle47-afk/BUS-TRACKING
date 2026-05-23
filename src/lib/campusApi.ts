import type { Bus, Route, CheckIn, SOSAlert, Rating, Notification, Incident } from '../mockData';
import { mockBuses, mockRoutes } from '../mockData';
import { getSupabase, isSupabaseConfigured } from './supabase';

type DbBus = {
  id: string;
  bus_number: string;
  driver_id: string | null;
  route_id: string | null;
  institution_id?: string | null;
  current_status: 'active' | 'idle' | 'maintenance';
  current_occupancy: number;
  capacity: number;
  latitude: number;
  longitude: number;
  heading: number;
  last_updated: string;
};

type DbRoute = {
  id: string;
  name: string;
  stops: { name: string; lat: number; lng: number; sequence: number }[];
};

function mapBusFromDb(row: DbBus, index: number): Bus {
  return {
    id: row.id,
    busNumber: row.bus_number,
    driverId: row.driver_id ?? `user-driver-${index + 1}`,
    routeId: row.route_id ?? `route-${index + 1}`,
    currentStatus: row.current_status,
    currentOccupancy: row.current_occupancy,
    capacity: row.capacity,
    latitude: row.latitude,
    longitude: row.longitude,
    heading: row.heading,
    lastUpdated: row.last_updated,
    routeProgress: 0.1 + index * 0.1,
    direction: 1,
    institutionId: row.institution_id ?? mockBuses.find((bus) => bus.id === row.id)?.institutionId ?? 'inst-1',
  };
}

function mapRouteFromDb(row: DbRoute): Route {
  return {
    id: row.id,
    name: row.name,
    stops: Array.isArray(row.stops) ? row.stops : [],
  };
}

export async function fetchBusesFromSupabase(): Promise<Bus[] | null> {
  const supabase = getSupabase();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from('buses')
    .select('*')
    .order('bus_number');

  if (error) {
    console.warn('[CampusTrack] Supabase buses fetch failed:', error.message);
    return null;
  }

  if (!data?.length) return null;
  return (data as DbBus[]).map((row, i) => mapBusFromDb(row, i));
}

export async function fetchRoutesFromSupabase(): Promise<Route[] | null> {
  const supabase = getSupabase();
  if (!supabase) return null;

  const { data, error } = await supabase.from('routes').select('*').order('name');

  if (error) {
    console.warn('[CampusTrack] Supabase routes fetch failed:', error.message);
    return null;
  }

  if (!data?.length) return null;
  return (data as DbRoute[]).map(mapRouteFromDb);
}

export async function updateBusPositionInSupabase(bus: Bus): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) return;

  const { error } = await supabase
    .from('buses')
    .update({
      latitude: bus.latitude,
      longitude: bus.longitude,
      heading: bus.heading,
      current_occupancy: bus.currentOccupancy,
      current_status: bus.currentStatus,
      last_updated: bus.lastUpdated,
    })
    .eq('id', bus.id);

  if (error) {
    console.warn('[CampusTrack] Bus position sync failed:', error.message);
  }
}

export async function insertCheckInToSupabase(checkIn: CheckIn): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) return false;

  const { error } = await supabase.from('check_ins').insert({
    id: checkIn.id,
    student_id: checkIn.studentId,
    trip_id: checkIn.tripId,
    bus_id: checkIn.busId,
    stop_name: checkIn.stopName,
    timestamp: checkIn.timestamp,
  });

  if (error) {
    console.warn('[CampusTrack] Check-in sync failed:', error.message);
    return false;
  }
  return true;
}

export async function insertSosToSupabase(alert: SOSAlert): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) return false;

  const { error } = await supabase.from('sos_alerts').insert({
    id: alert.id,
    student_id: alert.studentId,
    bus_id: alert.busId,
    latitude: alert.latitude,
    longitude: alert.longitude,
    status: alert.status,
    timestamp: alert.timestamp,
  });

  if (error) {
    console.warn('[CampusTrack] SOS sync failed:', error.message);
    return false;
  }
  return true;
}

export async function insertRatingToSupabase(rating: Rating): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) return false;

  const { error } = await supabase.from('ratings').insert({
    id: rating.id,
    student_id: rating.studentId,
    driver_id: rating.driverId,
    trip_id: rating.tripId,
    rating: rating.rating,
    comment: rating.comment,
    timestamp: rating.timestamp,
  });

  if (error) {
    console.warn('[CampusTrack] Rating sync failed:', error.message);
    return false;
  }
  return true;
}

export async function insertNotificationToSupabase(notif: Notification): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) return;

  const { error } = await supabase.from('notifications').insert({
    id: notif.id,
    user_id: notif.userId,
    title: notif.title,
    message: notif.message,
    type: notif.type,
    read: notif.read,
    timestamp: notif.timestamp,
  });

  if (error) {
    console.warn('[CampusTrack] Notification sync failed:', error.message);
  }
}

export async function insertIncidentToSupabase(incident: Incident): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) return;

  const { error } = await supabase.from('incidents').insert({
    id: incident.id,
    bus_id: incident.busId,
    type: incident.type,
    speed: incident.speed,
    latitude: incident.latitude,
    longitude: incident.longitude,
    timestamp: incident.timestamp,
  });

  if (error) {
    console.warn('[CampusTrack] Incident sync failed:', error.message);
  }
}

export async function resolveSosInSupabase(sosId: string): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) return;

  const { error } = await supabase
    .from('sos_alerts')
    .update({ status: 'resolved' })
    .eq('id', sosId);

  if (error) {
    console.warn('[CampusTrack] SOS resolve sync failed:', error.message);
  }
}

export function subscribeToBusUpdates(onUpdate: (buses: Bus[]) => void): (() => void) | null {
  const supabase = getSupabase();
  if (!supabase) return null;

  const channel = supabase
    .channel('buses-realtime')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'buses' },
      async () => {
        const buses = await fetchBusesFromSupabase();
        if (buses?.length) onUpdate(buses);
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

export async function fetchCheckInsFromSupabase(): Promise<CheckIn[] | null> {
  const supabase = getSupabase();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from('check_ins')
    .select('*')
    .order('timestamp', { ascending: false })
    .limit(100);

  if (error) {
    console.warn('[CampusTrack] check_ins fetch failed:', error.message);
    return null;
  }

  if (!data?.length) return [];

  return data.map((row: Record<string, string>) => ({
    id: row.id,
    studentId: row.student_id,
    studentName: row.student_name ?? 'Student',
    tripId: row.trip_id ?? '',
    busId: row.bus_id,
    busNumber: row.bus_number ?? row.bus_id,
    stopName: row.stop_name,
    timestamp: row.timestamp,
  }));
}

/** Push real GPS from a tracking device or admin form into Supabase `buses` table */
export async function updateRealBusGps(
  busId: string,
  latitude: number,
  longitude: number,
  heading?: number,
  speedKmh?: number
): Promise<{ ok: boolean; error?: string }> {
  const supabase = getSupabase();
  if (!supabase) return { ok: false, error: 'Supabase not configured' };

  const { error } = await supabase
    .from('buses')
    .update({
      latitude,
      longitude,
      heading: heading ?? 0,
      last_updated: new Date().toISOString(),
    })
    .eq('id', busId);

  if (error) return { ok: false, error: error.message };

  if (speedKmh != null) {
    const { error: logErr } = await supabase.from('bus_gps_logs').insert({
      bus_id: busId,
      latitude,
      longitude,
      heading: heading ?? 0,
      speed: speedKmh,
      recorded_at: new Date().toISOString(),
    });
    if (logErr) console.warn('[CampusTrack] bus_gps_logs:', logErr.message);
  }

  return { ok: true };
}

export async function loadInitialCampusData(): Promise<{
  buses: Bus[];
  routes: Route[];
  source: 'supabase' | 'mock';
}> {
  if (!isSupabaseConfigured()) {
    return { buses: mockBuses, routes: mockRoutes, source: 'mock' };
  }

  const [buses, routes] = await Promise.all([
    fetchBusesFromSupabase(),
    fetchRoutesFromSupabase(),
  ]);

  if (buses?.length && routes?.length) {
    return { buses, routes, source: 'supabase' };
  }

  return { buses: mockBuses, routes: mockRoutes, source: 'mock' };
}
