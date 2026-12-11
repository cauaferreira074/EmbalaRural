create type public.app_role as enum ('admin', 'supplier', 'entrepreneur');
create type public.purchase_status as enum ('pending', 'approved', 'rejected');
create type public.coupon_status as enum ('draft', 'approved', 'suspended');
create type public.discount_type as enum ('percentage', 'fixed');
create type public.redemption_status as enum ('active', 'used', 'expired', 'cancelled');
create type public.order_kind as enum ('quote', 'purchase');
create type public.order_status as enum ('submitted', 'in_review', 'confirmed', 'completed', 'cancelled');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  business_name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.profiles to authenticated;
grant update (full_name, business_name) on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = _role
  );
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create policy "Users and admins can read profiles"
on public.profiles for select to authenticated
using ((select auth.uid()) = id or (select public.has_role((select auth.uid()), 'admin')));
create policy "Users can update their own profile"
on public.profiles for update to authenticated
using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "Users and admins can read roles"
on public.user_roles for select to authenticated
using ((select auth.uid()) = user_id or (select public.has_role((select auth.uid()), 'admin')));

create table public.partner_suppliers (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  about text not null default '',
  location text,
  address text,
  phone text,
  whatsapp text,
  email text,
  website text,
  logo_url text,
  is_local boolean not null default false,
  data_verified boolean not null default false,
  club_status text not null default 'not_participating' check (club_status in ('not_participating', 'pending', 'approved', 'suspended')),
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);
grant select on public.partner_suppliers to anon, authenticated;
grant all on public.partner_suppliers to service_role;
alter table public.partner_suppliers enable row level security;
create policy "Anyone can read visible suppliers"
on public.partner_suppliers for select to anon
using (is_visible);
create policy "Signed in users can read visible suppliers"
on public.partner_suppliers for select to authenticated
using (is_visible);

create table public.supplier_members (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid not null references public.partner_suppliers(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (supplier_id, user_id)
);
grant select on public.supplier_members to authenticated;
grant all on public.supplier_members to service_role;
alter table public.supplier_members enable row level security;

create or replace function public.is_supplier_member(_supplier_id uuid, _user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.supplier_members
    where supplier_id = _supplier_id and user_id = _user_id
  );
$$;
revoke execute on function public.is_supplier_member(uuid, uuid) from public, anon;
grant execute on function public.is_supplier_member(uuid, uuid) to authenticated, service_role;
create index supplier_members_user_supplier_idx on public.supplier_members (user_id, supplier_id);
create index supplier_members_supplier_idx on public.supplier_members (supplier_id);
create policy "Members and admins can read supplier memberships"
on public.supplier_members for select to authenticated
using ((select auth.uid()) = user_id or (select public.has_role((select auth.uid()), 'admin')));

create table public.admin_invites (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  used_at timestamptz,
  created_at timestamptz not null default now()
);
grant all on public.admin_invites to service_role;
alter table public.admin_invites enable row level security;

create table public.eco_wallets (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);
grant select on public.eco_wallets to authenticated;
grant all on public.eco_wallets to service_role;
alter table public.eco_wallets enable row level security;
create policy "Owners and admins can read wallets"
on public.eco_wallets for select to authenticated
using ((select auth.uid()) = user_id or (select public.has_role((select auth.uid()), 'admin')));

create table public.purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  supplier_id uuid not null references public.partner_suppliers(id),
  invoice_number text,
  amount numeric(12,2) not null check (amount >= 0),
  purchased_at date not null,
  proof_path text not null,
  status public.purchase_status not null default 'pending',
  reviewer_id uuid,
  review_note text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
grant select, insert on public.purchases to authenticated;
grant all on public.purchases to service_role;
alter table public.purchases enable row level security;
create index purchases_user_created_idx on public.purchases (user_id, created_at desc);
create index purchases_supplier_created_idx on public.purchases (supplier_id, created_at desc);
create policy "Owners suppliers and admins can read purchases"
on public.purchases for select to authenticated
using ((select auth.uid()) = user_id or (select public.has_role((select auth.uid()), 'admin')) or (select public.is_supplier_member(supplier_id, (select auth.uid()))));
create policy "Users can submit their own pending purchases"
on public.purchases for insert to authenticated
with check ((select auth.uid()) = user_id and status = 'pending' and reviewer_id is null and reviewed_at is null);

create table public.eco_rules (
  id boolean primary key default true check (id),
  points_per_purchase integer not null default 10 check (points_per_purchase >= 0),
  recurrence_bonus integer not null default 0 check (recurrence_bonus >= 0),
  updated_by uuid,
  updated_at timestamptz not null default now()
);
grant select on public.eco_rules to anon, authenticated;
grant all on public.eco_rules to service_role;
alter table public.eco_rules enable row level security;
create policy "Anyone can read Eco Selos rules"
on public.eco_rules for select to anon using (true);
create policy "Signed in users can read Eco Selos rules"
on public.eco_rules for select to authenticated using (true);

create table public.badge_definitions (
  id text primary key,
  name text not null,
  description text not null,
  criteria text not null,
  sort_order integer not null unique
);
grant select on public.badge_definitions to anon, authenticated;
grant all on public.badge_definitions to service_role;
alter table public.badge_definitions enable row level security;
create policy "Anyone can read badge definitions"
on public.badge_definitions for select to anon using (true);
create policy "Signed in users can read badge definitions"
on public.badge_definitions for select to authenticated using (true);

create table public.user_badges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  badge_id text not null references public.badge_definitions(id),
  status text not null default 'earned' check (status in ('in_progress', 'earned')),
  awarded_at timestamptz,
  unique (user_id, badge_id)
);
grant select on public.user_badges to authenticated;
grant all on public.user_badges to service_role;
alter table public.user_badges enable row level security;
create index user_badges_user_idx on public.user_badges (user_id);
create policy "Owners and admins can read earned badges"
on public.user_badges for select to authenticated
using ((select auth.uid()) = user_id or (select public.has_role((select auth.uid()), 'admin')));

