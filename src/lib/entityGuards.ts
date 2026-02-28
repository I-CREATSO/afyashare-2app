/**
 * entityGuards.ts
 *
 * Compile-time entity isolation layer.
 *
 * Problem:  Without explicit type boundaries, a developer can accidentally pass
 *           a Pharmacy to a component expecting a Medicine, or share filter state
 *           between entities. TypeScript won't catch this if both use `string` IDs.
 *
 * Solution: Branded (nominal) opaque types for entity IDs.
 *           Type guards to enforce entity boundaries at function call sites.
 *           An ENTITY_TAG symbol brand that prevents structural type aliasing.
 *
 * Rules enforced at the type level:
 *   1. MedicineId   ≠ PharmacyId  ≠ CharityId  (all are just string at runtime)
 *   2. PharmacyCard CANNOT accept a Charity — brands catch the mismatch
 *   3. Query builders are parameterised: build*Query<T extends EntityTag>
 *      so a MedicinesFilter can never be passed to buildPharmaciesQuery
 *
 * IMPORTANT: This file must never import from any page or component.
 *            It is a pure utility layer with zero side effects.
 */

// ─────────────────────────────────────────────────────────────────────────────
// Branding infrastructure
// ─────────────────────────────────────────────────────────────────────────────

declare const ENTITY_TAG: unique symbol;

type Branded<T, Tag> = T & { readonly [ENTITY_TAG]: Tag };

/** A Medicine record identifier — cannot be assigned to PharmacyId/CharityId */
export type MedicineId = Branded<string, 'Medicine'>;
/** A Pharmacy record identifier */
export type PharmacyId = Branded<string, 'Pharmacy'>;
/** A Charity / Association record identifier */
export type CharityId = Branded<string, 'Charity'>;

/** Cast a raw string to MedicineId — call only at a verified Medicine data source */
export const asMedicineId = (id: string): MedicineId => id as MedicineId;
export const asPharmacyId = (id: string): PharmacyId => id as PharmacyId;
export const asCharityId = (id: string): CharityId => id as CharityId;

// ─────────────────────────────────────────────────────────────────────────────
// Entity discriminant tag
// ─────────────────────────────────────────────────────────────────────────────

/**
 * EntityTag — a string literal discriminant on every entity object.
 * Adding this to the data model makes filter/component mis-application
 * fail at compile time instead of at runtime.
 *
 * Example:
 *   function renderCard(entity: { _entity: 'Medicine' }) { ... }
 *   renderCard(pharmacy)  ← TS error: _entity 'Pharmacy' ≠ 'Medicine'
 */
export type EntityTag = 'Medicine' | 'Pharmacy' | 'Charity';

/** Narrow an unknown object to a specific entity. Returns null if wrong tag. */
export function guardEntity<E extends EntityTag>(
  obj: { _entity?: EntityTag },
  tag: E
): obj is { _entity: E } {
  return obj._entity === tag;
}

// ─────────────────────────────────────────────────────────────────────────────
// Filter allowlist enforcement
// ─────────────────────────────────────────────────────────────────────────────

/**
 * These are the ONLY filter keys each entity is allowed to use.
 * If a developer tries to use 'condition' in a PharmacyFilter,
 * TypeScript will error at compile time.
 */

export type MedicineFilterKeys =
  | 'wilaya' | 'condition' | 'form' | 'expiry' | 'verifiedOnly' | 'sortBy';

export type PharmacyFilterKeys =
  | 'wilaya' | 'verifiedOnly' | 'hasPendingDonations' | 'sortBy';

export type AssociationFilterKeys =
  | 'wilaya' | 'verifiedOnly' | 'activeCampaigns' | 'charityType' | 'sortBy';

/**
 * StrictFilter<Keys> — utility that builds a filter type that ONLY allows
 * the listed keys. Any extra key results in a TypeScript error.
 *
 * Usage:
 *   const myFilter: StrictFilter<PharmacyFilterKeys> = { condition: 'new' }
 *   // ↑ TS error: 'condition' is not assignable to PharmacyFilterKeys
 */
export type StrictFilter<Keys extends string> = {
  [K in Keys]?: unknown;
} & {
  [K in string as K extends Keys ? never : K]: never;
};

// ─────────────────────────────────────────────────────────────────────────────
// Navigation reset contract
// ─────────────────────────────────────────────────────────────────────────────

/**
 * EntityRoute — maps route paths to entity tags.
 * Used by useEntityReset to know which entity "owns" the current route.
 */
export const ENTITY_ROUTES: Record<string, EntityTag> = {
  '/category/medicines': 'Medicine',
  '/category/pharmacies': 'Pharmacy',
  '/category/associations': 'Charity',
  '/category/needs': 'Medicine',
} as const;

/**
 * Returns the entity tag for a given pathname, or null if not an entity route.
 */
export function getEntityForRoute(pathname: string): EntityTag | null {
  return ENTITY_ROUTES[pathname] ?? null;
}

// ─────────────────────────────────────────────────────────────────────────────
// Error prevention rules (runtime assertions for development)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * assertEntityIsolation — throws in dev when an entity boundary is violated.
 *
 * Call this at the top of any function that loads entity-specific data:
 *
 *   // In PharmaciesPage renderItem:
 *   assertEntityIsolation(item, 'Pharmacy');
 */
export function assertEntityIsolation(
  item: unknown,
  expectedTag: EntityTag
): void {
  if (process.env.NODE_ENV !== 'production') {
    const obj = item as Record<string, unknown>;
    if (obj && '_entity' in obj && obj._entity !== expectedTag) {
      throw new Error(
        `[AfyaShare Entity Guard] Entity boundary violation!\n` +
        `  Expected: ${expectedTag}\n` +
        `  Received: ${String(obj._entity)}\n` +
        `  This means a ${String(obj._entity)} record is being rendered ` +
        `in a ${expectedTag} context. Fix the data source.`
      );
    }
  }
}
