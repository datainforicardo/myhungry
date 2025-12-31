import { useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import logo from '../assets/logo.png'

export default function Auth() {
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)

  const handleAuth = async (event) => {
    event.preventDefault()
    setLoading(true)
    let error

    if (isSignUp) {
      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: email.split('@')[0],
            avatar_url: '',
          },
        }
      })
      error = signUpError
    } else {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
      error = signInError
    }

    if (error) {
      alert(error.error_description || error.message)
    } else {
      if (isSignUp && !error) {
        const { data: sessionData } = await supabase.auth.getSession()
        if (!sessionData.session) {
          alert('Cadastro realizado com sucesso! (Tente fazer login agora)')
        }
      }
    }
    setLoading(false)
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <img src={logo} alt="Logo MyHungry" className="auth-logo" />
        </div>

        <form onSubmit={handleAuth} className="auth-form">
          <div className="input-group">
            <label className="input-label">E-mail</label>
            <input
              className="input-field"
              type="email"
              placeholder="seu@email.com"
              value={email}
              required
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label className="input-label">Senha</label>
            <input
              className="input-field"
              type="password"
              placeholder="••••••••"
              value={password}
              required
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button className="btn" disabled={loading}>
            {loading ? 'Carregando...' : (isSignUp ? 'Criar Conta' : 'Entrar')}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            {isSignUp ? 'Já tem uma conta?' : "Ainda não tem conta?"}
            <button
              type="button"
              className="link-btn"
              onClick={() => setIsSignUp(!isSignUp)}
            >
              {isSignUp ? 'Fazer Login' : 'Cadastre-se'}
            </button>
          </p>
        </div>
      </div>

      <style>{`
        .auth-page {
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            /* Degradê reduzido em ~35% (menos intenso que o sólido, mas visível) */
            background: linear-gradient(180deg, rgba(240, 106, 12, 0.65) 0%, #ffffff 100%);
            padding: 10px;
        }

        .auth-card {
            /* Removido Glassmorphism - Volta para Branco Sólido */
            background: white;
            padding: 2rem;
            border-radius: 20px;
            /* Borda sutil padrão */
            border: 1px solid #f0f0f0;
            box-shadow: 0 10px 40px rgba(0,0,0,0.08);
            
            width: 100%;
            max-width: 420px;
            text-align: center;
            max-height: 95vh;
            overflow-y: auto;
        }

        .auth-logo {
            width: 220px;
            max-width: 80%;
            height: auto;
            margin-bottom: 1.5rem;
            display: inline-block;
        }
        
        .auth-form {
            margin-bottom: 1rem;
        }

        .input-group {
            margin-bottom: 1rem;
        }

        /* Inputs volta ao padrão limpo */
        .input-field {
            background-color: #fafafa;
            border: 1px solid #e0e0e0;
        }
        .input-field:focus {
            background-color: #fff;
            border-color: var(--brand-green);
        }
        
        .auth-footer {
            margin-top: 1.5rem;
            font-size: 0.9rem;
            color: var(--text-secondary);
        }

        .link-btn {
            background: none;
            border: none;
            color: var(--brand-green);
            font-weight: 700;
            cursor: pointer;
            margin-left: 0.5rem;
            padding: 0;
            font-size: inherit;
        }
        
        .link-btn:hover {
            text-decoration: underline;
        }
      `}</style>
    </div>
  )
}
