// ============================================================================
// SUPPLY SHOP LINKS (affiliate) — remote config, off until set up
// ----------------------------------------------------------------------------
// More › Supplies shows a curated list of well-made homestead gear
// (src/supplyPicks.js) and a short list of trusted shops. Affiliate tracking
// is added at runtime from the app_config row id = "shop_links", so programs
// can be joined, changed or dropped without an app update:
//
//   { "enabled": true,              // master switch; anything else = hidden
//     "showUntracked": true,        // optional, default true (see below)
//     "shops": {                    // optional, per shop id in SHOPS below
//       "tractor_supply": { "link": "https://<homepage tracking link>",
//                           "deeplink": "https://<network>/...{url}..." },
//       "amazon":         { "param": "tag=yourtag-20" },
//       "chewy":          { "deeplink": "https://chewy.sjv.io/c/111/222/333?u={url}" }
//     },
//     "hide": ["pick-id", ...],     // optional: pick ids to leave out
//     "links": { "true_leaf": "https://..." }   // older form, still read:
//   }                                           //  = shops.<id>.link
//
// Per shop, the first that is set wins for product links:
//   deeplink  network template; {url} becomes the URL-encoded product URL
//             (Awin "ued=", Impact "u=", Pepperjam/Ascend "url=",
//             Partnerize "https://prf.hn/click/camref:XXXX/destination:{url}")
//   param     query string added to the product URL, e.g. "tag=xxx-20"
//             (Amazon), "rfsn=123.abc" (Refersion, My Pet Chicken) or
//             "sca_ref=123.abc" (UpPromote, Hatching Time)
//   (none)    the product links plain, untracked
// `link` is the shop's homepage tracking link, used for "Shop by store".
//
// showUntracked (default true): picks from shops with no deeplink/param
// still show (plain links are still useful to people). false = only tracked
// picks show. A shop is listed under "Shop by store" only with a `link`.
//
// Safety: every final URL must be https and go to that shop's own domain(s)
// or to a known affiliate-network domain (NETWORK_DOMAINS). Anything else in
// the config is ignored and the plain product link is used instead, so a
// typo can never send people somewhere odd.
//
// No row, enabled != true, or nothing to show → Supplies doesn't show at
// all. The disclosure below always shows with the links (FTC rules).
// ============================================================================

import { supabase, isSupabaseConfigured } from './supabase.js';
import { SUPPLY_PICKS, PICK_GROUPS } from './supplyPicks.js';

export const SHOP_DISCLOSURE = 'Some of these are affiliate links: Henalytics may earn a small commission when you buy, at no extra cost to you. It helps keep the app free. We only list gear we think is worth the money.';

// Shops, by what homesteaders shop for. The id is the key in the config.
export const SHOP_GROUPS = [
  { id: 'farm', title: 'Feed & farm supplies' },
  { id: 'poultry', title: 'Chicks & poultry' },
  { id: 'garden', title: 'Seeds & garden' },
  { id: 'kitchen', title: 'Canning & homestead kitchen' },
  { id: 'animals', title: 'Animal care' },
  { id: 'other', title: 'More' },
];
export const SHOPS = [
  { id: 'tractor_supply', group: 'farm', name: 'Tractor Supply', blurb: 'Feed, fencing, bedding and barn supplies', domains: ['tractorsupply.com'] },
  { id: 'premier1', group: 'farm', name: 'Premier 1 Supplies', blurb: 'Electric netting and sheep and goat gear', domains: ['premier1supplies.com'] },
  { id: 'my_pet_chicken', group: 'poultry', name: 'My Pet Chicken', blurb: 'Chicks, coops, feeders and waterers', domains: ['mypetchicken.com'] },
  { id: 'hatching_time', group: 'poultry', name: 'Hatching Time', blurb: 'Incubators, brooders and hatching gear', domains: ['hatchingtime.com'] },
  { id: 'true_leaf', group: 'garden', name: 'True Leaf Market', blurb: 'Heirloom, organic and microgreen seeds', domains: ['trueleafmarket.com'] },
  { id: 'lehmans', group: 'kitchen', name: "Lehman's", blurb: 'Canning, cast iron and old-time tools', domains: ['lehmans.com'] },
  { id: 'chewy', group: 'animals', name: 'Chewy', blurb: 'Dog, cat, horse and farm animal care', domains: ['chewy.com'] },
  { id: 'amazon', group: 'other', name: 'Amazon', blurb: 'Everything else', domains: ['amazon.com', 'amzn.to'] },
];
const SHOP_BY_ID = Object.fromEntries(SHOPS.map((s) => [s.id, s]));

// Affiliate-network click domains a deeplink/link may point at (subdomains
// included). Add here (app update) if a program uses one not listed.
export const NETWORK_DOMAINS = [
  'awin1.com', 'awin.com',                                  // Awin
  'sjv.io', 'pxf.io', 'ojrq.net', '7eer.net', 'evyy.net', 'impactradius.com', 'impact.com', // Impact
  'pntra.com', 'pntrs.com', 'pntrac.com', 'gopjn.com', 'pjtra.com', 'pjatr.com', 'pepperjamnetwork.com', 'ascendpartner.com', // Pepperjam / Ascend
  'prf.hn', 'partnerize.com',                               // Partnerize (Tractor Supply)
  'shareasale.com',                                         // ShareASale
  'anrdoezrs.net', 'tkqlhce.com', 'jdoqocy.com', 'dpbolvw.net', 'kqzyfj.com', // CJ
  'linksynergy.com',                                        // Rakuten
  'avantlink.com',                                          // AvantLink
  'refersion.com', 'goaffpro.com', 'uppromote.com',         // Shopify-store programs
];