create table public.coupons (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid not null references public.partner_suppliers(id) on delete cascade,
  title text not null,
  description text not null default '',
  discount_type public.discount_type not null,
  discount_value numeric(12,2) not null check (discount_value > 0),
  seals_required integer not null check (seals_required > 0),
  valid_until timestamptz not null,
  minimum_purchase numeric(12,2) check (minimum_purchase >= 0),
  usage_limit integer check (usage_limit > 0),
  per_user_limit integer not null default 1 check (per_user_limit > 0),
  terms text not null default '',
  status public.coupon_status not null default 'draft',
  created_by uuid not null,
  approved_by uuid,
  approved_at timestamptz,
  created_at timestamptz not null default now()
);
grant select on public.coupons to anon, authenticated;
grant all on public.coupons to service_role;
alter table public.coupons enable row level security;
create index coupons_supplier_idx on public.coupons (supplier_id);
create index coupons_status_valid_idx on public.coupons (status, valid_until);
create policy "Anyone can read approved coupons"
on public.coupons for select to anon using (status = 'approved');
create policy "Members and admins can read their coupons"
on public.coupons for select to authenticated
using (status = 'approved' or (select public.has_role((select auth.uid()), 'admin')) or (select public.is_supplier_member(supplier_id, (select auth.uid()))));

create table public.coupon_redemptions (
  id uuid primary key default gen_random_uuid(),
  coupon_id uuid not null references public.coupons(id),
  user_id uuid not null references public.profiles(id),
  seals_spent integer not null check (seals_spent > 0),
  code text not null unique default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
  status public.redemption_status not null default 'active',
  redeemed_at timestamptz not null default now(),
  used_at timestamptz,
  discount_amount numeric(12,2)
);
grant select on public.coupon_redemptions to authenticated;
grant all on public.coupon_redemptions to service_role;
alter table public.coupon_redemptions enable row level security;
create index coupon_redemptions_user_created_idx on public.coupon_redemptions (user_id, redeemed_at desc);
create index coupon_redemptions_coupon_idx on public.coupon_redemptions (coupon_id);
create policy "Owners suppliers and admins can read redemptions"
on public.coupon_redemptions for select to authenticated
using ((select auth.uid()) = user_id or (select public.has_role((select auth.uid()), 'admin')) or exists (select 1 from public.coupons c where c.id = coupon_id and (select public.is_supplier_member(c.supplier_id, (select auth.uid())))));

