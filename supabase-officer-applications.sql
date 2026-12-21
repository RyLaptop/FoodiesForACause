-- Run once in the Supabase SQL editor. Anyone can submit; only you can read (Table Editor).
create table if not exists officer_applications (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 2 and 100),
  email text not null check (email ~* '^[^@\s]+@([a-z0-9-]+\.)*tamu\.edu$' and char_length(email) <= 254),
  phone text not null check (char_length(phone) between 10 and 20),
  equal_interest boolean not null,
  ftv_rank smallint check (ftv_rank between 1 and 4),
  social_rank smallint check (social_rank between 1 and 4),
  fundraising_rank smallint check (fundraising_rank between 1 and 4),
  outreach_rank smallint check (outreach_rank between 1 and 4),
  leadership_experience text not null check (char_length(leadership_experience) between 2 and 3000),
  relevant_experience text not null check (char_length(relevant_experience) between 2 and 3000),
  why_officer text not null check (char_length(why_officer) between 2 and 3000),
  has_car boolean not null,
  has_kitchen boolean not null,
  gpa_above_25 boolean not null,
  hours_10_next_semester boolean not null,
  graduation text not null check (char_length(graduation) between 4 and 30),
  hours_per_week smallint not null check (hours_per_week between 1 and 80),
  can_attend_meetings boolean not null,
  favorite_food text not null check (char_length(favorite_food) between 2 and 200),
  check (equal_interest or (ftv_rank is not null and social_rank is not null and fundraising_rank is not null and outreach_rank is not null
         and ftv_rank <> social_rank and ftv_rank <> fundraising_rank and ftv_rank <> outreach_rank
         and social_rank <> fundraising_rank and social_rank <> outreach_rank and fundraising_rank <> outreach_rank))
);

alter table officer_applications enable row level security;

drop policy if exists "anon insert" on officer_applications;
create policy "anon insert" on officer_applications for insert to anon with check (true);

grant usage on schema public to anon;
grant insert on officer_applications to anon;

-- Officer login: allow officer_data() to read this table. Add 'officer_applications' to the allowed-table array
-- in the function's `if p_table <> all (array[...])` check (done 2026-12-09), then the Officer applications tab works.

-- 2026-12-21: added fundraising_rank and widened ranks to 1-4 on the live table (alter table ... add column fundraising_rank,
-- then dropped and re-added the rank checks to match the definitions above).
