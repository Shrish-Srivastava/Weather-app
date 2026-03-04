import { request } from './client';
import type {
  CurrentResponse,
  ForecastResponse,
  HistoricalResponse,
  MarineResponse,
  LocationsResponse,
} from '../types/weather';

const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const currentCache = new Map<string, { data: CurrentResponse; until: number }>();

function getCacheKey(query: string, units: string): string {
  return `${query.toLowerCase().trim()}|${units}`;
}

export function getCurrent(query: string, units: 'm' | 'f' | 's' = 'm'): Promise<CurrentResponse> {
  const key = getCacheKey(query, units);
  const cached = currentCache.get(key);
  if (cached && Date.now() < cached.until) {
    return Promise.resolve(cached.data);
  }
  return request<CurrentResponse>('/current', { query, units }).then((data) => {
    currentCache.set(key, { data, until: Date.now() + CACHE_TTL_MS });
    return data;
  });
}

export function getForecast(
  query: string,
  options: { units?: 'm' | 'f' | 's'; forecast_days?: number } = {}
): Promise<ForecastResponse> {
  const { units = 'm', forecast_days = 7 } = options;
  return request<ForecastResponse>('/forecast', { query, units, forecast_days });
}

export function getHistorical(
  query: string,
  historical_date: string,
  units: 'm' | 'f' | 's' = 'm'
): Promise<HistoricalResponse> {
  return request<HistoricalResponse>('/historical', { query, historical_date, units });
}

export function getMarine(query: string, units: 'm' | 'f' | 's' = 'm'): Promise<MarineResponse> {
  return request<MarineResponse>('/marine', { query, units });
}

export function getLocations(query: string): Promise<LocationsResponse> {
  return request<LocationsResponse>('/locations', { query });
}
