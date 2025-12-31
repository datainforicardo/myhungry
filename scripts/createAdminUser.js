
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ferramentas-supabase.l4wxj7.easypanel.host/'
const serviceRoleKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyAgCiAgICAicm9sZSI6ICJzZXJ2aWNlX3JvbGUiLAogICAgImlzcyI6ICJzdXBhYmFzZS1kZW1vIiwKICAgICJpYXQiOiAxNjQxNzY5MjAwLAogICAgImV4cCI6IDE3OTk1MzU2MDAKfQ.DaYlNEoUrrEn2Ig7tqibS-PHK5vgusbcbo7X36XVt4Q'

const supabase = createClient(supabaseUrl, serviceRoleKey)

async function createUser() {
    const email = 'rwaguimaraes@gmail.com'
    const password = 'password123'

    console.log(`Creating user ${email}...`)

    const { data, error } = await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true // This bypasses the email verification!
    })

    if (error) {
        console.error('Error creating user:', error.message)
        // If user already exists, we can try to update it to be confirmed
        if (error.message.includes('already registered')) {
            console.log('User exists. Attempting to force confirm...')
            // We need the User ID to update. Fetching user by email not directly exposed in admin easily without listUsers
            const { data: { users }, error: listError } = await supabase.auth.admin.listUsers()
            const user = users.find(u => u.email === email)

            if (user) {
                const { error: updateError } = await supabase.auth.admin.updateUserById(
                    user.id,
                    { email_confirm: true }
                )
                if (updateError) console.error('Update failed:', updateError)
                else console.log('User manually confirmed!')
            }
        }
    } else {
        console.log('User created successfully!')
        console.log('Email:', data.user.email)
        console.log('ID:', data.user.id)
        console.log('---')
        console.log('You can now login with:')
        console.log('Email: rwaguimaraes@gmail.com')
        console.log('Password: password123')
    }
}

createUser()
