import {
  useEffect,
  useState,
} from 'react'

import {
  clearAuthStorage,
  getCurrentUser,
  getStoredSession,
  getStoredUser,
} from '../services/authApi'

import { AuthContext } from './authContextValue'

export function AuthProvider({
  children,
}) {
  const [
    user,
    setUser,
  ] = useState(() =>
    getStoredUser()
  )

  const [
    loading,
    setLoading,
  ] = useState(true)

  // ========================================
  // LOAD CURRENT USER
  // ========================================

  useEffect(() => {
    let mounted = true

    const loadUser = async () => {
      const session =
        getStoredSession()

      if (!session?.access_token) {
        if (mounted) {
          setUser(null)
          setLoading(false)
        }

        return
      }

      try {
        const result =
          await getCurrentUser()

        if (!mounted) {
          return
        }

        const currentUser =
          result?.data?.user

        if (currentUser) {
          setUser(currentUser)

          localStorage.setItem(
            'studymate_user',
            JSON.stringify(
              currentUser
            )
          )

          window.dispatchEvent(
            new Event('userUpdated')
          )
        } else {
          clearAuthStorage()

          setUser(null)

          window.dispatchEvent(
            new Event('userUpdated')
          )
        }
      } catch (error) {
        console.error(
          'Failed to load current user:',
          error
        )

        if (mounted) {
          clearAuthStorage()

          setUser(null)

          window.dispatchEvent(
            new Event('userUpdated')
          )
        }
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    loadUser()

    return () => {
      mounted = false
    }
  }, [])

  // ========================================
  // UPDATE USER
  // ========================================

  const updateUser = (
    updatedUser
  ) => {
    if (!updatedUser) {
      return
    }

    setUser(updatedUser)

    localStorage.setItem(
      'studymate_user',
      JSON.stringify(
        updatedUser
      )
    )

    window.dispatchEvent(
      new Event('userUpdated')
    )
  }

  // ========================================
  // CLEAR USER
  // ========================================

  const clearUser = () => {
    clearAuthStorage()

    setUser(null)

    window.dispatchEvent(
      new Event('userUpdated')
    )
  }

  // ========================================
  // PROVIDER
  // ========================================

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        updateUser,
        clearUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}