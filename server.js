
import express from 'express'
import cors from 'cors'
import { createClient } from '@supabase/supabase-js'

const app = express()
app.use(cors())
app.use(express.json())

// Configuração Supabase Admin
const supabaseUrl = 'https://ferramentas-supabase.l4wxj7.easypanel.host/'
// A chave Service Role (NUNCA EXPONHA ISSO NO FRONTEND)
const serviceRoleKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyAgCiAgICAicm9sZSI6ICJzZXJ2aWNlX3JvbGUiLAogICAgImlzcyI6ICJzdXBhYmFzZS1kZW1vIiwKICAgICJpYXQiOiAxNjQxNzY5MjAwLAogICAgImV4cCI6IDE3OTk1MzU2MDAKfQ.DaYlNEoUrrEn2Ig7tqibS-PHK5vgusbcbo7X36XVt4Q'

const supabase = createClient(supabaseUrl, serviceRoleKey)

app.post('/signup', async (req, res) => {
  const { email, password, full_name } = req.body

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' })
  }

  try {
    // Cria o usuário já confirmando o email (Burlar envio de SMTP)
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name }
    })

    if (error) {
      // Se usuário já existe, retornamos erro mas poderíamos tentar logar
      return res.status(400).json({ error: error.message })
    }

    res.json({ user: data.user, message: 'User created and confirmed!' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Internal Server Error' })
  }
})

const PORT = 3000
app.listen(PORT, () => {
  console.log(`Auth Proxy Server running on http://localhost:${PORT}`)
})