create table public.eco_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  amount integer not null,
  kind text not null check (kind in ('purchase_credit', 'coupon_debit', 'recurrence_bonus', 'campaign_bonus', 'admin_adjustment')),
  description text not null,
  purchase_id uuid unique references public.purchases(id),
  redemption_id uuid unique references public.coupon_redemptions(id),
  created_by uuid,
  created_at timestamptz not null default now()
);
grant select on public.eco_transactions to authenticated;
grant all on public.eco_transactions to service_role;
alter table public.eco_transactions enable row level security;
create index eco_transactions_user_created_idx on public.eco_transactions (user_id, created_at desc);
create policy "Owners and admins can read Eco Selos movements"
on public.eco_transactions for select to authenticated
using ((select auth.uid()) = user_id or (select public.has_role((select auth.uid()), 'admin')));

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number bigint generated always as identity unique,
  user_id uuid not null references public.profiles(id),
  supplier_id uuid not null references public.partner_suppliers(id),
  kind public.order_kind not null,
  status public.order_status not null default 'submitted',
  notes text not null default '',
  total numeric(12,2) check (total >= 0),
  created_at timestamptz not null default now()
);
grant select on public.orders to authenticated;
grant all on public.orders to service_role;
alter table public.orders enable row level security;
create index orders_user_created_idx on public.orders (user_id, created_at desc);
create index orders_supplier_created_idx on public.orders (supplier_id, created_at desc);
create policy "Owners suppliers and admins can read orders"
on public.orders for select to authenticated
using ((select auth.uid()) = user_id or (select public.has_role((select auth.uid()), 'admin')) or (select public.is_supplier_member(supplier_id, (select auth.uid()))));

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text not null,
  product_name text not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(12,2) check (unit_price >= 0),
  package_label text not null default ''
);
grant select on public.order_items to authenticated;
grant all on public.order_items to service_role;
alter table public.order_items enable row level security;
create index order_items_order_idx on public.order_items (order_id);
create policy "Order participants can read items"
on public.order_items for select to authenticated
using (exists (select 1 from public.orders o where o.id = order_id and (o.user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')) or (select public.is_supplier_member(o.supplier_id, (select auth.uid()))))));

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid,
  action text not null,
  entity_type text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
grant select on public.audit_logs to authenticated;
grant all on public.audit_logs to service_role;
alter table public.audit_logs enable row level security;
create index audit_logs_created_idx on public.audit_logs (created_at desc);
create policy "Admins can read audit history"
on public.audit_logs for select to authenticated
using ((select public.has_role((select auth.uid()), 'admin')));

insert into public.eco_rules (id, points_per_purchase, recurrence_bonus) values (true, 10, 0);
insert into public.badge_definitions (id, name, description, criteria, sort_order) values
  ('eco-compra', 'Eco Compra', 'Reconhece uma compra sustentável validada.', 'Tenha uma compra comprovada e aprovada por um fornecedor participante ou pela administração.', 1),
  ('consumo-consciente', 'Consumo Consciente', 'Reconhece escolhas recorrentes por materiais de menor impacto.', 'Acumule compras sustentáveis validadas; os critérios quantitativos serão definidos pela administração.', 2),
  ('parceiro-rural', 'Parceiro Rural', 'Destaca a participação ativa de negócios na rede.', 'Participe das campanhas elegíveis e mantenha um histórico válido de compras.', 3),
  ('impacto-positivo', 'Impacto Positivo', 'Celebra a contribuição para uma cadeia de embalagens mais consciente.', 'Conquista definida por campanhas e critérios de impacto publicados pela administração.', 4);

insert into public.partner_suppliers (slug, name, about, location, phone, whatsapp, email, website, is_local, data_verified) values
  ('azevedo', 'Azevedo Biodegradáveis', 'Embalagens sustentáveis para alimentos e delivery.', 'São Paulo - SP', '(11) 2093-6821', null, 'contato@azevedobiodegradaveis.com.br', 'https://azevedobiodegradaveis.com.br/', false, false),
  ('packbio', 'PackBio', 'Soluções em embalagens biodegradáveis para delivery, restaurantes e eventos.', null, null, '(11) 99010-2195', null, 'https://packbio.com.br/', false, false),
  ('mope', 'Mope.eco', 'Soluções sustentáveis para delivery e comércio.', 'Paulista - PE', null, '(81) 98716-4222', 'comercial@mope.eco.br', 'https://mope.eco.br/', true, false),
  ('lev-paper', 'LEV.PAPER', 'Embalagens e descartáveis de papel, personalizadas e opções sustentáveis.', 'Imbiribeira, Recife - PE', '(81) 3222-6742', '(81) 99494-0505', 'pedido@levpaper.eco.br', 'https://levpaper.eco.br/', true, false),
  ('sacolas-recife', 'Sacolas Recife', 'Sacolas de papel, kraft e embalagens personalizadas; disponibilidade sustentável a confirmar.', 'Pina, Recife - PE', '(81) 98687-0312', '(81) 98687-0312', null, 'https://embala-rural-market-trail.lovable.app/fornecedores', true, false),
  ('mx-copos-potes', 'MX Copos & Potes', 'Copos de papel e recipientes para alimentos.', 'Bultrins, Olinda - PE', '(81) 98900-0411', '(81) 98900-0411', null, 'https://embala-rural-market-trail.lovable.app/fornecedores', true, false),
  ('ecoprima', 'Ecoprima Embalagens', 'Embalagens personalizadas de papelão e papel.', 'Jardim Paulista, Paulista - PE', '(81) 3299-6415', null, null, 'https://embala-rural-market-trail.lovable.app/fornecedores', true, false);
update public.partner_suppliers set address = 'Av. Sul Gov. Cid Sampaio, 124' where slug = 'lev-paper';
update public.partner_suppliers set address = 'Rua Benedita Lira, 61' where slug = 'sacolas-recife';
update public.partner_suppliers set address = 'Av. Chico Science, 173' where slug = 'mx-copos-potes';
update public.partner_suppliers set address = 'BR-101 Norte, Km 56' where slug = 'ecoprima';

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, business_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''), coalesce(new.raw_user_meta_data ->> 'business_name', ''))
  on conflict (id) do nothing;
  insert into public.user_roles (user_id, role) values (new.id, 'entrepreneur') on conflict do nothing;
  insert into public.eco_wallets (user_id) values (new.id) on conflict do nothing;
  return new;
end;
$$;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.claim_admin_invite()
returns boolean
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_uid uuid := (select auth.uid());
  v_email text;
  v_invite uuid;
begin
  if v_uid is null then raise exception 'Acesso exigido'; end if;
  select email into v_email from auth.users where id = v_uid;
  select id into v_invite from public.admin_invites
  where lower(email) = lower(v_email) and used_at is null
  for update;
  if v_invite is null then return false; end if;
  insert into public.user_roles (user_id, role) values (v_uid, 'admin') on conflict do nothing;
  update public.admin_invites set used_at = now() where id = v_invite;
  insert into public.audit_logs (actor_id, action, entity_type, entity_id) values (v_uid, 'admin_invite_claimed', 'user', v_uid::text);
  return true;
end;
$$;
revoke execute on function public.claim_admin_invite() from public, anon;
grant execute on function public.claim_admin_invite() to authenticated;

create or replace function public.review_purchase(p_purchase_id uuid, p_approve boolean, p_note text default '')
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := (select auth.uid());
  v_purchase public.purchases%rowtype;
  v_points integer;
  v_bonus integer := 0;
  v_total integer;
begin
  if v_uid is null then raise exception 'Acesso exigido'; end if;
  select * into v_purchase from public.purchases where id = p_purchase_id for update;
  if not found then raise exception 'Compra não encontrada'; end if;
  if not (select public.has_role(v_uid, 'admin')) and not (select public.is_supplier_member(v_purchase.supplier_id, v_uid)) then
    raise exception 'Você não pode validar esta compra';
  end if;
  if v_purchase.status <> 'pending' then raise exception 'Esta compra já foi analisada'; end if;
  update public.purchases
  set status = case when p_approve then 'approved'::public.purchase_status else 'rejected'::public.purchase_status end,
      reviewer_id = v_uid, review_note = left(coalesce(p_note, ''), 500), reviewed_at = now()
  where id = p_purchase_id;
  if p_approve then
    select points_per_purchase into v_points from public.eco_rules where id = true;
    if exists (select 1 from public.purchases where user_id = v_purchase.user_id and status = 'approved' and id <> p_purchase_id) then
      select recurrence_bonus into v_bonus from public.eco_rules where id = true;
    end if;
    v_total := coalesce(v_points, 10) + coalesce(v_bonus, 0);
    insert into public.eco_transactions (user_id, amount, kind, description, purchase_id, created_by)
    values (v_purchase.user_id, v_total, 'purchase_credit', case when v_bonus > 0 then 'Compra validada + bônus de recorrência' else 'Compra sustentável validada' end, p_purchase_id, v_uid);
    insert into public.user_badges (user_id, badge_id, status, awarded_at)
    values (v_purchase.user_id, 'eco-compra', 'earned', now()) on conflict do nothing;
  end if;
  insert into public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  values (v_uid, case when p_approve then 'purchase_approved' else 'purchase_rejected' end, 'purchase', p_purchase_id::text, jsonb_build_object('points', case when p_approve then v_total else 0 end));
  return jsonb_build_object('ok', true, 'points', case when p_approve then v_total else 0 end);
end;
$$;
revoke execute on function public.review_purchase(uuid, boolean, text) from public, anon;
grant execute on function public.review_purchase(uuid, boolean, text) to authenticated;

create or replace function public.redeem_coupon(p_coupon_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := (select auth.uid());
  v_coupon public.coupons%rowtype;
  v_balance integer;
  v_used integer;
  v_user_used integer;
  v_redemption public.coupon_redemptions%rowtype;
begin
  if v_uid is null then raise exception 'Acesso exigido'; end if;
  insert into public.eco_wallets (user_id) values (v_uid) on conflict do nothing;
  perform 1 from public.eco_wallets where user_id = v_uid for update;
  select * into v_coupon from public.coupons where id = p_coupon_id for update;
  if not found or v_coupon.status <> 'approved' or v_coupon.valid_until <= now() then
    raise exception 'Este benefício não está disponível';
  end if;
  select coalesce(sum(amount), 0) into v_balance from public.eco_transactions where user_id = v_uid;
  if v_balance < v_coupon.seals_required then raise exception 'Eco Selos insuficientes'; end if;
  select count(*) into v_used from public.coupon_redemptions where coupon_id = p_coupon_id and status in ('active', 'used');
  if v_coupon.usage_limit is not null and v_used >= v_coupon.usage_limit then raise exception 'Limite de resgates atingido'; end if;
  select count(*) into v_user_used from public.coupon_redemptions where coupon_id = p_coupon_id and user_id = v_uid and status in ('active', 'used');
  if v_user_used >= v_coupon.per_user_limit then raise exception 'Você já atingiu o limite deste benefício'; end if;
  insert into public.coupon_redemptions (coupon_id, user_id, seals_spent)
  values (p_coupon_id, v_uid, v_coupon.seals_required) returning * into v_redemption;
  insert into public.eco_transactions (user_id, amount, kind, description, redemption_id, created_by)
  values (v_uid, -v_coupon.seals_required, 'coupon_debit', 'Resgate: ' || v_coupon.title, v_redemption.id, v_uid);
  insert into public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  values (v_uid, 'coupon_redeemed', 'coupon_redemption', v_redemption.id::text, jsonb_build_object('coupon_id', p_coupon_id, 'seals_spent', v_coupon.seals_required));
  return jsonb_build_object('ok', true, 'code', v_redemption.code, 'balance', v_balance - v_coupon.seals_required);
end;
$$;
revoke execute on function public.redeem_coupon(uuid) from public, anon;
grant execute on function public.redeem_coupon(uuid) to authenticated;

create or replace function public.review_coupon(p_coupon_id uuid, p_approve boolean)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare v_uid uuid := (select auth.uid());
begin
  if v_uid is null or not (select public.has_role(v_uid, 'admin')) then raise exception 'Acesso de administrador exigido'; end if;
  update public.coupons
  set status = case when p_approve then 'approved'::public.coupon_status else 'suspended'::public.coupon_status end,
      approved_by = case when p_approve then v_uid else null end,
      approved_at = case when p_approve then now() else null end
  where id = p_coupon_id;
  if not found then raise exception 'Cupom não encontrado'; end if;
  insert into public.audit_logs (actor_id, action, entity_type, entity_id)
  values (v_uid, case when p_approve then 'coupon_approved' else 'coupon_suspended' end, 'coupon', p_coupon_id::text);
  return true;
end;
$$;
revoke execute on function public.review_coupon(uuid, boolean) from public, anon;
grant execute on function public.review_coupon(uuid, boolean) to authenticated;

create or replace function public.use_redemption(p_redemption_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := (select auth.uid());
  v_supplier uuid;
begin
  select c.supplier_id into v_supplier from public.coupon_redemptions r join public.coupons c on c.id = r.coupon_id where r.id = p_redemption_id and r.status = 'active';
  if not found then raise exception 'Resgate ativo não encontrado'; end if;
  if v_uid is null or not ((select public.has_role(v_uid, 'admin')) or (select public.is_supplier_member(v_supplier, v_uid))) then raise exception 'Você não pode utilizar este resgate'; end if;
  update public.coupon_redemptions set status = 'used', used_at = now() where id = p_redemption_id and status = 'active';
  insert into public.audit_logs (actor_id, action, entity_type, entity_id) values (v_uid, 'redemption_used', 'coupon_redemption', p_redemption_id::text);
  return true;
end;
$$;
revoke execute on function public.use_redemption(uuid) from public, anon;
grant execute on function public.use_redemption(uuid) to authenticated;