import { useState } from 'react'
import { Link } from 'react-router-dom'
import { forgotPassword } from '../services/authApi'

function ForgotPassword() {
  const [email, setEmail] =
    useState('')

  const [loading, setLoading] =
    useState(false)

  const [error, setError] =
    useState('')

  const [success, setSuccess] =
    useState('')

  const handleSubmit =
    async (event) => {
      event.preventDefault()

      setError('')
      setSuccess('')

      if (!email.trim()) {
        setError(
          'Please enter your email address.'
        )
        return
      }

      try {
        setLoading(true)

        await forgotPassword({
          email: email.trim(),
        })

        setSuccess(
          'If this email is registered, a password reset link has been sent to your email.'
        )
      } catch (error) {
        console.error(
          'Forgot password error:',
          error
        )

        setError(
          error.message ||
            'Unable to send reset email.'
        )
      } finally {
        setLoading(false)
      }
    }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8">

      <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-md items-center justify-center">

        <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

          <div className="mb-8 text-center">

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl">
              🔐
            </div>

            <h1 className="mt-4 text-2xl font-bold text-slate-900">
              Forgot Password?
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Enter the email you used to register.
            </p>

          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm leading-6 text-green-700">
              {success}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >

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
                placeholder="you@example.com"
                autoComplete="email"
                disabled={loading}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
              />

            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? 'Sending...'
                : 'Send Reset Link'}
            </button>

          </form>

          <div className="mt-6 text-center text-sm text-slate-500">

            Remember your password?{' '}

            <Link
              to="/login"
              className="font-semibold text-blue-600 hover:text-blue-700"
            >
              Back to Login
            </Link>

          </div>

        </div>

      </div>

    </div>
  )
}

export default ForgotPassword