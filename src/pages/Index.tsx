import React, { useRef, useState, useCallback } from 'react';
import maplibregl from 'maplibre-gl';
import MapContainer, { type MapLayer } from '@/components/map/MapContainer';
import SearchBar from '@/components/map/SearchBar';
import RoutePlanner from '@/components/map/RoutePlanner';
import LayerToggle from '@/components/map/LayerToggle';
import MapControls from '@/components/map/MapControls';
import LanguageToggle from '@/components/map/LanguageToggle';
import type { RouteResult } from '@/services/api';

const Index: React.FC = () => {
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [layer, setLayer] = useState<MapLayer>('street');
  const markersRef = useRef<maplibregl.Marker[]>([]);

  const [startPoint, setStartPoint] = useState<{ lng: number; lat: number; name: string } | null>(null);
  const [endPoint, setEndPoint] = useState<{ lng: number; lat: number; name: string } | null>(null);

  const clearMarkers = () => {
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];
  };

  const addMarker = (lng: number, lat: number, color: string) => {
    if (!mapRef.current) return;
    const marker = new maplibregl.Marker({ color }).setLngLat([lng, lat]).addTo(mapRef.current);
    markersRef.current.push(marker);
  };

  const handleSearchSelect = (lat: number, lon: number, name: string) => {
    clearMarkers();
    addMarker(lon, lat, '#DA251D');
    mapRef.current?.flyTo({ center: [lon, lat], zoom: 15, duration: 1500 });
  };

  const handleRouteFound = useCallback((route: RouteResult | null) => {
    const map = mapRef.current;
    if (!map) return;

    // Remove old route layers/source
    if (map.getLayer('route-line')) map.removeLayer('route-line');
    if (map.getLayer('route-outline')) map.removeLayer('route-outline');
    if (map.getSource('route')) map.removeSource('route');

    if (!route) return;

    map.addSource('route', {
      type: 'geojson',
      data: { type: 'Feature', properties: {}, geometry: route.geometry },
    });
    map.addLayer({
      id: 'route-outline',
      type: 'line',
      source: 'route',
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': '#FFFFFF', 'line-width': 8, 'line-opacity': 0.9 },
    });
    map.addLayer({
      id: 'route-line',
      type: 'line',
      source: 'route',
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': '#2563EB', 'line-width': 5, 'line-opacity': 0.85 },
    });

    // Fit to route
    const coords = route.geometry.coordinates;
    const bounds = coords.reduce(
      (b, c) => b.extend(c as [number, number]),
      new maplibregl.LngLatBounds(coords[0] as [number, number], coords[0] as [number, number])
    );
    map.fitBounds(bounds, { padding: 80, duration: 1000 });
  }, []);

  const handleMapClick = useCallback((lngLat: { lng: number; lat: number }) => {
    // If route planner active, set start/end points on click
    if (!startPoint) {
      setStartPoint({ lng: lngLat.lng, lat: lngLat.lat, name: `${lngLat.lat.toFixed(5)}, ${lngLat.lng.toFixed(5)}` });
      addMarker(lngLat.lng, lngLat.lat, '#22c55e');
    } else if (!endPoint) {
      setEndPoint({ lng: lngLat.lng, lat: lngLat.lat, name: `${lngLat.lat.toFixed(5)}, ${lngLat.lng.toFixed(5)}` });
      addMarker(lngLat.lng, lngLat.lat, '#DA251D');
    }
  }, [startPoint, endPoint]);

  return (
    <div className="relative w-full h-screen overflow-hidden">
      <MapContainer layer={layer} onMapClick={handleMapClick} mapRef={mapRef} />
      <SearchBar onSelect={handleSearchSelect} />
      <RoutePlanner
        onRouteFound={handleRouteFound}
        onSetStart={(lng, lat) => setStartPoint({ lng, lat, name: '' })}
        onSetEnd={(lng, lat) => setEndPoint({ lng, lat, name: '' })}
        startPoint={startPoint}
        endPoint={endPoint}
      />
      <LayerToggle layer={layer} onToggle={() => setLayer(l => l === 'street' ? 'satellite' : 'street')} />
      <MapControls mapRef={mapRef} />
      <LanguageToggle />
    </div>
  );
};

export default Index;
