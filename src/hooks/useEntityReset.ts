/**
 * useEntityReset.ts
 *
 * Listens to React Router location changes and fires a callback
 * whenever the user navigates AWAY from the entity page.
 *
 * Purpose: clean navigation stack — when a user switches from
 *   /category/pharmacies  →  /category/medicines,
 *   the Pharmacies slice unmounts (state destroyed in memory),
 *   and this hook fires resetFn() so that persistent localStorage
 *   state is ALSO cleared when explicitly requested.
 *
 * Usage:
 *   // Inside MedicinesPage:
 *   useEntityReset('/category/medicines', resetFilters);
 *   // resetFilters will be called if the user navigates anywhere else
 *
 * By default: resets only when navigating to a DIFFERENT entity page.
 * Does NOT reset when navigating to /medicine/:id (a sub-route of the entity).
 */
import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { ENTITY_ROUTES } from '@/lib/entityGuards';

type ResetMode =
  | 'on_entity_switch'   // default: reset only when switching to another entity category
  | 'on_any_leave';       // reset whenever user leaves this entity's route

export function useEntityReset(
  myPath: string,
  resetFn: () => void,
  mode: ResetMode = 'on_entity_switch'
): void {
  const location = useLocation();
  const prevPath = useRef<string>(location.pathname);
  const resetFnRef = useRef(resetFn);
  resetFnRef.current = resetFn;

  useEffect(() => {
    const current = location.pathname;
    const previous = prevPath.current;

    if (current !== previous) {
      const isLeavingMyRoute = previous === myPath || previous.startsWith(myPath + '/');
      if (isLeavingMyRoute) {
        const isGoingToAnotherEntity = mode === 'on_entity_switch'
          ? Object.keys(ENTITY_ROUTES).includes(current) && current !== myPath
          : true;

        if (isGoingToAnotherEntity) {
          // User switched to another entity — reset filter state
          resetFnRef.current();
        }
      }
      prevPath.current = current;
    }
  }, [location.pathname, myPath, mode]);
}
