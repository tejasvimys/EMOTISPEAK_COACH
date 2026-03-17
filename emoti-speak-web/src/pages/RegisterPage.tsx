import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authApi, storageKeys } from '../api/client'

export function RegisterPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function submitRegistration() {
    setError('')
    setLoading(true)

    try {
      const response = await authApi.register(email, password)
      localStorage.setItem(storageKeys.accessToken, response.accessToken)
      navigate('/children')
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="page-card stack">
      <h1 className="page-title">Register</h1>
      <p className="page-subtitle">Create your parent account.</p>

      {error && <p className="error-box">{error}</p>}

      <form
        className="stack"
        onSubmit={(event) => {
          event.preventDefault()
          void submitRegistration()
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
            autoComplete="new-password"
          />
        </label>

        <button className="primary" type="submit" disabled={loading}>
          {loading ? 'Creating account...' : 'Register'}
        </button>
      </form>

      <p>
        Already have an account? <Link className="helper-link" to="/login">Login</Link>.
      </p>
    </section>
  )
}
