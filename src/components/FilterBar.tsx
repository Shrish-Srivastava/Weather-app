import { useLocation } from 'react-router-dom';
import { useFilters } from '../contexts/FilterContext';
import type { Units } from '../contexts/FilterContext';
import './FilterBar.css';

const UNIT_OPTIONS: { value: Units; label: string }[] = [
  { value: 'm', label: 'Metric' },
  { value: 'f', label: 'Imperial' },
  { value: 's', label: 'Scientific' },
];

export default function FilterBar() {
  const pathname = useLocation().pathname;
  const {
    units,
    setUnits,
    historicalDate,
    setHistoricalDate,
    forecastDays,
    setForecastDays,
    marineLat,
    marineLon,
    setMarineCoords,
  } = useFilters();

  const isHistorical = pathname === '/historical';
  const isForecast = pathname === '/forecast';
  const isMarine = pathname === '/marine';

  return (
    <div className="filter-bar glass-panel">
      <div className="filter-bar-group">
        <label className="filter-bar-label">Units</label>
        <select
          value={units}
          onChange={(e) => setUnits(e.target.value as Units)}
          className="filter-bar-select"
          aria-label="Units"
        >
          {UNIT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      {isForecast && (
        <div className="filter-bar-group">
          <label className="filter-bar-label">Days</label>
          <select
            value={forecastDays}
            onChange={(e) => setForecastDays(parseInt(e.target.value, 10))}
            className="filter-bar-select"
            aria-label="Forecast days"
          >
            {[3, 5, 7, 10, 14].map((d) => (
              <option key={d} value={d}>
                {d} days
              </option>
            ))}
          </select>
        </div>
      )}

      {isHistorical && (
        <div className="filter-bar-group">
          <label className="filter-bar-label">Date</label>
          <input
            type="date"
            value={historicalDate}
            onChange={(e) => setHistoricalDate(e.target.value)}
            className="filter-bar-input"
            aria-label="Historical date"
          />
        </div>
      )}

      {isMarine && (
        <>
          <div className="filter-bar-group">
            <label className="filter-bar-label">Latitude</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="e.g. 40.71"
              value={marineLat}
              onChange={(e) => setMarineCoords(e.target.value, marineLon)}
              className="filter-bar-input"
              aria-label="Latitude"
            />
          </div>
          <div className="filter-bar-group">
            <label className="filter-bar-label">Longitude</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="e.g. -74.01"
              value={marineLon}
              onChange={(e) => setMarineCoords(marineLat, e.target.value)}
              className="filter-bar-input"
              aria-label="Longitude"
            />
          </div>
        </>
      )}
    </div>
  );
}
