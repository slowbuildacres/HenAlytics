-- ============================================================================
-- CARD PAYMENTS ON ORDER PAGES (OPTIONAL) (2026-12-03)
-- ----------------------------------------------------------------------------
-- A farm can let customers pay for an order by card online, through the
-- farm's OWN Stripe account connected to Henalytics (Stripe Connect,
-- Standard-style). Stripe collects the farm's ID and bank details on its own
-- pages; this table only remembers which Stripe account is the farm's and
-- whether it can take payments yet. No card or bank details are stored.
--
-- card_pay_accounts  one row per homestead: its connected Stripe account id
--                    (acct_...), kept up to date by api/card-pay.js (the
--                    Connect webhook and the app's "Check again").
-- order_requests.pay_method gains 'online' (Card, paid online). The webhook
--                    marks the order paid when Stripe says the payment went
--                    through.
--
-- api/card-pay.js and api/order-page.js use the service role, so the table
-- is closed to the app (RLS on, no policies, no grants). Until this runs,
-- card payments simply stay off. Safe to re-run.
-- ============================================================================

create table if not exists public.card_pay_accounts (
  homestead_id      uuid primary key references public.homesteads(id) on delete cascade,
  account_id        text not null unique check (account_id ~ '^acct_[A-Za-z0-9]{6,40}$'),
  charges_enabled   boolean not null default false,
  details_submitted boolean not null default false,
  created_by        uuid,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

alter table public.card_pay_accounts enable row level security;
revoke all on table public.card_pay_accounts from anon, authenticated;

-- pay_method was added in 20261111b_order_pay.sql with an inline check, which
-- Postgres names order_requests_pay_method_check.
alter table public.order_requests drop constraint if exists order_requests_pay_method_check;
alter table public.order_requests add constraint order_requests_pay_method_check
  check (pay_method in ('cash', 'venmo', 'cashapp', 'paypal', 'zelle', 'card', 'online', 'check'));
