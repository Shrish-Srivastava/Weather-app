import { createContext, useContext, useCallback, useMemo, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';

export type Units = 'm' | 'f' | 's';

interface FilterState {
  units: Units;
  historicalDate: string;
  forecastDays: number;
  marineLat: string;
  marineLon: string;
}

const defaultState: FilterState = {
  units: 'm',
  historicalDate: '',
  forecastDays: 7,
  marineLat: '',
  marineLon: '',
};

function parseUnits(s: string | null): Units {
  if (s === 'f' || s === 's') return s;
  return 'm';
}

function parseNum(s: string | null, def: number, min: number, max: number): number {
  const n = parseInt(s ?? '', 10);
  if (Number.isNaN(n)) return def;
  return Math.min(max, Math.max(min, n));
}

function useFiltersFromUrl(): [FilterState, (patch: Partial<FilterState>) => void] {
  const [searchParams, setSearchParams] = useSearchParams();

  const state: FilterState = useMemo(
    () => ({
      units: parseUnits(searchParams.get('units')),
      historicalDate: searchParams.get('date') ?? defaultState.historicalDate,
      forecastDays: parseNum(searchParams.get('days'), 7, 1, 14),
      marineLat: searchParams.get('lat') ?? defaultState.marineLat,
      marineLon: searchParams.get('lon') ?? defaultState.marineLon,
    }),
    [searchParams]
  );

  const setFilters = useCallback(
    (patch: Partial<FilterState>) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (patch.units !== undefined) next.set('units', patch.units);
        if (patch.historicalDate !== undefined) {
          if (patch.historicalDate) next.set('date', patch.historicalDate);
          else next.delete('date');
        }
        if (patch.forecastDays !== undefined) next.set('days', String(patch.forecastDays));
        if (patch.marineLat !== undefined) {
          if (patch.marineLat) next.set('lat', patch.marineLat);
          else next.delete('lat');
        }
        if (patch.marineLon !== undefined) {
          if (patch.marineLon) next.set('lon', patch.marineLon);
          else next.delete('lon');
        }
        return next;
      });
    },
    [setSearchParams]
  );

  return [state, setFilters];
}

interface FilterContextValue {
  units: Units;
  historicalDate: string;
  forecastDays: number;
  marineLat: string;
  marineLon: string;
  setUnits: (u: Units) => void;
  setHistoricalDate: (d: string) => void;
  setForecastDays: (d: number) => void;
  setMarineCoords: (lat: string, lon: string) => void;
}

const FilterContext = createContext<FilterContextValue | null>(null);

export function FilterProvider({ children }: { children: ReactNode }) {
  const [state, setFilters] = useFiltersFromUrl();

  const value: FilterContextValue = useMemo(
    () => ({
      ...state,
      setUnits: (u) => setFilters({ units: u }),
      setHistoricalDate: (d) => setFilters({ historicalDate: d }),
      setForecastDays: (d) => setFilters({ forecastDays: d }),
      setMarineCoords: (lat, lon) => setFilters({ marineLat: lat, marineLon: lon }),
    }),
    [state, setFilters]
  );

  return <FilterContext.Provider value={value}>{children}</FilterContext.Provider>;
}

export function useFilters() {
  const ctx = useContext(FilterContext);
  if (!ctx) throw new Error('useFilters must be used within FilterProvider');
  return ctx;
}
