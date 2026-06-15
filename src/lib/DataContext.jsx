import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from './supabase.js';

// Maps Supabase rows (snake_case, *_fr/*_ar columns) onto the shapes the UI
// components already expect from the old src/data.js (fr/ar keys, nested
// job/tags/about objects, `cat`/`wilaya` ids).

const mapCategory = (c) => ({
  id: c.id,
  icon: c.icon,
  colorScheme: c.color_scheme,
  fr: c.name_fr,
  ar: c.name_ar,
  count: c.display_count,
});

const mapWilaya = (w) => ({ id: w.id, fr: w.name_fr, ar: w.name_ar });

const mapProvider = (p) => ({
  id: p.id,
  name: p.name,
  avatar: p.avatar_url ?? null,
  cat: p.category_id,
  wilaya: p.wilaya_id,
  rating: Number(p.rating),
  jobs: p.jobs,
  years: p.years,
  verified: p.verified,
  job: { fr: p.job_fr, ar: p.job_ar },
  tags: { fr: p.tags_fr ?? [], ar: p.tags_ar ?? [] },
  about: { fr: p.about_fr, ar: p.about_ar },
  reviews: (p.reviews ?? []).map((r) => ({
    name: r.author_name,
    rating: r.rating,
    fr: r.body_fr,
    ar: r.body_ar,
  })),
});

// Insert a lead. RLS allows anonymous INSERT of a valid 'new' row; when a
// customer is logged in we stamp their id so it shows up in their history.
export async function submitQuote({
  cat,
  wilaya,
  urgency,
  name,
  phone,
  desc,
  providerId = null,
  customerId = null,
}) {
  const { error } = await supabase.from('quote_requests').insert({
    category_id: cat || null,
    wilaya_id: wilaya || null,
    provider_id: providerId,
    customer_id: customerId,
    urgency,
    customer_name: name,
    phone,
    description: desc,
  });
  if (error) throw error;
}

const DataContext = createContext({
  categories: [],
  wilayas: [],
  providers: [],
  loading: true,
  error: null,
});

export function DataProvider({ children }) {
  const [state, setState] = useState({
    categories: [],
    wilayas: [],
    providers: [],
    loading: true,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const [cats, wils, pros] = await Promise.all([
        supabase.from('categories').select('*').order('sort_order'),
        supabase.from('wilayas').select('*').order('sort_order'),
        supabase
          .from('providers')
          .select('*, reviews(*)')
          .order('verified', { ascending: false })
          .order('rating', { ascending: false }),
      ]);

      if (cancelled) return;

      const error = cats.error || wils.error || pros.error || null;
      if (error) {
        console.error('[khidmaty] Failed to load data from Supabase:', error);
      }

      setState({
        categories: (cats.data ?? []).map(mapCategory),
        wilayas: (wils.data ?? []).map(mapWilaya),
        providers: (pros.data ?? []).map(mapProvider),
        loading: false,
        error,
      });
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return <DataContext.Provider value={state}>{children}</DataContext.Provider>;
}

export function useData() {
  return useContext(DataContext);
}
