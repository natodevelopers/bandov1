// Vietnam geographic bounds and map constants
export const VIETNAM_BOUNDS: [[number, number], [number, number]] = [
  [102.1, 8.2],   // SW corner [lng, lat]
  [109.5, 23.4],  // NE corner [lng, lat]
];

export const VIETNAM_CENTER: [number, number] = [106.0, 16.0]; // [lng, lat]
export const DEFAULT_ZOOM = 5.5;

export const TILE_SOURCES = {
  street: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  satellite: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
} as const;

export const NOMINATIM_BASE = 'https://nominatim.openstreetmap.org';
export const OSRM_BASE = 'https://router.project-osrm.org';
