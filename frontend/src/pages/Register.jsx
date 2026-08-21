
import { useState } from 'react'
import {
  Link,
  useNavigate,
} from 'react-router-dom'

import { registerUser } from '../services/authApi'

function Register() {
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] =
    useState('')
  const [
    confirmPassword,
    setConfirmPassword,
  ] = useState('')

  const [loading, setLoading] =
    useState(false)

  const [error, setError] =
    useState('')

  const [success, setSuccess] =
    useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()

    setError('')
    setSuccess('')

    if (!name.trim()) {
      setError('Please enter your name.')
      return
    }

    if (!email.trim()) {
      setError('Please enter your email.')
      return
    }

    if (!password) {
      setError('Please enter your password.')
      return
    }

    if (password.length < 6) {
      setError(
        'Password must be at least 6 characters.'
      )
      return
    }

    if (password !== confirmPassword) {
      setError(
        'Passwords do not match.'
      )
      return
    }

    try {
      setLoading(true)

      const result =
        await registerUser({
          name: name.trim(),
          email: email.trim(),
          password,
        })

      const session =
        result?.data?.session

      const user =
        result?.data?.user

      /*
       * Supabase may require email confirmation.
       * In that case registration succeeds,
       * but no session is returned yet.
       */

      if (!session) {
        setSuccess(
          'Registration successful. Please check your email to verify your account before logging in.'
        )

        setName('')
        setEmail('')
        setPassword('')
        setConfirmPassword('')

        return
      }

      /*
       * Store authentication data
       * exactly like Login.jsx
       */

      localStorage.setItem(
        'studymate_session',
        JSON.stringify(session)
      )

      if (user) {
        localStorage.setItem(
          'studymate_user',
          JSON.stringify(user)
        )
      }

      navigate('/dashboard', {
        replace: true,
      })
    } catch (error) {
      console.error(
        'Register error:',
        error
      )

      setError(
        error?.message ||
          'Unable to create your account. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8">

      <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-md items-center justify-center">

        <div className="w-full">

          {/* Header */}

          <div className="mb-6 text-center">

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-2xl">
              📚
            </div>

            <h1 className="mt-4 text-2xl font-bold text-slate-900 sm:text-3xl">
              Create Account
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Start managing your study life with StudyMate.
            </p>

          </div>

          {/* Card */}

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">

            {/* Error */}

            {error && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-600">
                {error}
              </div>
            )}

            {/* Success */}

            {success && (
              <div className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm leading-6 text-green-700">
                {success}

                <div className="mt-3">

                  <Link
                    to="/login"
                    className="font-semibold text-green-700 underline hover:text-green-800"
                  >
                    Go to Login
                  </Link>

                </div>

              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="space-y-5"
            >

              {/* Name */}

              <div>

                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Name
                </label>

                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(event) =>
                    setName(
                      event.target.value
                    )
                  }
                  required
                  placeholder="Your name"
                  autoComplete="name"
                  disabled={loading}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                />

              </div>

              {/* Email */}

              <div>

                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Email
                </label>

                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) =>
                    setEmail(
                      event.target.value
                    )
                  }
                  required
                  placeholder="you@example.com"
                  autoComplete="email"
                  disabled={loading}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                />

              </div>

              {/* Password */}

              <div>

                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Password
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
                  required
                  placeholder="••••••••"
                  autoComplete="new-password"
                  disabled={loading}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                />

                <p className="mt-1.5 text-xs text-slate-400">
                  Minimum 6 characters.
                </p>

              </div>

              {/* Confirm Password */}

              <div>

                <label
                  htmlFor="confirm-password"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Confirm Password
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
                  required
                  placeholder="••••••••"
                  autoComplete="new-password"
                  disabled={loading}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                />

              </div>

              {/* Submit */}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading
                  ? 'Creating Account...'
                  : 'Create Account'}
              </button>

            </form>

            {/* Login */}

            <p className="mt-6 text-center text-sm text-slate-500">

              Already have an account?{' '}

              <Link
                to="/login"
                className="font-semibold text-blue-600 hover:text-blue-700"
              >
                Login
              </Link>

            </p>

          </div>

        </div>

      </div>

    </div>
  )
}

export default Register
