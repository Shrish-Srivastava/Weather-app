const BASE_URL = 'https://api.weatherstack.com';

function getAccessKey(): string {
  const key = import.meta.env.VITE_WEATHERSTACK_ACCESS_KEY;
  if (!key) {
    throw new Error('Missing VITE_WEATHERSTACK_ACCESS_KEY in environment');
  }
  return key;
}

export interface RequestParams {
  query: string;
  units?: 'm' | 'f' | 's';
  language?: string;
  [key: string]: string | number | undefined;
}

async function request<T>(endpoint: string, params: Record<string, string | number | undefined>): Promise<T> {
  const key = getAccessKey();
  const normalized: Record<string, string> = {};
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== '') normalized[k] = String(v);
  }
  normalized.access_key = key;
  const search = new URLSearchParams(normalized);
  const url = `${BASE_URL}${endpoint}?${search.toString()}`;
  const res = await fetch(url);
  const data = (await res.json()) as T & { success?: boolean; error?: { code: number; type: string; info: string } };
  if (!res.ok) {
    const info = data?.error?.info || '';
    if (info.toLowerCase().includes('rate') || info.toLowerCase().includes('limitation')) {
      throw new Error('RATE_LIMIT');
    }
    throw new Error(info || `HTTP ${res.status}`);
  }
  if (data && 'success' in data && data.success === false && data.error) {
    const err = data.error;
    if (err.code === 101) throw new Error('Invalid API key');
    if (err.code === 104) throw new Error('RATE_LIMIT');
    const info = (err.info || err.type || 'API error').toLowerCase();
    if (info.includes('rate') || info.includes('limitation') || info.includes('limit exceeded')) {
      throw new Error('RATE_LIMIT');
    }
    throw new Error(err.info || err.type || 'API error');
  }
  return data as T;
}

export { request, getAccessKey, BASE_URL };
