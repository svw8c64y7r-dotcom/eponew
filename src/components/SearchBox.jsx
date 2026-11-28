import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { INITIAL_SERVICE_REQUESTS } from '../lib/mockData';

/**
 * Light‑weight client‑side search component.
 * - Indexed on mount using simple case‑insensitive substring matching
 *   (searches `title` and `service_type`).
 * - Shows a dropdown of up to 5 results.
 * - Clicking a result navigates to the Services page.
 * - Closes on click outside or Escape key.
 * - No external dependencies, so it works offline.
 */
export default function SearchBox() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const containerRef = useRef(null);

  // Simple search: filter items where title or service_type includes the query
  const performSearch = (q) => {
    const lowered = q.toLowerCase();
    const filtered = INITIAL_SERVICE_REQUESTS.filter(
      (item) =>
        item.title.toLowerCase().includes(lowered) ||
        item.service_type.toLowerCase().includes(lowered)
    ).slice(0, 5);
    setResults(filtered);
  };

  useEffect(() => {
    if (query.trim() === '') {
      setResults([]);
      return;
    }
    performSearch(query);
  }, [query]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setResults([]);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setResults([]);
    }
  };

  return (
    <div className="relative" ref={containerRef} onKeyDown={handleKeyDown}>
      <input
        type="search"
        placeholder="Search services…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-48 md:w-64 px-3 py-1.5 rounded-full bg-light border border-border text-text placeholder:text-muted focus:outline-none focus:border-primary transition"
        aria-label="Search site"
      />
      {results.length > 0 && (
        <ul className="absolute top-full left-0 mt-1 w-full bg-body rounded-md shadow-lg border border-border max-h-60 overflow-y-auto z-20">
          {results.map((item) => (
            <li key={item.id} className="px-3 py-2 hover:bg-light transition">
              <Link to="/services" className="block text-sm text-text-dark" onClick={() => setResults([])}>
                {item.title}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
