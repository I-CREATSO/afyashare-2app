/**
 * createEntitySlice.tsx
 *
 * Factory that produces a fully isolated, self-contained React Context "slice"
 * for any entity's filter state. This is the React equivalent of a Redux slice
 * — each entity gets its own Context tree, its own state, and its own actions.
 *
 * Key properties:
 *   - State is scoped to the entity's Provider lifetime
 *   - When the entity page unmounts (user navigates away), state is destroyed
 *   - UNLESS localStorage persistence is enabled (usePersistedFilters)
 *   - Components inside the Provider access state via useEntityFilters()
 *   - Zero prop drilling — filter state is context-injected
 *   - Cross-entity contamination is impossible: each slice has a unique Context
 *
 * Usage:
 *   const MedicinesSlice = createEntitySlice<MedicinesFilter>('medicines', DEFAULT);
 *
 *   // In MedicinesPage (self-wraps):
 *   return <MedicinesSlice.Provider> ... </MedicinesSlice.Provider>
 *
 *   // In any child component:
 *   const { filters, setFilters, resetFilters } = MedicinesSlice.useSlice();
 */

import React, {
  createContext, useContext, useCallback, useMemo,
  type ReactNode,
} from 'react';
import { usePersistedFilters } from '@/hooks/usePersistedFilters';

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

export interface EntitySliceState<F extends object> {
  filters: F;
  setFilters: (update: F | ((prev: F) => F)) => void;
  resetFilters: () => void;
  /** Total result count — set by the page after querying */
  resultCount: number;
  setResultCount: (n: number) => void;
  /** Search query — shared within entity, isolated from other entities */
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

export interface EntitySlice<F extends object> {
  /** Context object (use only for advanced composition) */
  Context: React.Context<EntitySliceState<F> | null>;
  /** Provider — wrap the entity page with this */
  Provider: (props: { children: ReactNode; defaultFilters: F; storageKey: string }) => React.JSX.Element;
  /** Hook — use inside any descendant of Provider */
  useSlice: () => EntitySliceState<F>;
}

// ─────────────────────────────────────────────────────────────────────────────
// Factory
// ─────────────────────────────────────────────────────────────────────────────

/**
 * createEntitySlice<F>()
 *
 * Generic factory. Call once per entity at module level.
 * Returns { Provider, useSlice, Context }.
 */
export function createEntitySlice<F extends object>(
  entityName: string
): EntitySlice<F> {
  // Each call produces a NEW, unique Context — no sharing between entities
  const Context = createContext<EntitySliceState<F> | null>(null);
  Context.displayName = `EntitySlice_${entityName}`;

  function Provider({
    children,
    defaultFilters,
    storageKey,
  }: {
    children: ReactNode;
    defaultFilters: F;
    storageKey: string;
  }): React.JSX.Element {
    const [filters, setFilters, resetFilters] = usePersistedFilters<F>(
      storageKey,
      defaultFilters
    );

    const [resultCount, setResultCount] = React.useState(0);
    const [searchQuery, setSearchQuery] = React.useState('');

    const value = useMemo<EntitySliceState<F>>(
      () => ({
        filters,
        setFilters,
        resetFilters,
        resultCount,
        setResultCount,
        searchQuery,
        setSearchQuery,
      }),
      [filters, setFilters, resetFilters, resultCount, searchQuery]
    );

    return <Context.Provider value={value}>{children}</Context.Provider>;
  }

  function useSlice(): EntitySliceState<F> {
    const ctx = useContext(Context);
    if (!ctx) {
      throw new Error(
        `[AfyaShare] useSlice() called outside of EntitySlice_${entityName}.Provider.\n` +
        `Make sure the component is a descendant of the ${entityName} page.`
      );
    }
    return ctx;
  }

  return { Context, Provider, useSlice };
}
