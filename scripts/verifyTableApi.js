import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
// Hardcoding service key for this check as it's not in .env yet
const serviceRoleKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyAgCiAgICAicm9sZSI6ICJzZXJ2aWNlX3JvbGUiLAogICAgImlzcyI6ICJzdXBhYmFzZS1kZW1vIiwKICAgICJpYXQiOiAxNjQxNzY5MjAwLAogICAgImV4cCI6IDE3OTk1MzU2MDAKfQ.DaYlNEoUrrEn2Ig7tqibS-PHK5vgusbcbo7X36XVt4Q';

const supabase = createClient(supabaseUrl, serviceRoleKey);

async function checkTable() {
    console.log('1. Fetching user ID...');
    const { data: { users }, error: userError } = await supabase.auth.admin.listUsers();

    if (userError) {
        console.error('Error listing users:', userError);
        process.exit(1);
    }

    const user = users.find(u => u.email === 'rwaguimaraes@gmail.com');
    if (!user) {
        console.log('User rwaguimaraes@gmail.com NOT found in Auth.');
        process.exit(1);
    }
    console.log(`User found: ${user.id}`);

    console.log('2. Checking profile for user...');
    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

    if (profileError) {
        console.log('Error fetching profile:', profileError.message);
        console.log('Code:', profileError.code);
        process.exit(1);
    }

    if (profile) {
        console.log('SUCCESS: Profile found!');
        console.log(profile);
    } else {
        console.log('FAILURE: Profile not found (Trigger might have failed).');
    }
}

checkTable();
