/**
 * categoryConfigs.ts
 *
 * Entity-Driven Architecture — each entity has its OWN:
 *   - Typed data model (Medicine, Pharmacy, Charity)
 *   - Filter model (MedicinesFilter, PharmaciesFilter, AssociationsFilter)
 *   - Query builder (pure function, no UI logic)
 *   - UI metadata (CategoryMeta)
 *
 * NO shared if-condition branching in the UI layer.
 * NO cross-entity data mixing.
 */

import { Medicine, Pharmacy, Charity } from '@/lib/storage';
import { searchMedicinesUnified } from '@/lib/searchEngine';
import { Pill, Building2, Heart } from 'lucide-react';
import type { ElementType } from 'react';

// ─────────────────────────────────────────────────────────────────────────────
// ███  MEDICINES ENTITY
// ─────────────────────────────────────────────────────────────────────────────

/** Filter model — Medicines only */
export interface MedicinesFilter {
  wilaya: string;
  condition: 'all' | 'new' | 'used';
  form: 'all' | 'tablet' | 'capsule' | 'sachet' | 'syrup' | 'injection' | 'cream' | 'drops';
  expiry: 'all' | 'month1' | 'month3' | 'month6' | 'not_expiring';
  verifiedOnly: boolean;
  sortBy: 'recent' | 'expiry_soon' | 'quantity';
  type: 'donor' | 'pharmacy' | 'need';
}

export const DEFAULT_MEDICINES_FILTER: MedicinesFilter = {
  wilaya: 'all',
  condition: 'all',
  form: 'all',
  expiry: 'all',
  verifiedOnly: false,
  sortBy: 'recent',
  type: 'donor',
};

const addMonths = (n: number): Date => {
  const d = new Date();
  d.setMonth(d.getMonth() + n);
  return d;
};

/**
 * Medicines query builder.
 * Input: Medicine[] (donor records only), text query, MedicinesFilter
 * Output: filtered + sorted Medicine[]
 * NEVER returns Pharmacy or Charity records.
 */
export const buildMedicinesQuery = (
  pool: Medicine[],
  query: string,
  filters: MedicinesFilter
): Medicine[] => {
  // 1 — Text search (bilingual)
  let result: Medicine[];
  if (query.trim().length >= 2) {
    result = searchMedicinesUnified(
      query,
      filters.wilaya !== 'all' ? filters.wilaya : undefined,
      100
    ).map(r => r.item as Medicine).filter(m => m.type === filters.type);
  } else {
    result = pool.filter(m => m.type === filters.type);
  }

  // 2 — Wilaya
  if (filters.wilaya !== 'all') {
    result = result.filter(m => m.wilaya === filters.wilaya);
  }

  // 3 — Condition
  if (filters.condition !== 'all') {
    result = result.filter(m => m.condition === filters.condition);
  }

  // 4 — Pharmaceutical form
  if (filters.form !== 'all') {
    result = result.filter(m => m.medicineType === filters.form);
  }

  // 5 — Verified only
  if (filters.verifiedOnly) {
    result = result.filter(m => m.isVerified);
  }

  // 6 — Expiry window
  const now = new Date();
  if (filters.expiry === 'month1') {
    result = result.filter(m => {
      if (!m.expiryYear) return false;
      const x = new Date(+m.expiryYear, (+m.expiryMonth || 12) - 1);
      return x > now && x <= addMonths(1);
    });
  } else if (filters.expiry === 'month3') {
    result = result.filter(m => {
      if (!m.expiryYear) return false;
      const x = new Date(+m.expiryYear, (+m.expiryMonth || 12) - 1);
      return x > now && x <= addMonths(3);
    });
  } else if (filters.expiry === 'month6') {
    result = result.filter(m => {
      if (!m.expiryYear) return false;
      const x = new Date(+m.expiryYear, (+m.expiryMonth || 12) - 1);
      return x > now && x <= addMonths(6);
    });
  } else if (filters.expiry === 'not_expiring') {
    result = result.filter(m => {
      if (!m.expiryYear) return true;
      const x = new Date(+m.expiryYear, (+m.expiryMonth || 12) - 1);
      return x > addMonths(3);
    });
  }

  // 7 — Sort
  if (filters.sortBy === 'expiry_soon') {
    result = result.sort((a, b) => {
      const ea = a.expiryYear ? new Date(+a.expiryYear, (+a.expiryMonth || 12) - 1).getTime() : Infinity;
      const eb = b.expiryYear ? new Date(+b.expiryYear, (+b.expiryMonth || 12) - 1).getTime() : Infinity;
      return ea - eb;
    });
  } else if (filters.sortBy === 'quantity') {
    result = result.sort((a, b) => (b.quantity ?? 0) - (a.quantity ?? 0));
  } else {
    result = result.sort((a, b) =>
      new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime()
    );
  }

  return result;
};

// ─────────────────────────────────────────────────────────────────────────────
// ███  PHARMACIES ENTITY
// ─────────────────────────────────────────────────────────────────────────────

/** Filter model — Pharmacies only. No medicine-specific fields. */
export interface PharmaciesFilter {
  wilaya: string;
  verifiedOnly: boolean;
  hasPendingDonations: boolean;
  sortBy: 'nearest' | 'recent';
}

export const DEFAULT_PHARMACIES_FILTER: PharmaciesFilter = {
  wilaya: 'all',
  verifiedOnly: false,
  hasPendingDonations: false,
  sortBy: 'recent',
};

/**
 * Pharmacies query builder.
 * Input: Pharmacy[] (real Pharmacy entities), text query, PharmaciesFilter
 * Output: filtered + sorted Pharmacy[]
 * NEVER operates on Medicine or Charity data.
 */
