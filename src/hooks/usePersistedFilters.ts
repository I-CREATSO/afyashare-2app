/**
 * usePersistedFilters.ts
 *
 * Custom hook that syncs a filter object with localStorage.
 * Each entity page uses a unique storageKey so state never bleeds across entities.
 *
 * Features:
 *  - Reads initial value from localStorage (or uses provided default)
 *  - Writes every change back to localStorage immediately
 *  - Exports a typed `setFilters` setter identical to useState's
 */
import { useState, useCallback, useEffect } from 'react';

export function usePersistedFilters<T extends object>(
  storageKey: string,
  defaultFilters: T
): [T, (update: T | ((prev: T) => T)) => void, () => void] {
  const [filters, setFiltersInternal] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        // Merge with defaults so new filter keys are always present
        return { ...defaultFilters, ...JSON.parse(saved) };
      }
    } catch {
      /* ignore parse errors */
    }
    return defaultFilters;
  });

  // Persist every change
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(filters));
    } catch {
      /* ignore storage quota errors */
    }
  }, [filters, storageKey]);

  const setFilters = useCallback(
    (update: T | ((prev: T) => T)) => {
      setFiltersInternal(prev =>
        typeof update === 'function' ? (update as (p: T) => T)(prev) : update
      );
    },
    []
  );

  const resetFilters = useCallback(() => {
    setFiltersInternal(defaultFilters);
    try { localStorage.removeItem(storageKey); } catch { /* ignore */ }
  }, [storageKey, defaultFilters]);

  return [filters, setFilters, resetFilters];
}
