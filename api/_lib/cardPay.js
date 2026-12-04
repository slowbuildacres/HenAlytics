// ============================================================================
// cardPay.js — shared bits for optional card payments on order pages
// ----------------------------------------------------------------------------
// Used by api/card-pay.js (setup + the Stripe Connect webhook), api/order-page.js
// (sending a customer to Stripe's checkout) and api/orders.js (emails only
// mention card payments when the farm can take them).
//
// Each farm that turns this on has its OWN Stripe account connected to
// Henalytics (Standard-style). Payments are direct charges on that account,
// so the farm is the seller; Henalytics only takes its 1.5% application fee.
// Table: supabase/migrations/20261203_card_pay.sql
// ============================================================================

import crypto from 'node:crypto';

const STRIPE_API = 'https://api.stripe.com/v1';
export const ACCT_RE = /^acct_[A-Za-z0-9]{6,40}$/;
export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const CHECKOUT_ID_RE = /^cs_(test|live)_[A-Za-z0-9]{10,200}$/;

const sb = () => ({ url: process.env.SUPABASE_URL, key: process.env.SUPABASE_SERVICE_ROLE_KEY });
export async function sbRest(path, opts = {}) {
  const { url, key } = sb();
  const r = await fetch(`${url}/rest/v1/${path}`, {
    ...opts,
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Accept: 'application/json', ...(opts.headers || {}) },
  });
  if (!r.ok) throw new Error(`Supabase ${r.status}: ${(await r.text()).slice(0, 200)}`);
  return r.status === 204 ? null : r.json().catch(() => null);
}

// Card payments run on their own Stripe account (the Henalytics Payments
// Connect platform), separate from the supporter donations account, so they
// use STRIPE_CONNECT_SECRET_KEY only. Without it, card payments say "not
// available yet" instead of trying the donations account.
export const connectKey = () => process.env.STRIPE_CONNECT_SECRET_KEY || '';

// Stripe's form-encoded API. `account` makes the call on a farm's account
// (Stripe-Account header). Errors carry Stripe's HTTP status in e.status.
export async function stripe(path, params, { method = 'POST', account, idempotencyKey } = {}) {
  const body = params ? new URLSearchParams(params).toString() : undefined;
  const r = await fetch(`${STRIPE_API}${path}${method !== 'POST' && body ? `?${body}` : ''}`, {
    method,
    headers: {
      Authorization: `Bearer ${connectKey()}`,
      ...(method === 'POST' ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
      ...(account ? { 'Stripe-Account': account } : {}),
      ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
    },
    body: method === 'POST' ? body : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const e = new Error((j && j.error && j.error.message) || `Stripe ${r.status}`);
    e.status = r.status;
    throw e;
  }
  return j;
}

// Stripe's v2 JSON API (Accounts v2). New Connect platforms can't create
// accounts with POST /v1/accounts any more, so farms' accounts are made here.
// Everything else (reading an account, direct charges, the 1.5% fee,
// account.updated webhooks) keeps using v1, which works on v2 accounts.
export const STRIPE_V2_VERSION = '2026-11-18.endive';
export async function stripeV2(path, json, { idempotencyKey } = {}) {
  const r = await fetch(`https://api.stripe.com${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${connectKey()}`,
      'Content-Type': 'application/json',
      'Stripe-Version': STRIPE_V2_VERSION,
      ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
    },
    body: JSON.stringify(json),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const e = new Error((j && j.error && j.error.message) || `Stripe ${r.status}`);
    e.status = r.status;
    throw e;
  }
  return j;
}

// Same check as api/stripe-webhook.js: HMAC-SHA256 of "t.body", 5-minute window.
export function verifyStripeSignature(rawBody, sigHeader, secret, toleranceSeconds = 300) {
  if (!sigHeader || !secret) return false;
  const parts = String(sigHeader).split(',').reduce((acc, kv) => {
    const i = kv.indexOf('=');
    const k = kv.slice(0, i).trim(), v = kv.slice(i + 1).trim();
    if (k === 't') acc.t = v; else if (k === 'v1' && /^[0-9a-f]+$/i.test(v)) acc.v1.push(v);
    return acc;
  }, { v1: [] });
  const t = Number(parts.t);
  if (!Number.isFinite(t) || Math.abs(Date.now() / 1000 - t) > toleranceSeconds || !parts.v1.length) return false;
  const expected = Buffer.from(crypto.createHmac('sha256', secret).update(`${parts.t}.${rawBody.toString('utf8')}`).digest('hex'), 'hex');
  return parts.v1.some((v) => { const b = Buffer.from(v, 'hex'); return b.length === expected.length && crypto.timingSafeEqual(b, expected); });
}

// The farm's connected account row, if it has one (throws on database errors).
export async function cardAccount(homesteadId) {
  if (!UUID_RE.test(String(homesteadId || ''))) return null;
  const rows = await sbRest(`card_pay_accounts?select=account_id,charges_enabled,details_submitted&homestead_id=eq.${homesteadId}&limit=1`);
  return Array.isArray(rows) && rows[0] && ACCT_RE.test(rows[0].account_id) ? rows[0] : null;
}

// The farm's account if it can take card payments right now, else null.
// Never throws: no Stripe key, no table yet (migration not run) or any
// hiccup just means card payments stay off.
export async function readyCardAccount(homesteadId) {
  if (!connectKey()) return null;
  try {
    const a = await cardAccount(homesteadId);
    return a && a.charges_enabled === true ? a : null;
  } catch (e) {
    console.error('[cardPay] account lookup', e && e.message);
    return null;
  }
}

// Marks an order paid by card (from the webhook or the customer's return
// from Stripe). Any status: if a customer pays for an order that was
// cancelled meanwhile, the farm should see it was paid (and refund it).
export async function markOrderPaidOnline(homesteadId, orderId) {
  if (!UUID_RE.test(String(homesteadId || '')) || !UUID_RE.test(String(orderId || ''))) return;
  await sbRest(`order_requests?id=eq.${orderId}&homestead_id=eq.${homesteadId}&kind=eq.order`, {
    method: 'PATCH', headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({ paid: true, pay_method: 'online', updated_at: new Date().toISOString() }),
  });
}
