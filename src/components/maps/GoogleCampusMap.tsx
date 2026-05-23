import { useEffect } from 'react';
import { APIProvider, Map, Marker, useMap } from '@vis.gl/react-google-maps';
import type { Bus, Route, SOSAlert } from '../../mockData';
import { COLLEGE_LOCATION } from '../../mockData';
import {
  ROUTE_COLORS,
  MAP_DEFAULT_CENTER,
  getMapView,
  getBusMarkerColor,
} from '../../lib/mapConfig';

export interface CampusMapProps {
  buses: Bus[];
  routes: Route[];
  selectedBusId?: string | null;
  selectedRouteId?: string | null;
  sosAlerts?: SOSAlert[];
  apiKey: string;
}

function MapCameraSync({
  buses,
  selectedBusId,
}: {
  buses: Bus[];
  selectedBusId?: string | null;
}) {
  const map = useMap();
  const { center, zoom } = getMapView(buses, selectedBusId);

  useEffect(() => {
    if (!map) return;
    map.panTo(center);
    map.setZoom(zoom);
  }, [map, center, zoom]);

  return null;
}

function RoutePolylines({
  routes,
  selectedRouteId,
}: {
  routes: Route[];
  selectedRouteId?: string | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (!map || !window.google?.maps) return;

    const polylines: google.maps.Polyline[] = [];

    routes.forEach((route, idx) => {
      if (selectedRouteId && route.id !== selectedRouteId) return;
      if (route.stops.length < 2) return;

      const path = route.stops.map((s) => ({ lat: s.lat, lng: s.lng }));
      polylines.push(
        new google.maps.Polyline({
          path,
          geodesic: true,
          strokeColor: ROUTE_COLORS[idx % ROUTE_COLORS.length],
          strokeOpacity: 0.85,
          strokeWeight: 4,
          map,
        })
      );
    });

    return () => polylines.forEach((p) => p.setMap(null));
  }, [map, routes, selectedRouteId]);

  return null;
}

function busIconSvg(color: string, occupancy: number): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">
    <circle cx="20" cy="20" r="18" fill="${color}" stroke="white" stroke-width="2"/>
    <text x="20" y="24" text-anchor="middle" fill="white" font-size="11" font-weight="bold">${occupancy}</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export default function GoogleCampusMap({
  buses,
  routes,
  selectedBusId,
  selectedRouteId,
  sosAlerts = [],
  apiKey,
}: CampusMapProps) {
  const { center, zoom } = getMapView(buses, selectedBusId);
  const visibleBuses = buses.filter(
    (b) => b.currentStatus === 'active' || b.id === selectedBusId
  );

  return (
    <div className="relative w-full h-[550px] md:h-[600px] rounded-2xl overflow-hidden border border-slate-200 shadow-inner bg-slate-100">
      <span className="absolute top-2 left-2 z-10 text-[10px] font-bold uppercase tracking-wider bg-white/90 text-slate-600 px-2 py-1 rounded-md shadow-sm border border-slate-200">
        Google Maps
      </span>
      <APIProvider apiKey={apiKey}>
        <Map
          defaultCenter={MAP_DEFAULT_CENTER}
          defaultZoom={12}
          center={center}
          zoom={zoom}
          gestureHandling="greedy"
          style={{ width: '100%', height: '100%' }}
          reuseMaps
        >
          <MapCameraSync buses={buses} selectedBusId={selectedBusId} />
          <RoutePolylines routes={routes} selectedRouteId={selectedRouteId} />

          <Marker
            position={{ lat: COLLEGE_LOCATION.lat, lng: COLLEGE_LOCATION.lng }}
            title={COLLEGE_LOCATION.name}
          />

          {routes.map((route, routeIdx) => {
            if (selectedRouteId && route.id !== selectedRouteId) return null;
            const stopColor = ROUTE_COLORS[routeIdx % ROUTE_COLORS.length];
            return route.stops.map((stop) => (
              <Marker
                key={`${route.id}-${stop.name}`}
                position={{ lat: stop.lat, lng: stop.lng }}
                title={stop.name}
                icon={{
                  url: `data:image/svg+xml,${encodeURIComponent(
                    `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14"><circle cx="7" cy="7" r="5" fill="white" stroke="${stopColor}" stroke-width="3"/></svg>`
                  )}`,
                }}
              />
            ));
          })}

          {visibleBuses.map((bus) => {
            const hasSOS = sosAlerts.some((s) => s.busId === bus.id && s.status === 'active');
            const color = getBusMarkerColor(bus, hasSOS);
            return (
              <Marker
                key={bus.id}
                position={{ lat: bus.latitude, lng: bus.longitude }}
                title={`${bus.busNumber} · ${bus.currentOccupancy}/${bus.capacity}${hasSOS ? ' · SOS' : ''}`}
                icon={busIconSvg(color, bus.currentOccupancy)}
              />
            );
          })}

          {sosAlerts
            .filter((s) => s.status === 'active')
            .map((sos) => (
              <Marker
                key={sos.id}
                position={{ lat: sos.latitude, lng: sos.longitude }}
                title={`SOS: ${sos.studentName}`}
                icon={busIconSvg('#DC2626', 0)}
              />
            ))}
        </Map>
      </APIProvider>
    </div>
  );
}
