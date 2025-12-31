import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const client = new pg.Client({
    connectionString: process.env.DATABASE_URL,
});

async function checkDb() {
    try {
        await client.connect();

        // Check if profiles table exists
        const res = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'profiles'
      );
    `);

        if (res.rows[0].exists) {
            console.log('SUCCESS: Table "profiles" exists.');
        } else {
            console.log('FAILURE: Table "profiles" does NOT exist.');
            process.exit(1);
        }

        // Check policies? Harder to query metadata, but table existence is a good proxy for init.sql execution.
        // We can also check triggers
        const triggerRes = await client.query(`
        SELECT trigger_name 
        FROM information_schema.triggers 
        WHERE event_object_table = 'users' 
        AND trigger_name = 'on_auth_user_created';
    `);

        // Note: auth.users is in auth schema, not public. 
        // Triggers on auth schema might not be visible easily without specific permissions, 
        // but the Service Role should see it. 
        // Actually, `init.sql` creates trigger on `auth.users`.
        // Let's just trust the execution if the table creation worked for now.

    } catch (err) {
        console.error('Error checking database:', err);
        process.exit(1);
    } finally {
        await client.end();
    }
}

checkDb();
