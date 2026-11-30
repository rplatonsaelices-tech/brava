-- =====================================================================
-- BRAVA · Fase 0 · Estructura base de la base de datos
--
-- Crea: perfiles de usuario, empresas (organizaciones), miembros con rol,
-- y las tablas del CRM (etapas del pipeline, contactos, oportunidades y
-- tareas). Cada fila pertenece a una empresa y la seguridad a nivel de fila
-- (RLS) garantiza que nadie vea datos de otra empresa.
--
-- Roles:
--   admin   → dueño/a de la empresa: lo ve y gestiona todo
--   equipo  → miembros del equipo: trabajan en el CRM
--   alumno  → clientes finales: solo verán sus formaciones (Fase 5)
--
-- El archivo se puede ejecutar más de una vez sin romper nada.
-- =====================================================================

-- ---------- Tipos ----------
do $$
begin
  if not exists (select 1 from pg_type where typname = 'member_role') then
    create type public.member_role as enum ('admin', 'equipo', 'alumno');
  end if;
  if not exists (select 1 from pg_type where typname = 'task_priority') then
    create type public.task_priority as enum ('alta', 'media', 'baja');
  end if;
end
$$;

-- ---------- Tablas ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.memberships (
  org_id uuid not null references public.organizations (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.member_role not null default 'equipo',
  created_at timestamptz not null default now(),
  primary key (org_id, user_id)
);
create index if not exists memberships_user_idx on public.memberships (user_id);

create table if not exists public.pipeline_stages (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete cascade,
  name text not null,
  position int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists pipeline_stages_org_idx on public.pipeline_stages (org_id, position);

create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete cascade,
  full_name text not null,
  company text,
  email text,
  phone text,
  source text,
  owner_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists contacts_org_idx on public.contacts (org_id);

create table if not exists public.deals (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete cascade,
  title text not null,
  contact_id uuid references public.contacts (id) on delete set null,
  stage_id uuid references public.pipeline_stages (id) on delete set null,
  value numeric(12, 2) not null default 0,
  owner_id uuid references auth.users (id) on delete set null,
  stage_changed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists deals_org_idx on public.deals (org_id);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete cascade,
  title text not null,
  due_at timestamptz,
  priority public.task_priority not null default 'media',
  done boolean not null default false,
  assignee_id uuid references auth.users (id) on delete set null,
  deal_id uuid references public.deals (id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists tasks_org_idx on public.tasks (org_id);

-- ---------- Funciones de permisos ----------
-- "security definer" permite consultar memberships sin entrar en bucle con RLS.
create or replace function public.has_org_role(target_org uuid, roles public.member_role[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.memberships m
    where m.org_id = target_org
      and m.user_id = (select auth.uid())
      and m.role = any (roles)
  );
$$;

create or replace function public.is_org_member(target_org uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.has_org_role(target_org, array['admin', 'equipo', 'alumno']::public.member_role[]);
$$;

create or replace function public.is_org_staff(target_org uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.has_org_role(target_org, array['admin', 'equipo']::public.member_role[]);
$$;

create or replace function public.shares_org_with(other_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.memberships mine
    join public.memberships theirs on theirs.org_id = mine.org_id
    where mine.user_id = (select auth.uid())
      and theirs.user_id = other_user
  );
$$;

-- ---------- Alta de usuarios ----------
-- Al registrarse: se crea su perfil y, si indicó el nombre de su empresa,
-- se crea la empresa con esa persona como administradora y unas etapas
-- de pipeline por defecto.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_org uuid;
  company text := nullif(trim(new.raw_user_meta_data ->> 'company_name'), '');
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), ''))
  on conflict (id) do nothing;

  if company is not null then
    insert into public.organizations (name, created_by)
    values (left(company, 120), new.id)
    returning id into new_org;

    insert into public.memberships (org_id, user_id, role)
    values (new_org, new.id, 'admin');

    insert into public.pipeline_stages (org_id, name, position)
    values
      (new_org, 'Nuevo lead', 0),
      (new_org, 'Contactado', 1),
      (new_org, 'Propuesta enviada', 2),
      (new_org, 'Negociación', 3),
      (new_org, 'Ganado', 4),
      (new_org, 'Perdido', 5);
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Las funciones internas no deben poder llamarse directamente desde la web.
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- ---------- Seguridad a nivel de fila (RLS) ----------
alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.memberships enable row level security;
alter table public.pipeline_stages enable row level security;
alter table public.contacts enable row level security;
alter table public.deals enable row level security;
alter table public.tasks enable row level security;

-- Perfiles: cada persona ve el suyo y el de quienes comparten empresa.
drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or public.shares_org_with(id));

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Empresas: los miembros la ven; solo administradores la editan.
drop policy if exists "organizations_select" on public.organizations;
create policy "organizations_select" on public.organizations
  for select to authenticated
  using (public.is_org_member(id));

drop policy if exists "organizations_update" on public.organizations;
create policy "organizations_update" on public.organizations
  for update to authenticated
  using (public.has_org_role(id, array['admin']::public.member_role[]))
  with check (public.has_org_role(id, array['admin']::public.member_role[]));

-- Miembros: el equipo ve quién forma parte; solo administradores gestionan.
drop policy if exists "memberships_select" on public.memberships;
create policy "memberships_select" on public.memberships
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_org_staff(org_id));

drop policy if exists "memberships_admin_write" on public.memberships;
create policy "memberships_admin_write" on public.memberships
  for all to authenticated
  using (public.has_org_role(org_id, array['admin']::public.member_role[]))
  with check (public.has_org_role(org_id, array['admin']::public.member_role[]));

-- CRM: administradores y equipo de la empresa; los alumnos no tienen acceso.
do $$
declare
  t text;
begin
  foreach t in array array['pipeline_stages', 'contacts', 'deals', 'tasks'] loop
    execute format('drop policy if exists "%1$s_staff_all" on public.%1$I', t);
    execute format(
      'create policy "%1$s_staff_all" on public.%1$I for all to authenticated '
      'using (public.is_org_staff(org_id)) with check (public.is_org_staff(org_id))',
      t
    );
  end loop;
end
$$;
