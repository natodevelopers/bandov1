import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Navigation, X, Car, Footprints, ChevronDown, ChevronUp, MapPin, CornerDownRight } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { searchPlaces, getRoute, reverseGeocode, type NominatimResult, type RouteResult } from '@/services/api';

interface RoutePlannerProps {
  onRouteFound: (route: RouteResult | null) => void;
  onSetStart: (lng: number, lat: number) => void;
  onSetEnd: (lng: number, lat: number) => void;
  startPoint: { lng: number; lat: number; name: string } | null;
  endPoint: { lng: number; lat: number; name: string } | null;
}

const RoutePlanner: React.FC<RoutePlannerProps> = ({
  onRouteFound, startPoint, endPoint,
}) => {
  const { t, lang } = useLanguage();
  const [expanded, setExpanded] = useState(false);
  const [profile, setProfile] = useState<'driving' | 'foot'>('driving');
  const [startQuery, setStartQuery] = useState('');
  const [endQuery, setEndQuery] = useState('');
  const [startResults, setStartResults] = useState<NominatimResult[]>([]);
  const [endResults, setEndResults] = useState<NominatimResult[]>([]);
  const [route, setRoute] = useState<RouteResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSteps, setShowSteps] = useState(false);
  const startTimer = useRef<ReturnType<typeof setTimeout>>();
  const endTimer = useRef<ReturnType<typeof setTimeout>>();

  const [internalStart, setInternalStart] = useState<{ lng: number; lat: number } | null>(null);
  const [internalEnd, setInternalEnd] = useState<{ lng: number; lat: number } | null>(null);

  // Sync external points
  useEffect(() => {
    if (startPoint) {
      setInternalStart({ lng: startPoint.lng, lat: startPoint.lat });
      setStartQuery(startPoint.name.split(',')[0]);
    }
  }, [startPoint]);

  useEffect(() => {
    if (endPoint) {
      setInternalEnd({ lng: endPoint.lng, lat: endPoint.lat });
      setEndQuery(endPoint.name.split(',')[0]);
    }
  }, [endPoint]);

  const searchField = useCallback(async (
    q: string,
    setter: React.Dispatch<React.SetStateAction<NominatimResult[]>>
  ) => {
    if (q.length < 2) { setter([]); return; }
    try {
      const r = await searchPlaces(q, lang);
      setter(r);
    } catch { setter([]); }
  }, [lang]);

  const handleStartChange = (val: string) => {
    setStartQuery(val);
    clearTimeout(startTimer.current);
    startTimer.current = setTimeout(() => searchField(val, setStartResults), 350);
  };

  const handleEndChange = (val: string) => {
    setEndQuery(val);
    clearTimeout(endTimer.current);
    endTimer.current = setTimeout(() => searchField(val, setEndResults), 350);
  };

  const selectStart = (r: NominatimResult) => {
    setInternalStart({ lng: parseFloat(r.lon), lat: parseFloat(r.lat) });
    setStartQuery(r.display_name.split(',')[0]);
    setStartResults([]);
  };

  const selectEnd = (r: NominatimResult) => {
    setInternalEnd({ lng: parseFloat(r.lon), lat: parseFloat(r.lat) });
    setEndQuery(r.display_name.split(',')[0]);
    setEndResults([]);
  };

  // Auto-fetch route when both points are set
  useEffect(() => {
    if (!internalStart || !internalEnd) return;
    setLoading(true);
    setError('');
    getRoute(
      [internalStart.lng, internalStart.lat],
      [internalEnd.lng, internalEnd.lat],
      profile
    )
      .then(r => { setRoute(r); onRouteFound(r); })
      .catch(() => { setError(t('routeError')); setRoute(null); onRouteFound(null); })
      .finally(() => setLoading(false));
  }, [internalStart, internalEnd, profile, onRouteFound, t]);

  const clearRoute = () => {
    setRoute(null);
    setInternalStart(null);
    setInternalEnd(null);
    setStartQuery('');
    setEndQuery('');
    setError('');
    onRouteFound(null);
  };

  const formatDist = (m: number) => m >= 1000 ? `${(m / 1000).toFixed(1)} ${t('km')}` : `${Math.round(m)} ${t('m')}`;
  const formatTime = (s: number) => {
    const mins = Math.round(s / 60);
    if (mins >= 60) return `${Math.floor(mins / 60)} ${t('hr')} ${mins % 60} ${t('min')}`;
    return `${mins} ${t('min')}`;
  };

  return (
    <div className="absolute top-4 right-4 z-20 md:top-4 md:right-auto md:left-[22rem]">
      {/* Toggle button */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 bg-card rounded-xl shadow-lg border border-border px-3 py-2.5 text-sm font-medium text-foreground hover:bg-muted transition-colors"
      >
        <Navigation className="w-4 h-4 text-accent" />
        {t('directions')}
      </button>

      {expanded && (
        <div className="mt-2 w-80 bg-card rounded-xl shadow-lg border border-border p-4 space-y-3">
          {/* Profile toggle */}
          <div className="flex gap-2">
            <button
              onClick={() => setProfile('driving')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                profile === 'driving' ? 'bg-accent text-accent-foreground' : 'bg-muted text-muted-foreground'
              }`}
            >
              <Car className="w-3.5 h-3.5" /> {t('drive')}
            </button>
            <button
              onClick={() => setProfile('foot')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                profile === 'foot' ? 'bg-accent text-accent-foreground' : 'bg-muted text-muted-foreground'
              }`}
            >
              <Footprints className="w-3.5 h-3.5" /> {t('walk')}
            </button>
          </div>

          {/* Start input */}
          <div className="relative">
            <div className="flex items-center border border-border rounded-lg overflow-hidden bg-background">
              <div className="w-2.5 h-2.5 rounded-full bg-green-500 ml-2.5 shrink-0" />
              <input
                value={startQuery}
                onChange={e => handleStartChange(e.target.value)}
                placeholder={t('from')}
                className="flex-1 px-2 py-2 text-sm bg-transparent outline-none text-foreground placeholder:text-muted-foreground"
              />
            </div>
            {startResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-card rounded-lg shadow-lg border border-border max-h-40 overflow-y-auto z-30">
                {startResults.map(r => (
                  <button key={r.place_id} onClick={() => selectStart(r)}
                    className="w-full px-3 py-2 text-left text-sm hover:bg-muted flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 mt-0.5 text-primary shrink-0" />
                    <span className="line-clamp-1">{r.display_name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* End input */}
          <div className="relative">
            <div className="flex items-center border border-border rounded-lg overflow-hidden bg-background">
              <div className="w-2.5 h-2.5 rounded-full bg-primary ml-2.5 shrink-0" />
              <input
                value={endQuery}
                onChange={e => handleEndChange(e.target.value)}
                placeholder={t('to')}
                className="flex-1 px-2 py-2 text-sm bg-transparent outline-none text-foreground placeholder:text-muted-foreground"
              />
            </div>
            {endResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-card rounded-lg shadow-lg border border-border max-h-40 overflow-y-auto z-30">
                {endResults.map(r => (
                  <button key={r.place_id} onClick={() => selectEnd(r)}
                    className="w-full px-3 py-2 text-left text-sm hover:bg-muted flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 mt-0.5 text-primary shrink-0" />
                    <span className="line-clamp-1">{r.display_name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {loading && <p className="text-xs text-muted-foreground text-center">...</p>}
          {error && <p className="text-xs text-destructive text-center">{error}</p>}

          {/* Route summary */}
          {route && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-foreground">{formatDist(route.distance)}</span>
                <span className="text-muted-foreground">{formatTime(route.duration)}</span>
              </div>

              <button
                onClick={() => setShowSteps(!showSteps)}
                className="flex items-center gap-1 text-xs text-accent hover:underline"
              >
                {showSteps ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                {t('steps')} ({route.steps.length})
              </button>

              {showSteps && (
                <div className="max-h-48 overflow-y-auto space-y-1">
                  {route.steps.map((step, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-foreground py-1 border-b border-border last:border-0">
                      <CornerDownRight className="w-3 h-3 mt-0.5 text-accent shrink-0" />
                      <div>
                        <span>{step.instruction || step.maneuver.type}</span>
                        <span className="text-muted-foreground ml-1">({formatDist(step.distance)})</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <button onClick={clearRoute} className="w-full text-xs text-destructive hover:underline">
                {t('clearRoute')}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default RoutePlanner;
