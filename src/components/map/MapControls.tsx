import React from 'react';
import { Plus, Minus, LocateFixed } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import type maplibregl from 'maplibre-gl';

interface MapControlsProps {
  mapRef: React.MutableRefObject<maplibregl.Map | null>;
}

const MapControls: React.FC<MapControlsProps> = ({ mapRef }) => {
  const { t } = useLanguage();

  const zoomIn = () => mapRef.current?.zoomIn({ duration: 200 });
  const zoomOut = () => mapRef.current?.zoomOut({ duration: 200 });

  const locateMe = () => {
    navigator.geolocation?.getCurrentPosition(
      pos => {
        mapRef.current?.flyTo({
          center: [pos.coords.longitude, pos.coords.latitude],
          zoom: 14,
          duration: 1500,
        });
      },
      () => {},
      { enableHighAccuracy: true }
    );
  };

  return (
    <div className="absolute bottom-24 right-4 z-20 flex flex-col gap-1">
      <button onClick={zoomIn} title={t('zoomIn')}
        className="bg-card rounded-lg shadow-lg border border-border p-2 hover:bg-muted transition-colors">
        <Plus className="w-4 h-4 text-foreground" />
      </button>
      <button onClick={zoomOut} title={t('zoomOut')}
        className="bg-card rounded-lg shadow-lg border border-border p-2 hover:bg-muted transition-colors">
        <Minus className="w-4 h-4 text-foreground" />
      </button>
      <button onClick={locateMe} title={t('myLocation')}
        className="bg-card rounded-lg shadow-lg border border-border p-2 hover:bg-muted transition-colors mt-1">
        <LocateFixed className="w-4 h-4 text-accent" />
      </button>
    </div>
  );
};

export default MapControls;
