// ============================================================================
// SUPPLY SHOP LINKS (affiliate) — remote config, off until set up
// ----------------------------------------------------------------------------
// More › Supplies lists trusted shops for feed, chicks, seeds, canning and
// animal care. Each link is an affiliate link, so Henalytics earns a small
// commission at no cost to the buyer. The tracking links live in the
// app_config row id = "shop_links", so shops can be added, changed or
// switched off without an app update:
//
//   { "enabled": true,
//     "links": {
//       "tractor_supply": "https://...your tracking link...",
//       "true_leaf":      "https://..."
//     } }
//
// Only shops in SHOPS below with an https link show. No row, enabled != true
// or no links → the Supplies row doesn't show at all. The disclosure below
// always shows with the links (FTC rules require it).
// ============================================================================

import { supabase, isSupabaseConfigured } from './supabase.js';

export const SHOP_DISCLOSURE = 'These are affiliate links: Henalytics may earn a small commission when you buy, at no extra cost to you. It helps keep the app free.';

// Shops with affiliate programs, by what homesteaders shop for. The id is
// the key in the app_config links.
export const SHOP_GROUPS = [
  { id: 'farm', title: 'Feed & farm supplies' },
  { id: 'poultry', title: 'Chicks & poultry' },
  { id: 'garden', title: 'Seeds & garden' },
  { id: 'kitchen', title: 'Canning & homestead kitchen' },
  { id: 'animals', title: 'Animal care' },
  { id: 'other', title: 'More' },
];
export const SHOPS = [
  { id: 'tractor_supply', group: 'farm', name: 'Tractor Supply', blurb: 'Feed, fencing, bedding and barn supplies' },
  { id: 'my_pet_chicken', group: 'poultry', name: 'My Pet Chicken', blurb: 'Chicks, coops, feeders and waterers' },
  { id: 'hatching_time', group: 'poultry', name: 'Hatching Time', blurb: 'Incubators, brooders and hatching gear' },
  { id: 'true_leaf', group: 'garden', name: 'True Leaf Market', blurb: 'Heirloom, organic and microgreen seeds' },
  { id: 'lehmans', group: 'kitchen', name: "Lehman's", blurb: 'Canning, cast iron and old-time tools' },
  { id: 'chewy', group: 'animals', name: 'Chewy', blurb: 'Dog, cat, horse and farm animal care' },
  { id: 'amazon', group: 'other', name: 'Amazon', blurb: 'Everything else' },
];

const okUrl = (u) => typeof u === 'string' && /^https:\/\/[^\s]+$/i.test(u) && u.length < 2000;

// Shops to show, in SHOPS order, each with its link. [] when off.
export function shopsFromConfig(v) {
  if (!v || typeof v !== 'object' || v.enabled !== true || !v.links || typeof v.links !== 'object') return [];
  return SHOPS.filter((s) => okUrl(v.links[s.id])).map((s) => ({ ...s, url: v.links[s.id] }));
}

let _p = null;
export function loadShopLinks() {
  if (!isSupabaseConfigured || !supabase) return Promise.resolve([]);
  if (!_p) {
    _p = supabase.from('app_config').select('value').eq('id', 'shop_links').maybeSingle()
      .then(({ data, error }) => (error ? [] : shopsFromConfig(data && data.value)))
      .catch(() => []);
  }
  return _p;
}
