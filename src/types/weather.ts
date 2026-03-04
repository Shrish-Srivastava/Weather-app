/* Weatherstack API response types – aligned with actual API JSON */

export type Units = 'm' | 'f' | 's';

export interface WeatherstackError {
  code: number;
  type: string;
  info: string;
}

export interface CurrentWeatherCondition {
  text: string;
  icon: string;
  code: number;
}

export interface CurrentLocation {
  name: string;
  country: string;
  region: string;
  lat: string;
  lon: string;
  timezone_id: string;
  localtime: string;
  localtime_epoch: number;
  utc_offset: string;
}

export interface CurrentWeatherData {
  observation_time: string;
  temperature: number;
  weather_code: number;
  weather_icons: string[];
  weather_descriptions: string[];
  wind_speed: number;
  wind_degree: number;
  wind_dir: string;
  pressure: number;
  precip: number;
  humidity: number;
  cloudcover: number;
  feelslike: number;
  uv_index: number;
  visibility: number;
  is_day: string;
}

export interface CurrentResponse {
  success?: boolean;
  error?: WeatherstackError;
  request?: { type: string; query: string; language: string; unit: string };
  location?: CurrentLocation;
  current?: CurrentWeatherData;
}

/* Forecast */
export interface ForecastDay {
  date: string;
  date_epoch: number;
  maxtemp: number;
  mintemp: number;
  avgtemp: number;
  totalsnow: number;
  sunhour: number;
  uv_index: number;
  hourly?: ForecastHour[];
}

export interface ForecastHour {
  time: string;
  temperature: number;
  weather_code: number;
  weather_icons: string[];
  weather_descriptions: string[];
  wind_speed: number;
  wind_degree: number;
  wind_dir: string;
  pressure: number;
  precip: number;
  humidity: number;
  cloudcover: number;
  feelslike: number;
  chanceofrain: number;
  chanceofsnow: number;
  visibility: number;
}

export interface ForecastResponse {
  success?: boolean;
  error?: WeatherstackError;
  request?: { type: string; query: string; language: string; unit: string };
  location?: CurrentLocation;
  current?: CurrentWeatherData;
  forecast?: Record<string, ForecastDay>;
}

/* Historical */
export interface HistoricalDay {
  date: string;
  date_epoch: number;
  maxtemp: number;
  mintemp: number;
  avgtemp: number;
  totalsnow: number;
  sunhour: number;
  uv_index: number;
  hourly?: HistoricalHour[];
}

export interface HistoricalHour {
  time: string;
  temperature: number;
  weather_code: number;
  weather_icons: string[];
  weather_descriptions: string[];
  wind_speed: number;
  wind_degree: number;
  wind_dir: string;
  pressure: number;
  precip: number;
  humidity: number;
  cloudcover: number;
  feelslike: number;
  visibility: number;
}

export interface HistoricalResponse {
  success?: boolean;
  error?: WeatherstackError;
  request?: { type: string; query: string; historical_date: string; unit: string };
  location?: CurrentLocation;
  historical?: Record<string, HistoricalDay>;
}

/* Marine */
export interface MarineData {
  wave_height: number;
  wave_direction: string;
  wave_period: number;
  wind_speed: number;
  wind_degree: number;
  wind_dir: string;
  visibility: number;
  pressure: number;
  water_temperature: number;
  swell_height: number;
  swell_direction: string;
  swell_period: number;
}

export interface MarineResponse {
  success?: boolean;
  error?: WeatherstackError;
  request?: { type: string; query: string; unit: string };
  marine?: Record<string, MarineData>;
}

/* Locations / Autocomplete */
export interface LocationResult {
  name?: string;
  region?: string;
  country?: string;
  lat?: number;
  lon?: number;
  timezone_id?: string;
  type?: string;
}

export interface LocationsResponse {
  success?: boolean;
  error?: WeatherstackError;
  results?: LocationResult[];
}
