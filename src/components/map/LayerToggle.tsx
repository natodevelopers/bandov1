import React from 'react';
import { Layers, Satellite, Map } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import type { MapLayer } from './MapContainer';

interface LayerToggleProps {
  layer: MapLayer;
  onToggle: () => void;
}

const LayerToggle: React.FC<LayerToggleProps> = ({ layer, onToggle }) => {
  const { t } = useLanguage();

  return (
    <button
      onClick={onToggle}
      title={layer === 'street' ? t('satellite') : t('street')}
      className="absolute bottom-8 right-4 z-20 bg-card rounded-xl shadow-lg border border-border p-2.5 hover:bg-muted transition-colors group"
    >
      {layer === 'street' ? (
        <Satellite className="w-5 h-5 text-foreground" />
      ) : (
        <Map className="w-5 h-5 text-foreground" />
      )}
    </button>
  );
};

export default LayerToggle;
