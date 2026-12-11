-- Close the unauthenticated write into the leads table.
--
-- The INSERT policy on public.inquiries was `with check (true)` for the
-- public role, so anyone holding the anon key -- which ships in the page --
-- could POST rows straight to /rest/v1/inquiries and never touch the form,
-- the reCAPTCHA or the OTP. A lead table anyone can fill is a lead table
-- nobody can trust.
--
-- Nothing legitimate used it. Both real paths run inside edge functions on
-- the service role, which is not subject to RLS:
--   portfolio-callback   -- reCAPTCHA, then insert
--   portfolio-otp-verify -- OTP verified, then insert
-- The only client-side caller was src/api/inquiry.ts, which nothing imported
-- and which is deleted in the same change.

drop policy if exists "Anyone can create inquiries" on public.inquiries;
drop policy if exists "Public can insert inquiries" on public.inquiries;
drop policy if exists "anon_insert_inquiries" on public.inquiries;
drop policy if exists "inquiries_insert_public" on public.inquiries;

-- Whatever it was called, remove every INSERT policy on the table.
do $$
declare
  p record;
begin
  for p in
    select policyname
    from pg_policies
    where schemaname = 'public'
      and tablename = 'inquiries'
      and cmd = 'INSERT'
  loop
    execute format('drop policy %I on public.inquiries', p.policyname);
  end loop;
end
$$;

-- Belt and braces: take the table-level grants away too, so a future
-- permissive policy cannot quietly reopen this.
revoke insert, update, delete on public.inquiries from anon;
revoke insert, update, delete on public.inquiry_status_history from anon;

comment on table public.inquiries is
  'Leads. Written only by the portfolio-callback and portfolio-otp-verify edge functions via the service role. No anon write path -- see migration 032.';
