import pg from 'pg'
const { Client } = pg

const password = encodeURIComponent('RWag@1908')
const host = 'ferramentas-supabase.l4wxj7.easypanel.host'
const connectionString = `postgres://postgres:${password}@${host}:5432/postgres`

console.log(`Connecting to ${host}...`)

const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }, // Necessary for many self-hosted/cloud DBs
})

const sql = `
-- Create profiles table
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  updated_at timestamp with time zone,
  username text unique,
  full_name text,
  avatar_url text,
  website text,
  constraint username_length check (char_length(username) >= 3)
);

-- Enable RLS
alter table public.profiles enable row level security;

-- Policies (drop first to avoid errors if exist)
drop policy if exists "Public profiles are viewable by everyone." on profiles;
create policy "Public profiles are viewable by everyone." on profiles for select using (true);

drop policy if exists "Users can insert their own profile." on profiles;
create policy "Users can insert their own profile." on profiles for insert with check (auth.uid() = id);

drop policy if exists "Users can update own profile." on profiles;
create policy "Users can update own profile." on profiles for update using (auth.uid() = id);

-- Function and Trigger
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
`

async function run() {
    try {
        await client.connect()
        console.log('Connected successfully.')
        await client.query(sql)
        console.log('Schema applied successfully!')
    } catch (err) {
        console.error('Error executing query:', err)
    } finally {
        await client.end()
    }
}

run()
