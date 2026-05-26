-- ================================================
-- CNU Club Database Schema
-- ================================================

-- users 테이블 (auth.users 연동)
create table public.users (
  id uuid references auth.users(id) on delete cascade primary key,
  email text not null unique,
  name text not null,
  student_id text not null,
  department text not null,
  phone text not null,
  is_president_candidate boolean default false,
  created_at timestamptz default now()
);

-- clubs 테이블
create table public.clubs (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  description text,
  category text not null,
  logo_url text,
  president_id uuid references public.users(id) on delete set null,
  created_at timestamptz default now()
);

-- club_members 테이블
create type public.member_role as enum ('president', 'executive', 'treasurer', 'member', 'inactive', 'alumni');
create type public.member_status as enum ('pending', 'approved', 'rejected');

create table public.club_members (
  id uuid default gen_random_uuid() primary key,
  club_id uuid references public.clubs(id) on delete cascade not null,
  user_id uuid references public.users(id) on delete cascade not null,
  role member_role default 'member',
  status member_status default 'pending',
  reject_reason text,
  created_at timestamptz default now(),
  unique(club_id, user_id)
);

-- notices 테이블
create table public.notices (
  id uuid default gen_random_uuid() primary key,
  club_id uuid references public.clubs(id) on delete cascade not null,
  subgroup_id uuid,
  author_id uuid references public.users(id) on delete set null,
  title text not null,
  content text not null,
  is_pinned boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- notice_attachments 테이블
create table public.notice_attachments (
  id uuid default gen_random_uuid() primary key,
  notice_id uuid references public.notices(id) on delete cascade not null,
  file_url text not null,
  file_name text not null,
  file_size bigint,
  created_at timestamptz default now()
);

-- events 테이블
create table public.events (
  id uuid default gen_random_uuid() primary key,
  club_id uuid references public.clubs(id) on delete cascade not null,
  author_id uuid references public.users(id) on delete set null,
  title text not null,
  event_date timestamptz not null,
  location text,
  description text,
  created_at timestamptz default now()
);

-- event_responses 테이블
create type public.event_response_type as enum ('yes', 'no', 'maybe');

create table public.event_responses (
  id uuid default gen_random_uuid() primary key,
  event_id uuid references public.events(id) on delete cascade not null,
  user_id uuid references public.users(id) on delete cascade not null,
  response event_response_type not null,
  created_at timestamptz default now(),
  unique(event_id, user_id)
);

-- fee_records 테이블 (수입/지출 내역)
create type public.fee_type as enum ('income', 'expense');

create table public.fee_records (
  id uuid default gen_random_uuid() primary key,
  club_id uuid references public.clubs(id) on delete cascade not null,
  type fee_type not null,
  amount integer not null,
  description text not null,
  receipt_url text,
  fee_date date not null,
  created_by uuid references public.users(id) on delete set null,
  created_at timestamptz default now()
);

-- fee_payments 테이블 (부원별 납부 현황)
create table public.fee_payments (
  id uuid default gen_random_uuid() primary key,
  club_id uuid references public.clubs(id) on delete cascade not null,
  user_id uuid references public.users(id) on delete cascade not null,
  amount integer not null,
  is_paid boolean default false,
  due_date date,
  paid_at timestamptz,
  created_at timestamptz default now(),
  unique(club_id, user_id)
);

-- archives 테이블
create table public.archives (
  id uuid default gen_random_uuid() primary key,
  club_id uuid references public.clubs(id) on delete cascade not null,
  title text not null,
  description text,
  tags text[] default '{}',
  year integer not null,
  created_by uuid references public.users(id) on delete set null,
  created_at timestamptz default now()
);

-- archive_files 테이블
create table public.archive_files (
  id uuid default gen_random_uuid() primary key,
  archive_id uuid references public.archives(id) on delete cascade not null,
  file_url text not null,
  file_name text not null,
  file_type text,
  created_at timestamptz default now()
);

-- subgroups 테이블
create table public.subgroups (
  id uuid default gen_random_uuid() primary key,
  club_id uuid references public.clubs(id) on delete cascade not null,
  name text not null,
  description text,
  created_by uuid references public.users(id) on delete set null,
  created_at timestamptz default now()
);

-- subgroup_members 테이블
create table public.subgroup_members (
  id uuid default gen_random_uuid() primary key,
  subgroup_id uuid references public.subgroups(id) on delete cascade not null,
  user_id uuid references public.users(id) on delete cascade not null,
  joined_at timestamptz default now(),
  unique(subgroup_id, user_id)
);

-- notices 테이블에 subgroup_id FK 추가
alter table public.notices
  add constraint notices_subgroup_id_fkey
  foreign key (subgroup_id) references public.subgroups(id) on delete cascade;

-- messages 테이블
create table public.messages (
  id uuid default gen_random_uuid() primary key,
  subgroup_id uuid references public.subgroups(id) on delete cascade not null,
  user_id uuid references public.users(id) on delete set null,
  content text,
  file_url text,
  file_name text,
  created_at timestamptz default now()
);

-- notifications 테이블
create table public.notifications (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  type text not null,
  content text not null,
  related_id uuid,
  related_type text,
  is_read boolean default false,
  created_at timestamptz default now()
);

-- ================================================
-- Indexes
-- ================================================
create index idx_club_members_club_id on public.club_members(club_id);
create index idx_club_members_user_id on public.club_members(user_id);
create index idx_notices_club_id on public.notices(club_id);
create index idx_events_club_id on public.events(club_id);
create index idx_fee_records_club_id on public.fee_records(club_id);
create index idx_messages_subgroup_id on public.messages(subgroup_id);
create index idx_notifications_user_id on public.notifications(user_id);
create index idx_archives_club_id on public.archives(club_id);

-- ================================================
-- Auth Trigger: 회원가입 시 users 테이블 자동 생성
-- ================================================
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.users (id, email, name, student_id, department, phone, is_president_candidate)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'name', ''),
    coalesce(new.raw_user_meta_data->>'student_id', ''),
    coalesce(new.raw_user_meta_data->>'department', ''),
    coalesce(new.raw_user_meta_data->>'phone', ''),
    coalesce((new.raw_user_meta_data->>'is_president_candidate')::boolean, false)
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ================================================
-- Row Level Security
-- ================================================
alter table public.users enable row level security;
alter table public.clubs enable row level security;
alter table public.club_members enable row level security;
alter table public.notices enable row level security;
alter table public.notice_attachments enable row level security;
alter table public.events enable row level security;
alter table public.event_responses enable row level security;
alter table public.fee_records enable row level security;
alter table public.fee_payments enable row level security;
alter table public.archives enable row level security;
alter table public.archive_files enable row level security;
alter table public.subgroups enable row level security;
alter table public.subgroup_members enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;

