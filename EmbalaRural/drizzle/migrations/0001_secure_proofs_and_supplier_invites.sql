create index user_badges_badge_idx on public.user_badges (badge_id);

create table public.supplier_invites (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid not null references public.partner_suppliers(id) on delete cascade,
  email text not null,
  used_at timestamptz,
  created_by uuid,
  created_at timestamptz not null default now(),
  unique (supplier_id, email)
);
grant all on public.supplier_invites to service_role;
alter table public.supplier_invites enable row level security;
create index supplier_invites_email_idx on public.supplier_invites (email);

create or replace function public.claim_supplier_invites()
returns integer
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_uid uuid := (select auth.uid());
  v_email text;
  v_invite record;
  v_count integer := 0;
begin
  if v_uid is null then raise exception 'Acesso exigido'; end if;
  select email into v_email from auth.users where id = v_uid;
  for v_invite in select * from public.supplier_invites where lower(email) = lower(v_email) and used_at is null loop
    insert into public.supplier_members (supplier_id, user_id) values (v_invite.supplier_id, v_uid) on conflict do nothing;
    insert into public.user_roles (user_id, role) values (v_uid, 'supplier') on conflict do nothing;
    update public.supplier_invites set used_at = now() where id = v_invite.id;
    insert into public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
    values (v_uid, 'supplier_invite_claimed', 'supplier', v_invite.supplier_id::text, jsonb_build_object('user_id', v_uid));
    v_count := v_count + 1;
  end loop;
  return v_count;
end;
$$;
revoke execute on function public.claim_supplier_invites() from public, anon;
grant execute on function public.claim_supplier_invites() to authenticated;

create policy "Users can upload their own purchase proofs"
on storage.objects for insert to authenticated
with check (bucket_id = 'purchase-proofs' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Users and admins can read purchase proofs"
on storage.objects for select to authenticated
using (bucket_id = 'purchase-proofs' and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.has_role((select auth.uid()), 'admin'))));