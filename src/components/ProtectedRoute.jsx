import { Navigate, useLocation } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <main className="grid min-h-[55vh] place-items-center px-5" aria-live="polite">
        <p className="text-sm text-stone-600">Checking your session…</p>
      </main>
    )
  }

  if (!user) return <Navigate to="/login" state={{ from: location }} replace />
  return children
}

export default ProtectedRoute
