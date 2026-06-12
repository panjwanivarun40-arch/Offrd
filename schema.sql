create table if not exists profiles (
  id uuid primary key default gen_random_uuid(),
  email text,
  cv_text text,
  profile_json jsonb,
  created_at timestamptz default now()
);
create table if not exists saved_jobs (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references profiles(id),
  title text,
  company text,
  location text,
  source text,
  apply_url text,
  posted_at timestamptz,
  verified boolean default false,
  created_at timestamptz default now()
);
create table if not exists contacts (
  id uuid primary key default gen_random_uuid(),
  company text,
  name text,
  title text,
  email text,
  source_url text,
  confidence text,
  created_at timestamptz default now()
);