const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const hostIn = (host, list) => list.some((d) => host === d || host.endsWith('.' + d));

function parseHttps(u) {
  if (typeof u !== 'string' || u.length > 2000 || /\s/.test(u)) return null;
  try {
    const x = new URL(u);
    return x.protocol === 'https:' && x.hostname && !x.username && !x.password ? x : null;
  } catch (e) {
    return null;
  }
}

// https and on the shop's own domain(s) (or, with networks, a network's).
export function urlOkFor(shopId, u, { networks = false } = {}) {
  const s = SHOP_BY_ID[shopId];
  const x = parseHttps(u);
  if (!s || !x) return false;
  const host = x.hostname.toLowerCase();
  return hostIn(host, s.domains) || (networks && hostIn(host, NETWORK_DOMAINS));
}

// "tag=abc-20&x=1" or "?tag=abc-20" → [["tag","abc-20"],["x","1"]]
function parseParam(p) {
  if (typeof p !== 'string' || !p.trim() || p.length > 300) return null;
  const pairs = [...new URLSearchParams(p.trim().replace(/^\?/, '')).entries()].filter(([k]) => k);
  return pairs.length ? pairs : null;
}

// Normalized config, or null when the Supplies tab is off.
export function readShopConfig(v) {
  if (!isObj(v) || v.enabled !== true) return null;
  const shops = {};
  const legacy = isObj(v.links) ? v.links : {};
  const per = isObj(v.shops) ? v.shops : {};
  for (const s of SHOPS) {
    const c = isObj(per[s.id]) ? per[s.id] : {};
    const out = {};
    const link = c.link != null ? c.link : legacy[s.id];
    if (urlOkFor(s.id, link, { networks: true })) out.link = link;
    if (typeof c.deeplink === 'string' && c.deeplink.includes('{url}')) {
      // Check the template with a real product URL in it.
      const probe = c.deeplink.split('{url}').join(encodeURIComponent(`https://www.${s.domains[0]}/`));
      if (urlOkFor(s.id, probe, { networks: true })) out.deeplink = c.deeplink;
    }
    const pairs = parseParam(c.param);
    if (pairs) out.param = pairs;
    shops[s.id] = out;
  }
  return {
    shops,
    showUntracked: v.showUntracked !== false,
    hide: new Set(Array.isArray(v.hide) ? v.hide.filter((x) => typeof x === 'string') : []),
  };
}

// Tracked URL for one product, or { url: plain, tracked: false }.
// null when the product URL itself isn't an https URL on the shop's domain.
export function wrapProductUrl(shopId, productUrl, shopCfg) {
  if (!urlOkFor(shopId, productUrl)) return null;
  const c = shopCfg || {};
  if (c.deeplink) {
    const u = c.deeplink.split('{url}').join(encodeURIComponent(productUrl));
    if (urlOkFor(shopId, u, { networks: true })) return { url: u, tracked: true };
  }
  if (c.param) {
    const x = new URL(productUrl);
    for (const [k, val] of c.param) x.searchParams.set(k, val);
    const u = x.toString();
    if (urlOkFor(shopId, u)) return { url: u, tracked: true };
  }
  return { url: productUrl, tracked: false };
}

// What the Supplies screen shows: { picks, shops }, or null when it's off
// or there's nothing to show.
export function suppliesFromConfig(v, picks = SUPPLY_PICKS) {
  const cfg = readShopConfig(v);
  if (!cfg) return null;
  const groupIds = new Set(PICK_GROUPS.map((g) => g.id));
  const outPicks = [];
  for (const p of picks) {
    if (!p || cfg.hide.has(p.id) || !groupIds.has(p.group) || !SHOP_BY_ID[p.shop]) continue;
    const w = wrapProductUrl(p.shop, p.url, cfg.shops[p.shop]);
    if (!w || (!w.tracked && !cfg.showUntracked)) continue;
    outPicks.push({ ...p, url: w.url, tracked: w.tracked, shopName: SHOP_BY_ID[p.shop].name });
  }
  const outShops = SHOPS.filter((s) => cfg.shops[s.id].link).map(({ domains, ...s }) => ({ ...s, url: cfg.shops[s.id].link }));
  if (!outPicks.length && !outShops.length) return null;
  return { picks: outPicks, shops: outShops };
}

// Older name: just the shop list ([] when off).
export function shopsFromConfig(v) {
  const r = suppliesFromConfig(v, []);
  return r ? r.shops : [];
}

let _p = null;
export function loadShopLinks() {
  if (!isSupabaseConfigured || !supabase) return Promise.resolve(null);
  if (!_p) {
    _p = supabase.from('app_config').select('value').eq('id', 'shop_links').maybeSingle()
      .then(({ data, error }) => (error ? null : suppliesFromConfig(data && data.value)))
      .catch(() => null);
  }
  return _p;
}
