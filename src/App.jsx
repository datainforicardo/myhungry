
import { useState, useEffect } from 'react'
import { supabase } from './lib/supabaseClient'
import Auth from './components/Auth'
import './index.css'

function App() {
  const [session, setSession] = useState(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [])

  if (!session) {
    return <Auth />
  }

  return (
    <div className="app-container" style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 20px' }}>
      <header style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 style={{ color: 'var(--brand-orange)', fontSize: '2.5rem', marginBottom: '10px' }}>MyHungry</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem' }}>Coma bem. Viva saudável.</p>
      </header>

      <div className="dashboard">
        <p>Logado como: {session.user.email}</p>
        <button
          className="btn"
          onClick={() => supabase.auth.signOut()}
          style={{ maxWidth: '200px', margin: '20px auto', display: 'block' }}
        >
          Sair
        </button>
      </div>
    </div>
  )
}

export default App
