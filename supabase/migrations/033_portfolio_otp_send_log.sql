-- Per-IP rate limiting for the OTP sender.
--
-- `portfolio_otp_challenges` already caps sends per email and per phone, but
-- both of those are chosen by the caller. Rotating them costs nothing, so one
-- machine could make the function send an unlimited number of SMS to arbitrary
-- numbers — at the project's expense. The only identifier the caller does not
-- pick is the address the request arrives from.
--
-- This is a separate, append-only table rather than a column on
-- `portfolio_otp_challenges`, because that table's rows are deleted on resend
-- and when an email send fails. A counter that the thing being counted can
-- erase is not a limit.

create table if not exists public.portfolio_otp_send_log (
  id uuid primary key default gen_random_uuid(),
  -- SHA-256 of `${OTP_HASH_SECRET}:${ip}`. No readable address is stored.
  ip_hash text not null,
  created_at timestamptz not null default now()
);

create index if not exists portfolio_otp_send_log_ip_hash_idx
  on public.portfolio_otp_send_log (ip_hash, created_at desc);

create index if not exists portfolio_otp_send_log_created_at_idx
  on public.portfolio_otp_send_log (created_at desc);

-- Only the service role touches this table; the edge function holds that key.
-- No policies are added, so with RLS on, anon and authenticated see nothing.
alter table public.portfolio_otp_send_log enable row level security;

revoke all on public.portfolio_otp_send_log from anon, authenticated;

comment on table public.portfolio_otp_send_log is
  'Per-IP OTP send counter. Append-only, written only by the portfolio-otp-send edge function via the service role. Safe to prune rows older than a day.';
