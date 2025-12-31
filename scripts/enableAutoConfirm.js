import pg from 'pg'
const { Client } = pg

const password = encodeURIComponent('RWag@1908')
const host = 'ferramentas-supabase.l4wxj7.easypanel.host'
// Trying to connect to the 'postgres' database to access auth schema
const connectionString = `postgres://postgres:${password}@${host}:6543/postgres`

console.log(`Connecting to ${host}...`)

const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false },
})

/*
  Attempt to update the auth configuration directly.
  Note: This generally works if we have superuser/postgres access.
  We are setting 'mailer_autoconfirm' to true so users don't need to click email links.
*/
const sql = `
DO $$
BEGIN
    -- Check if auth.config table exists (it usually doesn't, configs are in env vars often, but let's try updating instances if possible)
    -- Actually, a better bet for runtime config changes without restart is generic SQL settings if supported, but typically env vars are key.
    -- However, let's try to see if we can update the user directly right after creation? No, that's manual.
    
    -- Let's try to use the 'auth.identities' or similar if we can? No.
    
    -- REALISTIC ATTEMPT: Many Supabase setups store config in a table named auth.config, but it might not be editable.
    -- Let's try sending a raw UPDATE if the table exists.
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'auth' AND table_name = 'config') THEN
        UPDATE auth.config
        SET config = jsonb_set(config, '{mailer_autoconfirm}', 'true');
        RAISE NOTICE 'Updated auth.config table.';
    ELSE
        RAISE NOTICE 'Table auth.config not found. Env var change required.';
    END IF;
END $$;
`

// Alternative: We can't easily change server config via SQL if it's ENV driven.
// But we CAN CREATE A TRIGGER that auto-confirms users!
// This is a robust SQL-only workaround.

const sqlAutoConfirmTrigger = `
create or replace function public.auto_confirm_user()
returns trigger as $$
begin
  -- Force confirm the email immediately
  new.email_confirmed_at = now();
  return new;
end;
$$ language plpgsql security definer;

-- Trigger must run BEFORE insert to modify the new row
drop trigger if exists on_auth_user_created_confirm on auth.users;
create trigger on_auth_user_created_confirm
  before insert on auth.users
  for each row execute procedure public.auto_confirm_user();
`

async function run() {
    try {
        await client.connect()
        console.log('Connected. Applying Auto-Confirm Trigger...')

        // We apply the Trigger workaround because it works regardless of Env Vars
        await client.query(sqlAutoConfirmTrigger)

        console.log('Success! Auto-confirm trigger applied.')
        console.log('Any NEW user signing up will be automatically confirmed.')
    } catch (err) {
        console.error('Error executing query:', err)
    } finally {
        await client.end()
    }
}

run()
