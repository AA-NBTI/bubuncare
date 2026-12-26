-- 부분케어: 사용자별 데이터 분리
--
-- 적용: npm run db:check 로 미리 본 뒤 npm run db:push. 새 프로젝트와 기존 프로젝트
-- 모두에 쓸 수 있고, 여러 번 실행해도 결과가 같다. 저장된 행은 지우거나 바꾸지 않는다.
--
-- 주의: 아래 네 테이블에 이미 있던 RLS 정책은 모두 교체한다. 정책은 하나라도 허용하면
-- 통과되므로, "모두 허용" 정책이 남아 있으면 분리가 되지 않는다.

begin;

-- 1. 테이블 -----------------------------------------------------------------

create table if not exists public.guardian_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.care_profiles (
  id uuid primary key default gen_random_uuid(),
  child_user_id uuid references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.hospital_cards (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.care_profiles (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.medications (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.care_profiles (id) on delete cascade,
  hospital_id uuid references public.hospital_cards (id) on delete set null,
  created_at timestamptz not null default now()
);

-- 화면에서 쓰는 열. 기존 테이블에 없는 것만 추가된다.
alter table public.guardian_profiles
  add column if not exists user_id uuid references auth.users (id) on delete cascade,
  add column if not exists name text,
  add column if not exists phone text,
  add column if not exists relation_to_user text;

alter table public.care_profiles
  add column if not exists child_user_id uuid references auth.users (id) on delete cascade,
  add column if not exists name text,
  add column if not exists relationship text,
  add column if not exists birth_date date,
  add column if not exists main_condition text;

alter table public.hospital_cards
  add column if not exists hospital_name text,
  add column if not exists department text,
  add column if not exists doctor_name text,
  add column if not exists main_diagnosis text,
  add column if not exists visit_cycle text,
  add column if not exists next_appointment date,
  add column if not exists last_visit_date date,
  add column if not exists pre_visit_check text,
  add column if not exists special_notes text,
  add column if not exists color_hex text,
  add column if not exists visit_cost integer;

alter table public.medications
  add column if not exists hospital_id uuid references public.hospital_cards (id) on delete set null,
  add column if not exists drug_name text,
  add column if not exists dosage text,
  add column if not exists morning boolean default false,
  add column if not exists afternoon boolean default false,
  add column if not exists evening boolean default false,
  add column if not exists bedtime boolean default false,
  add column if not exists caution_memo text,
  add column if not exists symptom_tag text,
  add column if not exists purchase_type text,
  add column if not exists purchase_date date,
  add column if not exists cost integer;

-- 보호자 정보는 계정당 하나 (화면의 upsert 가 이 인덱스를 사용한다)
create unique index if not exists guardian_profiles_user_id_key on public.guardian_profiles (user_id);
create index if not exists care_profiles_child_user_id_idx on public.care_profiles (child_user_id);
create index if not exists hospital_cards_profile_id_idx on public.hospital_cards (profile_id);
create index if not exists medications_profile_id_idx on public.medications (profile_id);

-- 2. 접근 권한 ---------------------------------------------------------------

-- 로그인하지 않은 요청은 테이블에 접근할 수 없다.
revoke all on public.guardian_profiles, public.care_profiles, public.hospital_cards, public.medications from anon;
grant select, insert, update, delete
  on public.guardian_profiles, public.care_profiles, public.hospital_cards, public.medications to authenticated;

alter table public.guardian_profiles enable row level security;
alter table public.care_profiles enable row level security;
alter table public.hospital_cards enable row level security;
alter table public.medications enable row level security;

do $$
declare p record;
begin
  for p in
    select tablename, policyname from pg_policies
    where schemaname = 'public'
      and tablename in ('guardian_profiles', 'care_profiles', 'hospital_cards', 'medications')
  loop
    execute format('drop policy %I on public.%I', p.policyname, p.tablename);
  end loop;
end $$;

create policy "own guardian profile" on public.guardian_profiles
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "own care profiles" on public.care_profiles
  for all to authenticated
  using (child_user_id = (select auth.uid()))
  with check (child_user_id = (select auth.uid()));

create policy "hospital cards of own profiles" on public.hospital_cards
  for all to authenticated
  using (profile_id in (select id from public.care_profiles where child_user_id = (select auth.uid())))
  with check (profile_id in (select id from public.care_profiles where child_user_id = (select auth.uid())));

-- 약은 같은 이용자의 병원에만 연결할 수 있다.
create policy "medications of own profiles" on public.medications
  for all to authenticated
  using (profile_id in (select id from public.care_profiles where child_user_id = (select auth.uid())))
  with check (
    profile_id in (select id from public.care_profiles where child_user_id = (select auth.uid()))
    and (
      hospital_id is null
      or exists (
        select 1 from public.hospital_cards h
        where h.id = medications.hospital_id and h.profile_id = medications.profile_id
      )
    )
  );

commit;
