import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import type { CSSProperties, ReactElement } from 'react'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { ChildrenPage } from './pages/ChildrenPage'
import { PracticePage } from './pages/PracticePage'
import { InfoPage } from './pages/InfoPage'
import { getCurrentChild } from './state/currentChild'
import { useTheme } from './theme/ThemeContext'
import { getThemeForAge } from './theme/theme'
import './App.css'

function ProtectedRoute({ children }: Readonly<{ children: ReactElement }>) {
  const token = localStorage.getItem('accessToken')
  if (!token) {
    return <Navigate to="/login" replace />
  }

  return children
}

function App() {
  const hasToken = Boolean(localStorage.getItem('accessToken'))
  const location = useLocation()
  const { theme, setTheme } = useTheme()

  useEffect(() => {
    const currentChild = getCurrentChild()
    if (currentChild) {
      setTheme(getThemeForAge(currentChild.ageYears))
    }
  }, [setTheme])

  const shellStyle: CSSProperties = {
    backgroundColor: theme.backgroundColor,
  }

  const topbarStyle: CSSProperties = {
    backgroundColor: theme.primaryColor,
    color: '#ffffff',
  }

  return (
    <div className="app-shell" style={shellStyle}>
      <header className="topbar" style={topbarStyle}>EmotiSpeak Coach</header>
      <main className={location.pathname === '/practice' ? '' : 'content-wrap'}>
        <Routes>
          <Route
            path="/"
            element={<Navigate to={hasToken ? '/children' : '/login'} replace />}
          />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/info" element={<InfoPage />} />
          <Route
            path="/children"
            element={
              <ProtectedRoute>
                <ChildrenPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/practice"
            element={
              <ProtectedRoute>
                <PracticePage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