-- users: 본인만 수정, 전체 열람
create policy "users_select" on public.users for select using (true);
create policy "users_insert" on public.users for insert with check (auth.uid() = id);
create policy "users_update" on public.users for update using (auth.uid() = id);

-- clubs: 전체 열람, 회장 후보만 생성, 회장만 수정
create policy "clubs_select" on public.clubs for select using (true);
create policy "clubs_insert" on public.clubs for insert
  with check (
    exists (select 1 from public.users where id = auth.uid() and is_president_candidate = true)
  );
create policy "clubs_update" on public.clubs for update
  using (president_id = auth.uid());

-- club_members: 멤버는 자기 동아리만 열람
create policy "club_members_select" on public.club_members for select
  using (
    user_id = auth.uid() or
    exists (
      select 1 from public.club_members cm
      where cm.club_id = club_members.club_id
        and cm.user_id = auth.uid()
        and cm.status = 'approved'
    )
  );
create policy "club_members_insert" on public.club_members for insert
  with check (user_id = auth.uid());
create policy "club_members_update" on public.club_members for update
  using (
    exists (
      select 1 from public.club_members cm
      where cm.club_id = club_members.club_id
        and cm.user_id = auth.uid()
        and cm.role = 'president'
        and cm.status = 'approved'
    )
  );

-- helper function: 승인된 멤버 여부 확인
create or replace function public.is_club_member(p_club_id uuid)
returns boolean language sql security definer as $$
  select exists (
    select 1 from public.club_members
    where club_id = p_club_id and user_id = auth.uid() and status = 'approved'
  );
$$;

-- helper function: 회장/임원 여부 확인
create or replace function public.is_club_executive(p_club_id uuid)
returns boolean language sql security definer as $$
  select exists (
    select 1 from public.club_members
    where club_id = p_club_id
      and user_id = auth.uid()
      and role in ('president', 'executive')
      and status = 'approved'
  );
$$;

-- notices: 멤버만 열람, 임원만 작성
create policy "notices_select" on public.notices for select
  using (public.is_club_member(club_id));
create policy "notices_insert" on public.notices for insert
  with check (public.is_club_executive(club_id) and author_id = auth.uid());
create policy "notices_update" on public.notices for update
  using (author_id = auth.uid() or public.is_club_executive(club_id));
create policy "notices_delete" on public.notices for delete
  using (author_id = auth.uid() or public.is_club_executive(club_id));

-- notice_attachments
create policy "notice_attachments_select" on public.notice_attachments for select
  using (
    exists (select 1 from public.notices n where n.id = notice_id and public.is_club_member(n.club_id))
  );
create policy "notice_attachments_insert" on public.notice_attachments for insert
  with check (
    exists (select 1 from public.notices n where n.id = notice_id and public.is_club_executive(n.club_id))
  );

-- events
create policy "events_select" on public.events for select
  using (public.is_club_member(club_id));
