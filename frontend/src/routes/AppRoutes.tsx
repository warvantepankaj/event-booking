import { Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { Button } from '../components/common/Button'
import { Loader } from '../components/common/Loader'
import { Login } from '../features/auth/pages/Login'
import { Register } from '../features/auth/pages/Register'
import { useAuth } from '../features/auth/hooks/useAuth'

function Home() {
  const { error, loading, logout, user } = useAuth()
  const navigate = useNavigate()

  if (loading) return <Loader label="Checking your session" />
  if (!user) return <Navigate to="/login" replace />

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <main className="home-page">
      <p className="brand">eventify<span>.</span></p>
      <h1>Welcome, {user.name}</h1>
      <p>You’re signed in as {user.email}.</p>
      {error && <p className="form-error" role="alert">{error}</p>}
      <Button onClick={handleLogout}>Sign out</Button>
    </main>
  )
}

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Home />} path="/" />
      <Route element={<Login />} path="/login" />
      <Route element={<Register />} path="/register" />
      <Route element={<Navigate to="/" replace />} path="*" />
    </Routes>
  )
}
