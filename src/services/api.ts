import { NOMINATIM_BASE, OSRM_BASE } from '@/config/map';

export interface NominatimResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
  type: string;
  address?: Record<string, string>;
}

export async function searchPlaces(query: string, lang: string = 'vi'): Promise<NominatimResult[]> {
  if (!query.trim()) return [];
  const params = new URLSearchParams({
    q: query,
    format: 'json',
    countrycodes: 'vn',
    'accept-language': lang,
    limit: '8',
    addressdetails: '1',
  });
  const res = await fetch(`${NOMINATIM_BASE}/search?${params}`, {
    headers: { 'User-Agent': 'Bando/1.0' },
  });
  if (!res.ok) throw new Error('Search failed');
  return res.json();
}

export async function reverseGeocode(lat: number, lon: number, lang: string = 'vi'): Promise<string> {
  const params = new URLSearchParams({
    lat: lat.toString(),
    lon: lon.toString(),
    format: 'json',
    'accept-language': lang,
  });
  const res = await fetch(`${NOMINATIM_BASE}/reverse?${params}`, {
    headers: { 'User-Agent': 'Bando/1.0' },
  });
  if (!res.ok) return `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
  const data = await res.json();
  return data.display_name || `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
}

export interface RouteStep {
  instruction: string;
  distance: number;
  duration: number;
  maneuver: { type: string; modifier?: string; location: [number, number] };
}

export interface RouteResult {
  distance: number; // meters
  duration: number; // seconds
  geometry: { type: 'LineString'; coordinates: [number, number][] };
  steps: RouteStep[];
}

export async function getRoute(
  start: [number, number],
  end: [number, number],
  profile: 'driving' | 'foot' = 'driving'
): Promise<RouteResult> {
  const coords = `${start[0]},${start[1]};${end[0]},${end[1]}`;
  const p = profile === 'foot' ? 'foot' : 'car';
  const url = `${OSRM_BASE}/route/v1/${p}/${coords}?overview=full&geometries=geojson&steps=true`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Route failed');
  const data = await res.json();
  if (!data.routes?.length) throw new Error('No route found');
  const route = data.routes[0];
  const leg = route.legs[0];
  return {
    distance: route.distance,
    duration: route.duration,
    geometry: route.geometry,
    steps: leg.steps.map((s: any) => ({
      instruction: s.name || s.maneuver.type,
      distance: s.distance,
      duration: s.duration,
      maneuver: {
        type: s.maneuver.type,
        modifier: s.maneuver.modifier,
        location: s.maneuver.location,
      },
    })),
  };
}
