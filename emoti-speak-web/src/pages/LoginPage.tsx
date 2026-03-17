import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authApi, storageKeys } from '../api/client'

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function submitLogin() {
    setError('')
    setLoading(true)

    try {
      const response = await authApi.login(email, password)
      localStorage.setItem(storageKeys.accessToken, response.accessToken)
      navigate('/children')
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="page-card stack">
      <h1 className="page-title">Login</h1>
      <p className="page-subtitle">Sign in to continue your child practice sessions.</p>

      {error && <p className="error-box">{error}</p>}

      <form
        className="stack"
        onSubmit={(event) => {
          event.preventDefault()
          void submitLogin()
        }}
      >
        <label className="stack">
          <span>Email</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            autoComplete="email"
          />
        </label>

        <label className="stack">
          <span>Password</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            autoComplete="current-password"
          />
        </label>

        <button className="primary" type="submit" disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>

      <p>
        No account yet? <Link className="helper-link" to="/register">Register here</Link>.
      </p>
    </section>
  )
}
