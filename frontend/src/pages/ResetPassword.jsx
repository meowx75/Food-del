import { useEffect, useState } from 'react'
import {
  Link,
  useNavigate,
} from 'react-router-dom'

import { supabase } from '../lib/supabaseClient'

function ResetPassword() {
  const navigate = useNavigate()

  const [password, setPassword] =
    useState('')

  const [
    confirmPassword,
    setConfirmPassword,
  ] = useState('')

  const [loading, setLoading] =
    useState(false)

  const [
    checkingSession,
    setCheckingSession,
  ] = useState(true)

  const [error, setError] =
    useState('')

  const [success, setSuccess] =
    useState(false)

  // ========================================
  // PREPARE RECOVERY SESSION
  // ========================================

  useEffect(() => {
    let mounted = true

    const prepareRecovery = async () => {
      try {
        setError('')

        // ========================================
        // CHECK SUPABASE ERROR FROM URL
        // ========================================

        const hash =
          window.location.hash.replace(/^#/, '')

        const hashParams =
          new URLSearchParams(hash)

        const hashError =
          hashParams.get('error')

        const hashErrorCode =
          hashParams.get('error_code')

        if (
          hashError ||
          hashErrorCode
        ) {
          throw new Error(
            'This reset link is invalid or expired.'
          )
        }

        // ========================================
        // HASH TOKEN FLOW
        // #access_token=...
        // #refresh_token=...
        // ========================================

        const accessToken =
          hashParams.get('access_token')

        const refreshToken =
          hashParams.get('refresh_token')

        if (
          accessToken &&
          refreshToken
        ) {
          const {
            error: sessionError,
          } =
            await supabase.auth.setSession({
              access_token:
                accessToken,

              refresh_token:
                refreshToken,
            })

          if (sessionError) {
            console.error(
              'Set recovery session error:',
              sessionError
            )

            throw new Error(
              'This reset link is invalid or expired.'
            )
          }

          // ========================================
          // REMOVE TOKENS FROM URL
          // ========================================

          window.history.replaceState(
            {},
            document.title,
            '/reset-password'
          )
        }

        // ========================================
        // PKCE FLOW
        // ?code=...
        // ========================================

        const params =
          new URLSearchParams(
            window.location.search
          )

        const code =
          params.get('code')

        if (code) {
          const {
            error: exchangeError,
          } =
            await supabase.auth.exchangeCodeForSession(
              code
            )

          if (exchangeError) {
            console.error(
              'Exchange code error:',
              exchangeError
            )

            throw new Error(
              'This reset link is invalid or expired.'
            )
          }

          // ========================================
          // REMOVE CODE FROM URL
          // ========================================

          window.history.replaceState(
            {},
            document.title,
            '/reset-password'
          )
        }

        // ========================================
        // FINAL SESSION CHECK
        // ========================================

        const {
          data,
          error: sessionError,
        } =
          await supabase.auth.getSession()

        if (
          sessionError ||
          !data.session
        ) {
          throw new Error(
            'This reset link is invalid or expired.'
          )
        }

      } catch (error) {
        console.error(
          'Recovery session error:',
          error
        )

        if (mounted) {
          setError(
            error?.message ||
              'This reset link is invalid or expired.'
          )
        }
      } finally {
        if (mounted) {
          setCheckingSession(false)
        }
      }
    }

    prepareRecovery()

    return () => {
      mounted = false
    }
  }, [])

  // ========================================
  // RESET PASSWORD
  // ========================================

  const handleSubmit = async (event) => {
    event.preventDefault()

    setError('')

    // ========================================
    // VALIDATE PASSWORD
    // ========================================

    if (!password) {
      setError(
        'Please enter a new password.'
      )

      return
    }

    if (password.length < 6) {
      setError(
        'Password must be at least 6 characters.'
      )

      return
    }

    if (
      password !== confirmPassword
    ) {
      setError(
        'Passwords do not match.'
      )

      return
    }

    try {
      setLoading(true)

      // ========================================
      // CHECK RECOVERY SESSION
      // ========================================

      const {
        data,
        error: sessionError,
      } =
        await supabase.auth.getSession()

      if (
        sessionError ||
        !data.session
      ) {
        throw new Error(
          'This reset link is invalid or expired.'
        )
      }

      // ========================================
      // UPDATE PASSWORD
      // ========================================

      const {
        error: updateError,
      } =
        await supabase.auth.updateUser({
          password,
        })

      if (updateError) {
        throw updateError
      }

      // ========================================
      // SUCCESS
      // ========================================

      setSuccess(true)

      // ========================================
      // SIGN OUT RECOVERY SESSION
      // ========================================

      await supabase.auth.signOut()

      // ========================================
      // REDIRECT TO LOGIN
      // ========================================

      setTimeout(() => {
        navigate('/login', {
          replace: true,
        })
      }, 2000)

    } catch (error) {
      console.error(
        'Reset password error:',
        error
      )

      setError(
        error?.message ||
          'Unable to reset password.'
      )
    } finally {
      setLoading(false)
    }
  }

  // ========================================
  // CHECKING RECOVERY SESSION
  // ========================================

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-8">

        <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-md items-center justify-center">

          <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl">
              🔐
            </div>

            <h1 className="mt-4 text-xl font-bold text-slate-900">
              Verifying Reset Link
            </h1>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Please wait while we verify your password reset link.
            </p>

          </div>

        </div>

      </div>
    )
  }

  // ========================================
  // SUCCESS
  // ========================================

  if (success) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-8">

        <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-md items-center justify-center">

          <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-2xl">
              ✅
            </div>

            <h1 className="mt-4 text-2xl font-bold text-slate-900">
              Password Reset
            </h1>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Your password has been changed successfully.
            </p>

            <p className="mt-4 text-xs text-slate-400">
              Redirecting to login...
            </p>

          </div>

        </div>

      </div>
    )
  }

  // ========================================
  // INVALID SESSION
  // ========================================

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-8">

        <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-md items-center justify-center">

          <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-2xl">
              ⚠️
            </div>

            <h1 className="mt-4 text-2xl font-bold text-slate-900">
              Reset Link Invalid
            </h1>

            <p className="mt-3 text-sm leading-6 text-red-600">
              {error}
            </p>

            <Link
              to="/forgot-password"
              className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Request New Reset Link
            </Link>

            <Link
              to="/login"
              className="mt-3 inline-flex w-full items-center justify-center rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Back to Login
            </Link>

          </div>

        </div>

      </div>
    )
  }

  // ========================================
  // RESET PASSWORD FORM
  // ========================================

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8">

      <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-md items-center justify-center">

        <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

          {/* Header */}

          <div className="mb-8 text-center">

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl">
              🔑
            </div>

            <h1 className="mt-4 text-2xl font-bold text-slate-900">
              Reset Password
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Create a new password for your account.
            </p>

          </div>

          {/* Form */}

          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >

            {/* New Password */}

            <div>

              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                New Password
              </label>

              <input
                id="password"
                type="password"
                value={password}
                onChange={(event) =>
                  setPassword(
                    event.target.value
                  )
                }
                placeholder="Enter new password"
                autoComplete="new-password"
                disabled={loading}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
              />

            </div>

            {/* Confirm Password */}

            <div>

              <label
                htmlFor="confirm-password"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Confirm New Password
              </label>

              <input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(
                    event.target.value
                  )
                }
                placeholder="Confirm new password"
                autoComplete="new-password"
                disabled={loading}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
              />

            </div>

            {/* Submit */}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? 'Resetting...'
                : 'Reset Password'}
            </button>

          </form>

          {/* Back */}

          <div className="mt-6 text-center">

            <Link
              to="/login"
              className="text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              Back to Login
            </Link>

          </div>

        </div>

      </div>

    </div>
  )
}

export default ResetPassword