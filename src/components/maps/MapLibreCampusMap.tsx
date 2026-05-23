import { useEffect, useMemo, useRef } from 'react';
import Map, { Marker, Source, Layer, NavigationControl } from 'react-map-gl/maplibre';
import type { MapRef } from 'react-map-gl/maplibre';
import type { LayerProps } from 'react-map-gl/maplibre';
import type { Bus, Route, SOSAlert } from '../../mockData';
import { COLLEGE_LOCATION } from '../../mockData';
import {
  ROUTE_COLORS,
  MAPLIBRE_STYLE,
  MAP_DEFAULT_CENTER,
  getMapView,
  getBusMarkerColor,
  getOccupancyBadgeColor,
} from '../../lib/mapConfig';
import 'maplibre-gl/dist/maplibre-gl.css';

export interface CampusMapProps {
  buses: Bus[];
  routes: Route[];
  selectedBusId?: string | null;
  selectedRouteId?: string | null;
  sosAlerts?: SOSAlert[];
}

const lineLayer: LayerProps = {
  id: 'route-line',
  type: 'line',
  paint: {
    'line-color': ['get', 'color'],
    'line-width': 4,
    'line-opacity': 0.85,
  },
};

export default function MapLibreCampusMap({
  buses,
  routes,
  selectedBusId,
  selectedRouteId,
  sosAlerts = [],
}: CampusMapProps) {
  const mapRef = useRef<MapRef | null>(null);
  const { center, zoom } = getMapView(buses, selectedBusId);

  useEffect(() => {
    mapRef.current?.flyTo({ center: [center.lng, center.lat], zoom, duration: 800 });
  }, [center.lat, center.lng, zoom]);

  const routeGeoJson = useMemo(() => {
    const features = routes
      .filter((route) => !selectedRouteId || route.id === selectedRouteId)
      .flatMap((route, idx) => {
        const coordinates = route.stops.map((s) => [s.lng, s.lat] as [number, number]);
        if (coordinates.length < 2) return [];
        return [
          {
            type: 'Feature' as const,
            properties: { color: ROUTE_COLORS[idx % ROUTE_COLORS.length] },
            geometry: { type: 'LineString' as const, coordinates },
          },
        ];
      });

    return { type: 'FeatureCollection' as const, features };
  }, [routes, selectedRouteId]);

  const visibleBuses = buses.filter(
    (b) => b.currentStatus === 'active' || b.id === selectedBusId
  );

  return (
    <div className="relative w-full h-[550px] md:h-[600px] rounded-2xl overflow-hidden border border-slate-200 shadow-inner bg-slate-100">
      <span className="absolute top-2 left-2 z-10 text-[10px] font-bold uppercase tracking-wider bg-white/90 text-slate-600 px-2 py-1 rounded-md shadow-sm border border-slate-200">
        OpenStreetMap | MapLibre
      </span>
      <Map
        ref={mapRef}
        initialViewState={{
          longitude: MAP_DEFAULT_CENTER.lng,
          latitude: MAP_DEFAULT_CENTER.lat,
          zoom: 12,
        }}
        mapStyle={MAPLIBRE_STYLE}
        style={{ width: '100%', height: '100%' }}
      >
        <NavigationControl position="top-right" />

        <Source id="routes" type="geojson" data={routeGeoJson}>
          <Layer {...lineLayer} />
        </Source>

        <Marker longitude={COLLEGE_LOCATION.lng} latitude={COLLEGE_LOCATION.lat} anchor="center">
          <div
            className="w-10 h-10 rounded-xl bg-indigo-600 border-2 border-white shadow-lg flex items-center justify-center text-lg"
            title={COLLEGE_LOCATION.name}
          >
            🎓
          </div>
        </Marker>

        {routes.map((route, routeIdx) => {
          if (selectedRouteId && route.id !== selectedRouteId) return null;
          return route.stops.map((stop) => (
            <Marker
              key={`${route.id}-${stop.name}`}
              longitude={stop.lng}
              latitude={stop.lat}
              anchor="center"
            >
              <div
                className="w-3 h-3 rounded-full border-2 bg-white shadow"
                style={{ borderColor: ROUTE_COLORS[routeIdx % ROUTE_COLORS.length] }}
                title={stop.name}
              />
            </Marker>
          ));
        })}

        {visibleBuses.map((bus) => {
          const hasSOS = sosAlerts.some((s) => s.busId === bus.id && s.status === 'active');
          const bg = getBusMarkerColor(bus, hasSOS);
          const badge = getOccupancyBadgeColor(bus);
          return (
            <Marker
              key={bus.id}
              longitude={bus.longitude}
              latitude={bus.latitude}
              anchor="center"
            >
              <div
                className="relative flex items-center justify-center w-11 h-11 rounded-full shadow-lg cursor-pointer"
                title={`${bus.busNumber} · ${Math.round((bus.currentOccupancy / bus.capacity) * 100)}%${hasSOS ? ' · SOS' : ''}`}
                style={{ backgroundColor: bg }}
              >
                <span
                  className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full text-[9px] font-bold text-white flex items-center justify-center shadow"
                  style={{ backgroundColor: badge }}
                >
                  {bus.currentOccupancy}
                </span>
                <span className="text-white text-xs font-bold" style={{ transform: `rotate(${bus.heading}deg)` }}>
                  ^
                </span>
              </div>
            </Marker>
          );
        })}

        {sosAlerts
          .filter((s) => s.status === 'active')
          .map((sos) => (
            <Marker key={sos.id} longitude={sos.longitude} latitude={sos.latitude} anchor="center">
              <div className="w-9 h-9 rounded-full bg-red-600 border-2 border-white shadow-lg flex items-center justify-center text-white text-sm animate-pulse">
                SOS
              </div>
            </Marker>
          ))}
      </Map>
    </div>
  );
}
