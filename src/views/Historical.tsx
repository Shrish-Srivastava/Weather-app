import { useEffect, useState } from 'react';
import { getHistorical } from '../api/endpoints';
import { useLocationContext } from '../contexts/LocationContext';
import { useFilters } from '../contexts/FilterContext';
import GlassCard from '../components/GlassCard';
import type { HistoricalResponse, HistoricalDay } from '../types/weather';
import './Historical.css';

function formatTemp(value: number, units: string): string {
  const u = units === 'f' ? '°F' : units === 's' ? 'K' : '°C';
  return `${value}${u}`;
}

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

export default function Historical() {
  const { queryForApi, selected } = useLocationContext();
  const { units, historicalDate } = useFilters();
  const [data, setData] = useState<HistoricalResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const query = queryForApi();

  useEffect(() => {
    if (!query || !historicalDate) {
      setData(null);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    getHistorical(query, historicalDate, units)
      .then((res) => {
        setData(res);
        setError(null);
      })
      .catch((e) => {
        setError(e instanceof Error ? e.message : 'Failed to load historical data');
        setData(null);
      })
      .finally(() => setLoading(false));
  }, [query, units, historicalDate]);

  if (!selected && !query) {
    return (
      <section className="historical-view">
        <h1>Historical Weather</h1>
        <p className="text-secondary">Search for a location to see historical weather.</p>
      </section>
    );
  }

  if (!historicalDate) {
    return (
      <section className="historical-view">
        <h1>Historical Weather</h1>
        <p className="text-secondary">Select a date in the filter above to load past weather.</p>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="historical-view">
        <h1>Historical Weather</h1>
        <div className="historical-loading glass-panel">
          <div className="loading-spinner" />
          <p>Loading historical data…</p>
        </div>
      </section>
    );
  }

  if (error) {
    const isPlanLimit = error.toLowerCase().includes('limit') || error.toLowerCase().includes('plan');
    return (
      <section className="historical-view">
        <h1>Historical Weather</h1>
        <div className="historical-error glass-panel">
          <p>{error}</p>
          {isPlanLimit && (
            <p className="historical-upgrade">
              Historical data is available on Standard and higher plans.
              <a href="https://weatherstack.com/product" target="_blank" rel="noopener noreferrer">
                View plans
              </a>
            </p>
          )}
        </div>
      </section>
    );
  }

  if (!data?.historical) {
    return (
      <section className="historical-view">
        <h1>Historical Weather</h1>
        <p className="text-secondary">No historical data for this location and date.</p>
      </section>
    );
  }

  const dayEntry = Object.entries(data.historical).find(([d]) => d === historicalDate);
  const day: HistoricalDay | undefined = dayEntry ? dayEntry[1] : undefined;

  if (!day) {
    return (
      <section className="historical-view">
        <h1>Historical Weather</h1>
        <p className="text-secondary">No data for {formatDate(historicalDate)}.</p>
      </section>
    );
  }

  const locationName = data.location
    ? [data.location.name, data.location.region, data.location.country].filter(Boolean).join(', ')
    : '';

  return (
    <section className="historical-view">
      <h1>Historical Weather</h1>
      <p className="historical-location text-secondary">{locationName}</p>
      <p className="historical-date text-secondary">{formatDate(historicalDate)}</p>

      <div className="historical-grid">
        <GlassCard title="Temperature" className="historical-hero">
          <div className="historical-temps">
            <span className="historical-max">Max {formatTemp(day.maxtemp, units)}</span>
            <span className="historical-min">Min {formatTemp(day.mintemp, units)}</span>
            <span className="historical-avg">Avg {formatTemp(day.avgtemp, units)}</span>
          </div>
        </GlassCard>

        <GlassCard title="UV Index">
          <p>{day.uv_index}</p>
        </GlassCard>

        <GlassCard title="Sun hours">
          <p>{day.sunhour}</p>
        </GlassCard>

        <GlassCard title="Snow (cm)">
          <p>{day.totalsnow}</p>
        </GlassCard>

        {day.hourly && day.hourly.length > 0 && (
          <GlassCard title="Hourly" className="historical-hourly-card">
            <ul className="historical-hourly-list">
              {day.hourly.slice(0, 12).map((h) => (
                <li key={h.time}>
                  {h.time} — {formatTemp(h.temperature, units)}, {h.weather_descriptions?.[0] ?? '—'}
                </li>
              ))}
            </ul>
          </GlassCard>
        )}
      </div>
    </section>
  );
}
