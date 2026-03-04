import { useEffect, useState } from 'react';
import { getForecast } from '../api/endpoints';
import { useLocationContext } from '../contexts/LocationContext';
import { useFilters } from '../contexts/FilterContext';
import GlassCard from '../components/GlassCard';
import type { ForecastResponse } from '../types/weather';
import './Forecast.css';

function formatTemp(value: number, units: string): string {
  const u = units === 'f' ? '°F' : units === 's' ? 'K' : '°C';
  return `${value}${u}`;
}

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  } catch {
    return dateStr;
  }
}

export default function Forecast() {
  const { queryForApi, selected } = useLocationContext();
  const { units, forecastDays } = useFilters();
  const [data, setData] = useState<ForecastResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const query = queryForApi();

  useEffect(() => {
    if (!query) {
      setData(null);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    getForecast(query, { units, forecast_days: forecastDays })
      .then((res) => {
        setData(res);
        setError(null);
      })
      .catch((e) => {
        setError(e instanceof Error ? e.message : 'Failed to load forecast');
        setData(null);
      })
      .finally(() => setLoading(false));
  }, [query, units, forecastDays]);

  if (!selected && !query) {
    return (
      <section className="forecast-view">
        <h1>Forecast</h1>
        <p className="text-secondary">Search for a location to see the forecast.</p>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="forecast-view">
        <h1>Forecast</h1>
        <div className="forecast-loading glass-panel">
          <div className="loading-spinner" />
          <p>Loading forecast…</p>
        </div>
      </section>
    );
  }

  if (error) {
    const isPlanLimit = error.toLowerCase().includes('limit') || error.toLowerCase().includes('plan');
    return (
      <section className="forecast-view">
        <h1>Forecast</h1>
        <div className="forecast-error glass-panel">
          <p>{error}</p>
          {isPlanLimit && (
            <p className="forecast-upgrade">
              Multi-day forecast is available on Professional and above plans.
              <a href="https://weatherstack.com/product" target="_blank" rel="noopener noreferrer">
                View plans
              </a>
            </p>
          )}
        </div>
      </section>
    );
  }

  if (!data?.forecast) {
    return (
      <section className="forecast-view">
        <h1>Forecast</h1>
        <p className="text-secondary">No forecast data for this location.</p>
      </section>
    );
  }

  const days = Object.entries(data.forecast)
    .map(([d, day]) => ({ ...day, date: d }))
    .sort((a, b) => a.date.localeCompare(b.date));

  return (
    <section className="forecast-view">
      <h1>Forecast</h1>
      {data.location && (
        <p className="forecast-location text-secondary">
          {[data.location.name, data.location.region, data.location.country].filter(Boolean).join(', ')}
        </p>
      )}
      <div className="forecast-grid">
        {days.map((day) => (
          <GlassCard key={day.date} title={formatDate(day.date)} className="forecast-day-card">
            <div className="forecast-day-temps">
              <span className="forecast-day-max">{formatTemp(day.maxtemp, units)}</span>
              <span className="forecast-day-min">{formatTemp(day.mintemp, units)}</span>
            </div>
            <p className="forecast-day-avg">Avg {formatTemp(day.avgtemp, units)}</p>
            {day.uv_index != null && <p className="forecast-day-uv">UV {day.uv_index}</p>}
            {day.hourly && day.hourly.length > 0 && (
              <div className="forecast-hourly">
                <span className="forecast-hourly-label">Hourly</span>
                <ul className="forecast-hourly-list">
                  {day.hourly.slice(0, 6).map((h) => (
                    <li key={h.time}>
                      {h.time} {formatTemp(h.temperature, units)}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </GlassCard>
        ))}
      </div>
    </section>
  );
}
