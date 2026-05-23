import type { Bus, Route, SOSAlert } from '../mockData';
import { isGoogleMapsConfigured, getGoogleMapsApiKey } from '../lib/mapConfig';
import GoogleCampusMap from './maps/GoogleCampusMap';
import MapLibreCampusMap from './maps/MapLibreCampusMap';

export interface MapContainerProps {
  buses: Bus[];
  routes: Route[];
  selectedBusId?: string | null;
  selectedRouteId?: string | null;
  sosAlerts?: SOSAlert[];
}

export default function MapContainer(props: MapContainerProps) {
  const useGoogle = isGoogleMapsConfigured();

  if (useGoogle) {
    return <GoogleCampusMap {...props} apiKey={getGoogleMapsApiKey()} />;
  }

  return (
    <>
      <MapLibreCampusMap {...props} />
      <p className="text-[10px] text-slate-400 text-center mt-1">
        Add <code className="bg-slate-100 px-1 rounded">VITE_GOOGLE_MAPS_API_KEY</code> in .env.local for Google Maps
      </p>
    </>
  );
}
