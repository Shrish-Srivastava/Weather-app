import { useState, useRef, useEffect, useCallback } from 'react';
import { getLocations } from '../api/endpoints';
import { useLocationContext, selectedFromResult } from '../contexts/LocationContext';
import type { LocationResult } from '../types/weather';
import './SearchBar.css';

const DEBOUNCE_MS = 300;
const MIN_QUERY_LENGTH = 2;

export default function SearchBar() {
  const { selected, setSelected } = useLocationContext();
  const [query, setQuery] = useState(selected?.query ?? '');
  const [suggestions, setSuggestions] = useState<LocationResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selected) setQuery(selected.query);
  }, [selected]);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchSuggestions = useCallback(async (q: string) => {
    if (q.length < MIN_QUERY_LENGTH) {
      setSuggestions([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await getLocations(q);
      if (res.results && Array.isArray(res.results)) {
        setSuggestions(res.results.slice(0, 8));
        setOpen(true);
      } else {
        setSuggestions([]);
        setOpen(true);
      }
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Search failed';
      setError(message);
      setSuggestions([]);
      setOpen(true);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleInputChange = (value: string) => {
    setQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (value.length < MIN_QUERY_LENGTH) {
      setSuggestions([]);
      setOpen(false);
      return;
    }
    debounceRef.current = setTimeout(() => fetchSuggestions(value), DEBOUNCE_MS);
  };

  const handleSelect = (r: LocationResult) => {
    setSelected(selectedFromResult(r, query));
    setSuggestions([]);
    setOpen(false);
    setError(null);
  };

  const displayValue = query;
  const placeholder = 'Search city, region, or ZIP...';

  return (
    <div className="search-bar" ref={wrapperRef}>
      <div className="search-bar-input-wrap glass-panel">
        <span className="search-bar-icon" aria-hidden>⌕</span>
        <input
          type="text"
          className="search-bar-input"
          value={displayValue}
          onChange={(e) => handleInputChange(e.target.value)}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          placeholder={placeholder}
          aria-label="Search location"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls="search-suggestions"
        />
        {loading && <span className="search-bar-spinner" aria-hidden />}
      </div>
      {error && (
        <div className="search-bar-fallback search-bar-error-fallback glass-panel">
          <p className="search-bar-error">
            {error === 'RATE_LIMIT' || error.toLowerCase().includes('rate') || error.toLowerCase().includes('limitation')
              ? "Rate limit reached. Wait a few minutes, or use your search for current weather below (requests are cached to save quota)."
              : "Location search isn't available on your plan. You can still get current weather for your search."}
          </p>
          <button
            type="button"
            className="search-bar-use-query"
            onClick={() => {
              setSelected({ query: query.trim() });
              setOpen(false);
              setError(null);
            }}
          >
            Use &quot;{query}&quot; as location
          </button>
        </div>
      )}
      {open && suggestions.length > 0 && (
        <ul id="search-suggestions" className="search-bar-dropdown glass-panel" role="listbox">
          {suggestions.map((r, i) => (
            <li
              key={`${r.name}-${r.region}-${i}`}
              role="option"
              className="search-bar-option"
              onClick={() => handleSelect(r)}
            >
              {[r.name, r.region, r.country].filter(Boolean).join(', ') || query}
            </li>
          ))}
        </ul>
      )}
      {open && suggestions.length === 0 && query.length >= MIN_QUERY_LENGTH && !loading && !error && (
        <div className="search-bar-fallback glass-panel">
          <p className="search-bar-hint">No suggestions. You can use your search as the location for Current weather.</p>
          <button
            type="button"
            className="search-bar-use-query"
            onClick={() => {
              setSelected({ query: query.trim() });
              setOpen(false);
            }}
          >
            Use &quot;{query}&quot; as location
          </button>
        </div>
      )}
    </div>
  );
}
