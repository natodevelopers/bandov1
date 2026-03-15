import React, { useRef, useEffect, useCallback, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { VIETNAM_BOUNDS, VIETNAM_CENTER, DEFAULT_ZOOM, TILE_SOURCES } from '@/config/map';

export type MapLayer = 'street' | 'satellite';

interface MapContainerProps {
  layer: MapLayer;
  onMapClick?: (lngLat: { lng: number; lat: number }) => void;
  mapRef?: React.MutableRefObject<maplibregl.Map | null>;
}

const MapContainer: React.FC<MapContainerProps> = ({ layer, onMapClick, mapRef: externalMapRef }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const internalMapRef = useRef<maplibregl.Map | null>(null);
  const [loaded, setLoaded] = useState(false);

  const getStyle = useCallback((l: MapLayer): maplibregl.StyleSpecification => ({
    version: 8,
    sources: {
      'raster-tiles': {
        type: 'raster',
        tiles: [l === 'satellite' ? TILE_SOURCES.satellite : TILE_SOURCES.street],
        tileSize: 256,
        attribution: l === 'satellite'
          ? '&copy; Esri, Maxar, Earthstar Geographics'
          : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      },
    },
    layers: [
      {
        id: 'raster-layer',
        type: 'raster',
        source: 'raster-tiles',
        minzoom: 0,
        maxzoom: 19,
      },
    ],
  }), []);

  useEffect(() => {
    if (!containerRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: getStyle(layer),
      center: VIETNAM_CENTER,
      zoom: DEFAULT_ZOOM,
      maxBounds: [
        [VIETNAM_BOUNDS[0][0] - 5, VIETNAM_BOUNDS[0][1] - 3],
        [VIETNAM_BOUNDS[1][0] + 5, VIETNAM_BOUNDS[1][1] + 3],
      ],
      minZoom: 4,
      maxZoom: 18,
    });

    map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-left');

    map.on('load', () => setLoaded(true));

    internalMapRef.current = map;
    if (externalMapRef) externalMapRef.current = map;

    return () => {
      map.remove();
      internalMapRef.current = null;
      if (externalMapRef) externalMapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update layer
  useEffect(() => {
    const map = internalMapRef.current;
    if (!map || !loaded) return;
    map.setStyle(getStyle(layer));
  }, [layer, loaded, getStyle]);

  // Map click handler
  useEffect(() => {
    const map = internalMapRef.current;
    if (!map || !onMapClick) return;
    const handler = (e: maplibregl.MapMouseEvent) => {
      onMapClick({ lng: e.lngLat.lng, lat: e.lngLat.lat });
    };
    map.on('click', handler);
    return () => { map.off('click', handler); };
  }, [onMapClick, loaded]);

  return (
    <div ref={containerRef} className="absolute inset-0 w-full h-full" />
  );
};

export default MapContainer;
