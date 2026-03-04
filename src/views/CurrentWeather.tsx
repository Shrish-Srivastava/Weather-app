import { useEffect, useState } from 'react';
import { getCurrent } from '../api/endpoints';
import { useLocationContext } from '../contexts/LocationContext';
import { useFilters } from '../contexts/FilterContext';
import GlassCard from '../components/GlassCard';
import type { CurrentResponse } from '../types/weather';
import './CurrentWeather.css';

function formatTemp(value: number, units: string): string {
  const u = units === 'f' ? '°F' : units === 's' ? 'K' : '°C';
  return `${value}${u}`;
}

export default function CurrentWeather() {
  const { queryForApi, selected } = useLocationContext();
  const { units } = useFilters();
  const [data, setData] = useState<CurrentResponse | null>(null);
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
    getCurrent(query, units)
      .then((res) => {
        setData(res);
        setError(null);
      })
      .catch((e) => {
        setError(e instanceof Error ? e.message : 'Failed to load weather');
        setData(null);
      })
      .finally(() => setLoading(false));
  }, [query, units]);

  if (!selected && !query) {
    return (
      <section className="current-weather">
        <h1>Current Weather</h1>
        <p className="text-secondary">Search for a location above to see current conditions.</p>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="current-weather">
        <h1>Current Weather</h1>
        <div className="current-weather-loading glass-panel">
          <div className="loading-spinner" />
          <p>Loading…</p>
        </div>
      </section>
    );
  }

  if (error) {
    const isRateLimit = error === 'RATE_LIMIT' || error.toLowerCase().includes('rate') || error.toLowerCase().includes('limitation');
    return (
      <section className="current-weather">
        <h1>Current Weather</h1>
        <div className="current-weather-error glass-panel">
          {isRateLimit ? (
            <>
              <p className="current-weather-error-title">Rate limit reached</p>
              <p className="current-weather-error-desc">
                You&apos;ve made too many requests. Free plans have limited calls per month. Please wait a few minutes and try again, or check the API docs for your plan&apos;s limits.
              </p>
              <a href="https://weatherstack.com/product" target="_blank" rel="noopener noreferrer">
                View plans &amp; limits
              </a>
            </>
          ) : (
            <>
              <p>{error}</p>
              {(error.includes('limit') || error.includes('Usage')) && (
                <a href="https://weatherstack.com/product" target="_blank" rel="noopener noreferrer">
                  View plans
                </a>
              )}
            </>
          )}
        </div>
      </section>
    );
  }

  if (!data?.location || !data?.current) {
    return (
      <section className="current-weather">
        <h1>Current Weather</h1>
        <p className="text-secondary">No data returned for this location.</p>
      </section>
    );
  }

  const { location, current } = data;
  const locationName = [location.name, location.region, location.country].filter(Boolean).join(', ');

  return (
    <section className="current-weather">
      <h1>Current Weather</h1>
      <p className="current-weather-location text-secondary">{locationName}</p>

      <div className="current-weather-grid">
        <GlassCard title="Conditions" className="current-weather-hero">
          <div className="current-weather-main">
            <span className="current-weather-temp">{formatTemp(current.temperature, units)}</span>
            <span className="current-weather-feels">Feels like {formatTemp(current.feelslike, units)}</span>
            <p className="current-weather-desc">
              {current.weather_descriptions?.[0] ?? '—'}
            </p>
            {current.weather_icons?.[0] && (
              <img
                src={current.weather_icons[0]}
                alt=""
                className="current-weather-icon"
              />
            )}
          </div>
        </GlassCard>

        <GlassCard title="Wind">
          <p>{current.wind_speed} km/h, {current.wind_dir} ({current.wind_degree}°)</p>
        </GlassCard>

        <GlassCard title="Pressure">
          <p>{current.pressure} mb</p>
        </GlassCard>

        <GlassCard title="Humidity">
          <p>{current.humidity}%</p>
        </GlassCard>

        <GlassCard title="Visibility">
          <p>{current.visibility} km</p>
        </GlassCard>

        <GlassCard title="UV Index">
          <p>{current.uv_index}</p>
        </GlassCard>

        {location.localtime && (
          <GlassCard title="Local time">
            <p>{location.localtime}</p>
          </GlassCard>
        )}
      </div>
    </section>
  );
}