create policy "events_insert" on public.events for insert
  with check (public.is_club_executive(club_id) and author_id = auth.uid());
create policy "events_update" on public.events for update
  using (public.is_club_executive(club_id));
create policy "events_delete" on public.events for delete
  using (public.is_club_executive(club_id));

-- event_responses
create policy "event_responses_select" on public.event_responses for select
  using (
    user_id = auth.uid() or
    exists (select 1 from public.events e where e.id = event_id and public.is_club_executive(e.club_id))
  );
create policy "event_responses_insert" on public.event_responses for insert
  with check (
    user_id = auth.uid() and
    exists (select 1 from public.events e where e.id = event_id and public.is_club_member(e.club_id))
  );
create policy "event_responses_update" on public.event_responses for update
  using (user_id = auth.uid());

-- fee_records: 멤버 열람, 회장/총무 작성
create policy "fee_records_select" on public.fee_records for select
  using (public.is_club_member(club_id));
create policy "fee_records_insert" on public.fee_records for insert
  with check (
    exists (
      select 1 from public.club_members
      where club_id = fee_records.club_id
        and user_id = auth.uid()
        and role in ('president', 'treasurer')
        and status = 'approved'
    )
  );
create policy "fee_records_delete" on public.fee_records for delete
  using (
    exists (
      select 1 from public.club_members
      where club_id = fee_records.club_id
        and user_id = auth.uid()
        and role in ('president', 'treasurer')
        and status = 'approved'
    )
  );

-- fee_payments
create policy "fee_payments_select" on public.fee_payments for select
  using (
    user_id = auth.uid() or
    exists (
      select 1 from public.club_members
      where club_id = fee_payments.club_id
        and user_id = auth.uid()
        and role in ('president', 'treasurer')
        and status = 'approved'
    )
  );
create policy "fee_payments_insert" on public.fee_payments for insert
  with check (
    exists (
      select 1 from public.club_members
      where club_id = fee_payments.club_id
        and user_id = auth.uid()
        and role in ('president', 'treasurer')
        and status = 'approved'
    )
  );
create policy "fee_payments_update" on public.fee_payments for update
  using (
    exists (
      select 1 from public.club_members
      where club_id = fee_payments.club_id
        and user_id = auth.uid()
        and role in ('president', 'treasurer')
        and status = 'approved'
    )
  );

-- archives: 졸업생 포함 모든 멤버 열람
create policy "archives_select" on public.archives for select
  using (
    exists (
      select 1 from public.club_members
      where club_id = archives.club_id and user_id = auth.uid() and status = 'approved'
    )
  );
create policy "archives_insert" on public.archives for insert
  with check (public.is_club_executive(club_id) and created_by = auth.uid());

-- archive_files
create policy "archive_files_select" on public.archive_files for select
  using (
    exists (select 1 from public.archives a where a.id = archive_id and public.is_club_member(a.club_id))
  );
create policy "archive_files_insert" on public.archive_files for insert
  with check (
    exists (select 1 from public.archives a where a.id = archive_id and public.is_club_executive(a.club_id))
  );

-- subgroups
create policy "subgroups_select" on public.subgroups for select
  using (public.is_club_member(club_id));
create policy "subgroups_insert" on public.subgroups for insert
  with check (public.is_club_executive(club_id));

-- subgroup_members
create policy "subgroup_members_select" on public.subgroup_members for select
  using (
    exists (
      select 1 from public.subgroups sg
      join public.club_members cm on cm.club_id = sg.club_id
      where sg.id = subgroup_id and cm.user_id = auth.uid() and cm.status = 'approved'
    )
  );
create policy "subgroup_members_insert" on public.subgroup_members for insert
  with check (
    exists (
      select 1 from public.subgroups sg
      join public.club_members cm on cm.club_id = sg.club_id
      where sg.id = subgroup_id and cm.user_id = auth.uid() and cm.role in ('president','executive') and cm.status = 'approved'
    )
  );
create policy "subgroup_members_delete" on public.subgroup_members for delete
  using (user_id = auth.uid());

-- messages
create policy "messages_select" on public.messages for select
  using (
    exists (select 1 from public.subgroup_members where subgroup_id = messages.subgroup_id and user_id = auth.uid())
  );
create policy "messages_insert" on public.messages for insert
  with check (
    user_id = auth.uid() and
    exists (select 1 from public.subgroup_members where subgroup_id = messages.subgroup_id and user_id = auth.uid())
  );

-- notifications
create policy "notifications_select" on public.notifications for select
  using (user_id = auth.uid());
create policy "notifications_update" on public.notifications for update
  using (user_id = auth.uid());

-- ================================================
-- Storage Buckets (Supabase Dashboard에서 직접 생성 필요)
-- ================================================
-- logos (public)
-- receipts (private - 멤버만)
-- archives (private - 멤버만)
-- notice-attachments (private - 멤버만)
-- chat-files (private - 소모임 멤버만)
