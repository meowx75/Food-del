import {
  Navigate,
  Outlet,
} from 'react-router-dom'

import { useAuth } from '../context/useAuth.js'

function ProtectedRoute() {
  const {
    user,
    loading,
  } = useAuth()

  // ========================================
  // CHECK AUTH LOADING
  // ========================================

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />

          <p className="mt-3 text-sm text-slate-500">
            Checking authentication...
          </p>
        </div>
      </div>
    )
  }

  // ========================================
  // NOT AUTHENTICATED
  // ========================================

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
      />
    )
  }

  // ========================================
  // AUTHENTICATED
  // ========================================

  return <Outlet />
}

export default ProtectedRoute