export const buildPharmaciesQuery = (
  pool: Pharmacy[],
  query: string,
  filters: PharmaciesFilter
): Pharmacy[] => {
  // 1 — Text search by pharmacy name (AR or FR)
  let result: Pharmacy[];
  const q = query.trim().toLowerCase();
  if (q.length >= 2) {
    result = pool.filter(p =>
      p.nameAr.toLowerCase().includes(q) ||
      p.nameFr.toLowerCase().includes(q) ||
      p.address.toLowerCase().includes(q)
    );
  } else {
    result = [...pool];
  }

  // 2 — Wilaya
  if (filters.wilaya !== 'all') {
    result = result.filter(p => p.wilaya === filters.wilaya);
  }

  // 3 — Verified only
  if (filters.verifiedOnly) {
    result = result.filter(p => p.isVerified);
  }

  // 4 — Has pending donations (proxy: only verified pharmacies can have donations)
  if (filters.hasPendingDonations) {
    result = result.filter(p => p.isVerified);
  }

  // 5 — Sort
  if (filters.sortBy === 'recent') {
    result = result.sort((a, b) =>
      new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime()
    );
  }
  // 'nearest' sort: requires geolocation — left as-is (server-side concern)

  return result;
};

// ─────────────────────────────────────────────────────────────────────────────
// ███  ASSOCIATIONS ENTITY
// ─────────────────────────────────────────────────────────────────────────────

/** Filter model — Associations (Charities) only. No medicine-specific fields. */
export interface AssociationsFilter {
  wilaya: string;
  verifiedOnly: boolean;
  activeCampaigns: boolean;
  charityType: 'all' | 'zakat' | 'charity' | 'ngo';
  sortBy: 'recent' | 'nearest';
}

export const DEFAULT_ASSOCIATIONS_FILTER: AssociationsFilter = {
  wilaya: 'all',
  verifiedOnly: false,
  activeCampaigns: false,
  charityType: 'all',
  sortBy: 'recent',
};

/**
 * Associations query builder.
 * Input: Charity[] (real Charity entities), text query, AssociationsFilter
 * Output: filtered + sorted Charity[]
 * NEVER operates on Medicine or Pharmacy data.
 */
export const buildAssociationsQuery = (
  pool: Charity[],
  query: string,
  filters: AssociationsFilter
): Charity[] => {
  // 1 — Text search by association name (AR or FR)
  let result: Charity[];
  const q = query.trim().toLowerCase();
  if (q.length >= 2) {
    result = pool.filter(c =>
      c.nameAr.toLowerCase().includes(q) ||
      c.nameFr.toLowerCase().includes(q) ||
      (c.description ?? '').toLowerCase().includes(q)
    );
  } else {
    result = [...pool];
  }

  // 2 — Wilaya
  if (filters.wilaya !== 'all') {
    result = result.filter(c => c.wilaya === filters.wilaya);
  }

  // 3 — Verified associations only
  if (filters.verifiedOnly) {
    result = result.filter(c => c.isVerified);
  }

  // 4 — Active campaigns (proxy: verified associations are considered active)
  if (filters.activeCampaigns) {
    result = result.filter(c => c.isVerified);
  }

  // 6 — Sort
  if (filters.sortBy === 'recent') {
    result = result.sort((a, b) =>
      new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime()
    );
  }

  return result;
};

// ─────────────────────────────────────────────────────────────────────────────
// ███  UI METADATA PER CATEGORY
// ─────────────────────────────────────────────────────────────────────────────

export interface CategoryMeta {
  key: 'medicines' | 'pharmacies' | 'associations';
  icon: ElementType;
  titleAr: string;
  titleFr: string;
  subtitleAr: string;
  subtitleFr: string;
  accentColor: string;   // Tailwind text color class
  bgGradient: string;    // Tailwind gradient for header
  iconBg: string;        // Tailwind bg for icon chip
}

export const MEDICINES_META: CategoryMeta = {
  key: 'medicines',
  icon: Pill,
  titleAr: 'الأدوية',
  titleFr: 'Médicaments',
  subtitleAr: 'تبرعات الأدوية المتاحة',
  subtitleFr: 'Dons de médicaments disponibles',
  accentColor: 'text-primary',
  bgGradient: 'from-primary/10 to-primary/5',
  iconBg: 'bg-primary/15',
};

export const NEEDS_META: CategoryMeta = {
  key: 'medicines', // Reuses medicines key for logic
  icon: Pill,
  titleAr: 'الاحتياجات',
  titleFr: 'Besoins',
  subtitleAr: 'أدوية يبحث عنها مرضى أو جمعيات',
  subtitleFr: 'Médicaments recherchés',
  accentColor: 'text-amber-600',
  bgGradient: 'from-amber-500/10 to-amber-500/5',
  iconBg: 'bg-amber-500/15',
};

export const PHARMACIES_META: CategoryMeta = {
  key: 'pharmacies',
  icon: Building2,
  titleAr: 'الصيدليات',
  titleFr: 'Pharmacies',
  subtitleAr: 'صيدليات موثوقة ومعتمدة',
  subtitleFr: 'Pharmacies agréées et vérifiées',
  accentColor: 'text-blue-500',
  bgGradient: 'from-blue-500/10 to-blue-500/5',
  iconBg: 'bg-blue-500/15',
};

export const ASSOCIATIONS_META: CategoryMeta = {
  key: 'associations',
  icon: Heart,
  titleAr: 'الجمعيات',
  titleFr: 'Associations',
  subtitleAr: 'جمعيات خيرية معتمدة',
  subtitleFr: 'Associations caritatives agréées',
  accentColor: 'text-rose-500',
  bgGradient: 'from-rose-500/10 to-rose-500/5',
  iconBg: 'bg-rose-500/15',
};
