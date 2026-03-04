import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import type { LocationResult } from '../types/weather';

export interface SelectedLocation {
  query: string;
  name?: string;
  region?: string;
  country?: string;
  lat?: number;
  lon?: number;
}

interface LocationContextValue {
  selected: SelectedLocation | null;
  setSelected: (loc: SelectedLocation | null) => void;
  /** For marine: "lat,lon" or same as query */
  queryForApi: () => string;
}

const LocationContext = createContext<LocationContextValue | null>(null);

export function LocationProvider({ children }: { children: ReactNode }) {
  const [selected, setSelected] = useState<SelectedLocation | null>(null);

  const queryForApi = useCallback(() => {
    if (!selected) return '';
    if (selected.lat != null && selected.lon != null) {
      return `${selected.lat},${selected.lon}`;
    }
    return selected.query;
  }, [selected]);

  const value: LocationContextValue = {
    selected,
    setSelected,
    queryForApi,
  };

  return (
    <LocationContext.Provider value={value}>
      {children}
    </LocationContext.Provider>
  );
}

export function useLocationContext() {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error('useLocationContext must be used within LocationProvider');
  return ctx;
}

export function selectedFromResult(r: LocationResult, searchQuery: string): SelectedLocation {
  return {
    query: [r.name, r.region, r.country].filter(Boolean).join(', ') || searchQuery,
    name: r.name,
    region: r.region,
    country: r.country,
    lat: r.lat,
    lon: r.lon,
  };
}
