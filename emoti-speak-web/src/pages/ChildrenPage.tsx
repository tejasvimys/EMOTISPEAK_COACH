import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { childrenApi, storageKeys } from '../api/client'
import type { ChildResponse } from '../api/client'
import { setCurrentChild, clearCurrentChild } from '../state/currentChild'
import { useTheme } from '../theme/ThemeContext'
import { getThemeForAge } from '../theme/theme'

export function ChildrenPage() {
  const [children, setChildren] = useState<ChildResponse[]>([])
  const [nickname, setNickname] = useState('')
  const [ageYears, setAgeYears] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { setTheme } = useTheme()

  async function loadChildren() {
    setLoading(true)
    setError('')

    try {
      const result = await childrenApi.list()
      setChildren(result)
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Failed to load children')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadChildren()
  }, [])

  async function addChild() {
    setSaving(true)
    setError('')

    try {
      const parsedAge = ageYears.trim() ? Number(ageYears) : null
      await childrenApi.create(nickname, Number.isFinite(parsedAge) ? parsedAge : null)
      setNickname('')
      setAgeYears('')
      await loadChildren()
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Failed to add child')
    } finally {
      setSaving(false)
    }
  }

  function selectChild(child: ChildResponse) {
    setCurrentChild({
      id: child.id,
      nickname: child.nickname,
      ageYears: child.ageYears ?? undefined,
    })
    setTheme(getThemeForAge(child.ageYears ?? undefined))
    localStorage.setItem(storageKeys.selectedChildId, child.id)
    navigate('/practice')
  }

  function logout() {
    localStorage.removeItem(storageKeys.accessToken)
    localStorage.removeItem(storageKeys.selectedChildId)
    clearCurrentChild()
    navigate('/login')
  }

  return (
    <section className="stack">
      <div className="page-card stack">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h1 className="page-title">Children</h1>
          <button className="danger" onClick={logout}>Logout</button>
        </div>
        <p className="page-subtitle">Pick a child or add a new one.</p>

        {error && <p className="error-box">{error}</p>}

        {loading ? (
          <p>Loading children...</p>
        ) : (
          <ul className="children-list">
            {children.length === 0 && <li>No children yet. Add your first child below.</li>}
            {children.map((child) => (
              <li key={child.id} className="children-item">
                <div>
                  <strong>{child.nickname}</strong>
                  <div>Age: {child.ageYears ?? 'N/A'}</div>
                  <div>⭐ Stars: {child.totalStars}</div>
                </div>
                <button className="primary" onClick={() => selectChild(child)}>
                  Practice
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="page-card stack">
        <h2>Add Child</h2>
        <form
          className="stack"
          onSubmit={(event) => {
            event.preventDefault()
            void addChild()
          }}
        >
          <label className="stack">
            <span>Nickname</span>
            <input
              type="text"
              value={nickname}
              onChange={(event) => setNickname(event.target.value)}
              required
            />
          </label>

          <label className="stack">
            <span>Age Years (optional)</span>
            <input
              type="number"
              value={ageYears}
              onChange={(event) => setAgeYears(event.target.value)}
              min={1}
              step={1}
            />
          </label>

          <button className="primary" type="submit" disabled={saving}>
            {saving ? 'Adding...' : 'Add Child'}
          </button>
        </form>
      </div>
    </section>
  )
}
