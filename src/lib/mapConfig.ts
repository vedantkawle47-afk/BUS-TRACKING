import type { Bus } from '../mockData';
import { COLLEGE_LOCATION } from '../mockData';

export const ROUTE_COLORS = ['#0066FF', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899'] as const;

export const MAP_DEFAULT_CENTER = {
  lat: COLLEGE_LOCATION.lat,
  lng: COLLEGE_LOCATION.lng,
};

export const MAPLIBRE_STYLE = 'https://tiles.openfreemap.org/styles/liberty';

export function isGoogleMapsConfigured(): boolean {
  const key = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  return Boolean(key && key.length > 10 && !key.includes('your-'));
}

export function getGoogleMapsApiKey(): string {
  return import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? '';
}

export function getMapView(
  buses: Bus[],
  selectedBusId?: string | null
): { center: { lat: number; lng: number }; zoom: number } {
  if (selectedBusId) {
    const bus = buses.find((b) => b.id === selectedBusId);
    if (bus) {
      return { center: { lat: bus.latitude, lng: bus.longitude }, zoom: 14 };
    }
  }
  return { center: { ...MAP_DEFAULT_CENTER }, zoom: 12 };
}

export function getBusMarkerColor(bus: Bus, hasSos: boolean): string {
  if (hasSos) return '#EF4444';
  const pct = (bus.currentOccupancy / bus.capacity) * 100;
  if (pct >= 90) return '#EF4444';
  if (pct >= 70) return '#F59E0B';
  return '#0066FF';
}

export function getOccupancyBadgeColor(bus: Bus): string {
  const pct = (bus.currentOccupancy / bus.capacity) * 100;
  if (pct >= 90) return '#EF4444';
  if (pct >= 70) return '#F59E0B';
  return '#22C55E';
}
