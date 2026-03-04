import { useEffect, useState } from 'react';
import { getMarine } from '../api/endpoints';
import { useLocationContext } from '../contexts/LocationContext';
import { useFilters } from '../contexts/FilterContext';
import GlassCard from '../components/GlassCard';
import type { MarineResponse } from '../types/weather';
import './Marine.css';

export default function Marine() {
  const { selected, queryForApi } = useLocationContext();
  const { units, marineLat, marineLon, setMarineCoords } = useFilters();
  const [data, setData] = useState<MarineResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasFilterCoords = marineLat.trim() !== '' && marineLon.trim() !== '';
  const selectedCoords = selected?.lat != null && selected?.lon != null;
  const query = hasFilterCoords ? `${marineLat.trim()},${marineLon.trim()}` : selectedCoords ? queryForApi() : '';

  useEffect(() => {
    if (!query) {
      setData(null);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    getMarine(query, units)
      .then((res) => {
        setData(res);
        setError(null);
      })
      .catch((e) => {
        setError(e instanceof Error ? e.message : 'Failed to load marine data');
        setData(null);
      })
      .finally(() => setLoading(false));
  }, [query, units]);

  const useCurrentLocation = () => {
    if (selected?.lat != null && selected?.lon != null) {
      setMarineCoords(String(selected.lat), String(selected.lon));
    }
  };

  if (!query && !hasFilterCoords) {
    return (
      <section className="marine-view">
        <h1>Marine Weather</h1>
        <p className="text-secondary">
          Enter latitude and longitude in the filters above, or search for a location and use &quot;Use current location&quot; to fetch marine data for that place.
        </p>
        {selected?.lat != null && selected?.lon != null && (
          <button type="button" className="marine-use-location" onClick={useCurrentLocation}>
            Use current location ({selected.lat}, {selected.lon})
          </button>
        )}
      </section>
    );
  }

  if (loading) {
    return (
      <section className="marine-view">
        <h1>Marine Weather</h1>
        <div className="marine-loading glass-panel">
          <div className="loading-spinner" />
          <p>Loading marine data…</p>
        </div>
      </section>
    );
  }

  if (error) {
    const isPlanLimit = error.toLowerCase().includes('limit') || error.toLowerCase().includes('plan');
    return (
      <section className="marine-view">
        <h1>Marine Weather</h1>
        <div className="marine-error glass-panel">
          <p>{error}</p>
          {isPlanLimit && (
            <p className="marine-upgrade">
              Marine data is available on Standard and above plans.
              <a href="https://weatherstack.com/product" target="_blank" rel="noopener noreferrer">
                View plans
              </a>
            </p>
          )}
        </div>
      </section>
    );
  }

  const marineObj = data?.marine;
  const keys = marineObj ? Object.keys(marineObj) : [];
  const firstKey = keys[0];
  const marine = firstKey ? marineObj![firstKey] : null;

  if (!marine) {
    return (
      <section className="marine-view">
        <h1>Marine Weather</h1>
        <p className="text-secondary">No marine data for these coordinates.</p>
      </section>
    );
  }

  const tempUnit = units === 'f' ? '°F' : units === 's' ? 'K' : '°C';

  return (
    <section className="marine-view">
      <h1>Marine Weather</h1>
      <p className="marine-coords text-secondary">Coordinates: {query}</p>

      <div className="marine-grid">
        <GlassCard title="Wave height">
          <p>{marine.wave_height} m</p>
        </GlassCard>
        <GlassCard title="Wave direction">
          <p>{marine.wave_direction} ({marine.wave_period}s period)</p>
        </GlassCard>
        <GlassCard title="Wind">
          <p>{marine.wind_speed} km/h, {marine.wind_dir}</p>
        </GlassCard>
        <GlassCard title="Water temperature">
          <p>{marine.water_temperature} {tempUnit}</p>
        </GlassCard>
        <GlassCard title="Swell">
          <p>{marine.swell_height} m, {marine.swell_direction}, {marine.swell_period}s</p>
        </GlassCard>
        <GlassCard title="Visibility">
          <p>{marine.visibility} km</p>
        </GlassCard>
        <GlassCard title="Pressure">
          <p>{marine.pressure} mb</p>
        </GlassCard>
      </div>
    </section>
  );
}
