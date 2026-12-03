// ============================================================================
// Card payments on order pages (optional) — Stripe Connect
// ----------------------------------------------------------------------------
// A farm can let customers pay for an order by card online. Each farm has
// its OWN Stripe account (a Standard-style account connected to Henalytics'
// Stripe account):
//   • Stripe collects the farm's ID and bank details on Stripe's own pages.
//     Henalytics never sees them, or any card number.
//   • Payments are direct charges on the farm's account: the farm is the
//     seller, and refunds, disputes and negative balances are between the
//     farm and Stripe (controller.losses.payments = "stripe",
//     controller.fees.payer = "account"), not Henalytics.
//   • Henalytics takes an application fee of 1.5% (src/orderShared.js
//     cardCharge), which Stripe moves to Henalytics' own Stripe balance.
//
// POST with a Stripe-Signature header: the Connect webhook ("Events on
// connected accounts"), signed with STRIPE_CONNECT_WEBHOOK_SECRET.
//   checkout.session.completed (metadata.type = order_card) → order paid
//   account.updated → can it take payments yet
//   account.application.deauthorized → the farm disconnected Henalytics
//
// POST JSON from the app (signed-in homestead owner):
//   action "status"  → { connected, ready, needsInfo }
//   action "connect" → { url } Stripe's own setup page (new or unfinished)
//
// GET ?step=done|retry: where Stripe sends the farm back after setup (a
// short "go back to Henalytics" page; works in the phone app's browser too).
//
// The customer side (sending them to Stripe's checkout) lives in
// api/order-page.js: /o/<token>?s=<order>&pay=card.
//
// Env: STRIPE_CONNECT_SECRET_KEY (the Connect platform account; falls back to STRIPE_SECRET_KEY), STRIPE_CONNECT_WEBHOOK_SECRET, SUPABASE_URL,
//      SUPABASE_SERVICE_ROLE_KEY, APP_BASE_URL (optional).
// Table: supabase/migrations/20261203_card_pay.sql
// ============================================================================

import { getCorsOrigin } from './_cors.js';
import { stripe, stripeV2, sbRest as rest, verifyStripeSignature, cardAccount, markOrderPaidOnline, ACCT_RE, UUID_RE, connectKey } from './_lib/cardPay.js';

export const config = { api: { bodyParser: false } };

const SITE = 'https://henalytics.com';
const appBase = () => process.env.APP_BASE_URL || SITE;

async function readRawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c)));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

