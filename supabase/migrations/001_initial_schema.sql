-- Battles table
create table if not exists battles (
  id uuid primary key default gen_random_uuid(),
  mode text not null check (mode in ('ai', 'custom', 'youvsai')),
  artist1_id text not null,
  artist2_id text not null,
  status text not null default 'active' check (status in ('active', 'finished', 'cancelled')),
  created_at timestamptz not null default now()
);

-- Rounds table
create table if not exists rounds (
  id uuid primary key default gen_random_uuid(),
  battle_id uuid not null references battles(id) on delete cascade,
  round_number integer not null,
  song1_id text,
  song2_id text,
  song1_name text,
  song2_name text,
  song1_artist text,
  song2_artist text,
  song1_album_art text,
  song2_album_art text,
  winner integer check (winner in (1, 2)),
  created_at timestamptz not null default now(),
  unique (battle_id, round_number)
);

-- Votes table
create table if not exists votes (
  id uuid primary key default gen_random_uuid(),
  round_id text not null,
  voter_id text not null,
  choice integer not null check (choice in (1, 2)),
  created_at timestamptz not null default now(),
  unique (round_id, voter_id)
);

-- Sessions table (for audience mode QR voting)
create table if not exists sessions (
  id uuid primary key default gen_random_uuid(),
  battle_id uuid not null references battles(id) on delete cascade,
  qr_token text not null unique,
  is_active boolean not null default true,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_rounds_battle_id on rounds(battle_id);
create index if not exists idx_votes_round_id on votes(round_id);
create index if not exists idx_sessions_qr_token on sessions(qr_token);
create index if not exists idx_sessions_battle_id on sessions(battle_id);

-- Enable realtime on votes table
alter publication supabase_realtime add table votes;
alter publication supabase_realtime add table rounds;

-- Row Level Security
alter table battles enable row level security;
alter table rounds enable row level security;
alter table votes enable row level security;
alter table sessions enable row level security;

-- Allow anonymous access (since audience voters don't have accounts)
create policy "Allow public read on battles" on battles for select using (true);
create policy "Allow public insert on battles" on battles for insert with check (true);
create policy "Allow public update on battles" on battles for update using (true);

create policy "Allow public read on rounds" on rounds for select using (true);
create policy "Allow public insert on rounds" on rounds for insert with check (true);
create policy "Allow public update on rounds" on rounds for update using (true);

create policy "Allow public read on votes" on votes for select using (true);
create policy "Allow public insert on votes" on votes for insert with check (true);

create policy "Allow public read on sessions" on sessions for select using (true);
create policy "Allow public insert on sessions" on sessions for insert with check (true);