async function getUser(req) {
  const h = req.headers.authorization || req.headers.Authorization || '';
  const jwt = typeof h === 'string' && h.startsWith('Bearer ') ? h.slice(7).trim() : '';
  if (!jwt) return null;
  const r = await fetch(`${process.env.SUPABASE_URL}/auth/v1/user`, { headers: { apikey: process.env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${jwt}` } });
  if (!r.ok) return null;
  const u = await r.json().catch(() => null);
  return u && u.id ? u : null;
}

const saveState = (filter, a) => rest(`card_pay_accounts?${filter}`, {
  method: 'PATCH', headers: { Prefer: 'return=minimal' },
  body: JSON.stringify({ charges_enabled: a.charges_enabled === true, details_submitted: a.details_submitted === true, updated_at: new Date().toISOString() }),
});

// ---------------------------------------------------------------- webhook
export async function webhook(req, res, raw) {
  if (!verifyStripeSignature(raw, req.headers['stripe-signature'], process.env.STRIPE_CONNECT_WEBHOOK_SECRET)) return res.status(400).send('Bad signature');
  let event;
  try { event = JSON.parse(raw.toString('utf8')); } catch (_) { return res.status(400).send('Bad body'); }
  const account = String((event && event.account) || '');
  const obj = (event && event.data && event.data.object) || {};
  try {
    if (!ACCT_RE.test(account)) {
      // Not from a connected account: nothing for this endpoint.
    } else if (event.type === 'account.updated') {
      await saveState(`account_id=eq.${account}`, obj);
    } else if (event.type === 'account.application.deauthorized') {
      // The farm disconnected Henalytics in their Stripe dashboard: forget
      // the account, so the app offers "Set up with Stripe" again.
      await rest(`card_pay_accounts?account_id=eq.${account}`, { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
    } else if ((event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded')
      && obj.metadata && obj.metadata.type === 'order_card' && obj.payment_status === 'paid') {
      const hid = String(obj.metadata.homestead_id || '');
      const oid = String(obj.metadata.order_id || '');
      if (UUID_RE.test(hid) && UUID_RE.test(oid)) {
        // Only for the account this farm connected.
        const acct = await cardAccount(hid);
        if (acct && acct.account_id === account) await markOrderPaidOnline(hid, oid);
      }
    }
  } catch (e) {
    console.error('[card-pay] webhook', event && event.type, e);
    return res.status(500).send('Error');
  }
  return res.status(200).json({ received: true });
}

// ---------------------------------------------------------------- pages
const CSS = ':root{color-scheme:light dark}body{margin:0;background:#F4EDE0;color:#2C1810;font:17px/1.5 -apple-system,"Segoe UI",Roboto,sans-serif}@media (prefers-color-scheme:dark){body{background:#1F1813;color:#F4EDE0}}main{max-width:480px;margin:0 auto;padding:40px 20px;text-align:center}h1{font:400 28px Georgia,serif;margin:0 0 10px}a.b{display:block;margin-top:20px;padding:14px;border-radius:14px;background:#E8B547;color:#2C1810;font-weight:700;text-decoration:none}';
function stepPage(step) {
  const done = step === 'done';
  const h = done ? "You're back from Stripe" : 'That setup link expired';
  const p = done
    ? 'Go back to Henalytics and open Orders, then Menu and page settings. If Stripe has everything it needs, you can turn on card payments there.'
    : "No problem. Go back to Henalytics and tap \"Finish setting up with Stripe\" again for a fresh link.";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Henalytics · Card payments</title><style>${CSS}</style></head><body><main><h1>${h}</h1><p>${p}</p><p style="font-size:15px;opacity:.8">On your phone? Just close this page to get back to the app.</p><a class="b" href="${appBase()}/?open=orders&card=${done ? 'done' : 'retry'}">Open Henalytics</a></main></body></html>`;
}

// ---------------------------------------------------------------- handler
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'POST' && req.headers['stripe-signature']) return webhook(req, res, await readRawBody(req));

  if (req.method === 'GET') {
    const step = req.query && req.query.step === 'retry' ? 'retry' : 'done';
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('X-Robots-Tag', 'noindex');
    return res.status(200).send(stepPage(step));
  }

  res.setHeader('Access-Control-Allow-Origin', getCorsOrigin(req));
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    return res.status(200).end();
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!connectKey() || !process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) return res.status(503).json({ error: "Card payments aren't available yet. Check back soon." });

  let body = {};
  try { body = JSON.parse((await readRawBody(req)).toString('utf8') || '{}') || {}; } catch (_) { body = {}; }
  const action = body.action;
  const hid = String(body.homesteadId || '');
  if (!['status', 'connect'].includes(action) || !UUID_RE.test(hid)) return res.status(400).json({ error: 'Bad request' });

  const user = await getUser(req);
  if (!user) return res.status(401).json({ error: 'Please sign in first.' });
  let acct = null;
  try {
    const member = await rest(`homestead_members?select=role&homestead_id=eq.${hid}&user_id=eq.${user.id}&limit=1`);
    const role = Array.isArray(member) && member[0] ? member[0].role : '';
    // Where the money goes is the owner's call.
    if (!['owner', 'admin'].includes(role)) return res.status(403).json({ error: 'Only the homestead owner can set up card payments.', notOwner: true });
    acct = await cardAccount(hid);
  } catch (e) {
    console.error('[card-pay] lookup', e);
    // Most likely the database update (20261203_card_pay.sql) hasn't run yet.
    return res.status(503).json({ error: "Card payments aren't available yet. Check back soon." });
  }

  try {
    if (action === 'status') {
      if (!acct) return res.status(200).json({ connected: false, ready: false });
      let a;
      try { a = await stripe(`/accounts/${acct.account_id}`, null, { method: 'GET' }); } catch (e) {
        // The account isn't connected to Henalytics anymore (or was deleted).
        if (e.status === 403 || e.status === 404) {
          await rest(`card_pay_accounts?homestead_id=eq.${hid}`, { method: 'DELETE', headers: { Prefer: 'return=minimal' } }).catch(() => {});
          return res.status(200).json({ connected: false, ready: false });
        }
        throw e;
      }
      await saveState(`homestead_id=eq.${hid}`, a).catch(() => {});
      const req0 = a.requirements || {};
      const due = [...(req0.currently_due || []), ...(req0.past_due || [])].length > 0;
      return res.status(200).json({ connected: true, ready: a.charges_enabled === true, needsInfo: !a.details_submitted || !a.charges_enabled || due });
    }

    // connect: make the farm's own account once, then send them to Stripe.
    if (!acct) {
      // Accounts v2. Same deal as a Standard account: the farm pays Stripe's
      // fees itself (fees_collector "stripe"), Stripe (not Henalytics) covers
      // negative balances (losses_collector "stripe", which also makes Stripe
      // collect the ID and bank details), and the farm gets the full Stripe
      // Dashboard.
      const a = await stripeV2('/v2/core/accounts', {
        ...(user.email ? { contact_email: user.email } : {}),
        identity: { country: 'us' },
        dashboard: 'full',
        defaults: { responsibilities: { fees_collector: 'stripe', losses_collector: 'stripe' } },
        configuration: { merchant: { capabilities: { card_payments: { requested: true } } } },
        metadata: { homestead_id: hid },
        // Same key for a double tap (10-minute window), so it's one account.
      }, { idempotencyKey: `card-acct2-${hid}-${Math.floor(Date.now() / 600000)}` });
      try {
        await rest('card_pay_accounts', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ homestead_id: hid, account_id: a.id, created_by: user.id }) });
        acct = { account_id: a.id };
      } catch (e) {
        // A second tap got there first: use the one that was saved.
        acct = await cardAccount(hid);
        if (!acct) throw e;
      }
    }
    const base = appBase();
    const link = await stripeV2('/v2/core/account_links', {
      account: acct.account_id,
      use_case: {
        type: 'account_onboarding',
        account_onboarding: {
          configurations: ['merchant'],
          refresh_url: `${base}/api/card-pay?step=retry`,
          return_url: `${base}/api/card-pay?step=done`,
        },
      },
    });
    return res.status(200).json({ url: link.url });
  } catch (e) {
    console.error('[card-pay]', action, e);
    return res.status(502).json({ error: "Stripe didn't answer. Try again in a minute." });
  }
}
