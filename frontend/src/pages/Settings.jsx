
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  changePassword,
  logoutUser,
} from '../services/authApi'

function Settings() {
  const navigate = useNavigate()

  // ========================================
  // NOTIFICATIONS
  // ========================================

  const [
    notificationsEnabled,
    setNotificationsEnabled,
  ] = useState(() => {
    const saved =
      localStorage.getItem(
        'studymate_notifications'
      )

    return saved !== 'false'
  })

  // ========================================
  // COMPACT MODE
  // ========================================

  const [
    compactMode,
    setCompactMode,
  ] = useState(() => {
    const saved =
      localStorage.getItem(
        'studymate_compact_mode'
      )

    return saved === 'true'
  })

  // ========================================
  // PASSWORD
  // ========================================

  const [
    showPasswordForm,
    setShowPasswordForm,
  ] = useState(false)

  const [
    currentPassword,
    setCurrentPassword,
  ] = useState('')

  const [
    password,
    setPassword,
  ] = useState('')

  const [
    confirmPassword,
    setConfirmPassword,
  ] = useState('')

  const [
    passwordLoading,
    setPasswordLoading,
  ] = useState(false)

  const [
    passwordMessage,
    setPasswordMessage,
  ] = useState('')

  const [
    passwordError,
    setPasswordError,
  ] = useState('')

  // ========================================
  // LOGOUT
  // ========================================

  const [
    logoutLoading,
    setLogoutLoading,
  ] = useState(false)

  // ========================================
  // SAVE NOTIFICATION SETTING
  // ========================================

  useEffect(() => {
    localStorage.setItem(
      'studymate_notifications',
      String(notificationsEnabled)
    )
  }, [notificationsEnabled])

  // ========================================
  // SAVE COMPACT MODE
  // ========================================

  useEffect(() => {
    localStorage.setItem(
      'studymate_compact_mode',
      String(compactMode)
    )
  }, [compactMode])

  // ========================================
  // CHANGE PASSWORD
  // ========================================

  const handleChangePassword = async (
    event
  ) => {
    event.preventDefault()

    setPasswordError('')
    setPasswordMessage('')

    if (!currentPassword) {
      setPasswordError(
        'Please enter your current password.'
      )
      return
    }

    if (!password) {
      setPasswordError(
        'Please enter a new password.'
      )
      return
    }

    if (password.length < 6) {
      setPasswordError(
        'Password must be at least 6 characters.'
      )
      return
    }

    if (password !== confirmPassword) {
      setPasswordError(
        'New passwords do not match.'
      )
      return
    }

    if (currentPassword === password) {
      setPasswordError(
        'New password must be different from current password.'
      )
      return
    }

    try {
      setPasswordLoading(true)

      await changePassword({
        currentPassword,
        newPassword: password,
      })

      setCurrentPassword('')
      setPassword('')
      setConfirmPassword('')

      setPasswordMessage(
        'Password changed successfully.'
      )

      setShowPasswordForm(false)
    } catch (error) {
      console.error(
        'Change password error:',
        error
      )

      setPasswordError(
        error.message ||
          'Unable to change password.'
      )
    } finally {
      setPasswordLoading(false)
    }
  }

  // ========================================
  // CANCEL PASSWORD FORM
  // ========================================

  const handleCancelPassword = () => {
    setShowPasswordForm(false)

    setCurrentPassword('')
    setPassword('')
    setConfirmPassword('')

    setPasswordError('')
    setPasswordMessage('')
  }

  // ========================================
  // SIGN OUT
  // ========================================

  const handleSignOut = async () => {
    try {
      setLogoutLoading(true)

      await logoutUser()
    } catch (error) {
      console.error(
        'Logout error:',
        error
      )
    } finally {
      localStorage.removeItem(
        'studymate_session'
      )

      localStorage.removeItem(
        'studymate_user'
      )

      navigate('/login', {
        replace: true,
      })
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl">

      {/* ======================================
          HEADER
      ======================================= */}

      <div className="mb-6 sm:mb-8">

        <p className="text-sm font-medium text-blue-600">
          Preferences
        </p>

        <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
          Settings ⚙️
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Customize your StudyMate experience.
        </p>

      </div>

      <div className="space-y-6">

        {/* ====================================
            NOTIFICATIONS
        ===================================== */}

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

          <h2 className="text-lg font-bold text-slate-900">
            Notifications
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Choose how StudyMate keeps you updated.
          </p>

          <div className="mt-5 flex items-center justify-between gap-4">

            <div className="min-w-0">

              <p className="font-medium text-slate-800">
                Enable notifications
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Receive reminders about assignments and schedules.
              </p>

            </div>

            <button
              type="button"
              aria-label="Toggle notifications"
              onClick={() =>
                setNotificationsEnabled(
                  (previous) =>
                    !previous
                )
              }
              className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                notificationsEnabled
                  ? 'bg-blue-600'
                  : 'bg-slate-300'
              }`}
            >
              <span
                className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition ${
                  notificationsEnabled
                    ? 'left-6'
                    : 'left-1'
                }`}
              />
            </button>

          </div>

        </section>

        {/* ====================================
            APPEARANCE
        ===================================== */}

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

          <h2 className="text-lg font-bold text-slate-900">
            Appearance
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Adjust how information is displayed.
          </p>

          <div className="mt-5 flex items-center justify-between gap-4">

            <div className="min-w-0">

              <p className="font-medium text-slate-800">
                Compact mode
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Use a more compact layout for content.
              </p>

            </div>

            <button
              type="button"
              aria-label="Toggle compact mode"
              onClick={() =>
                setCompactMode(
                  (previous) =>
                    !previous
                )
              }
              className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                compactMode
                  ? 'bg-blue-600'
                  : 'bg-slate-300'
              }`}
            >
              <span
                className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition ${
                  compactMode
                    ? 'left-6'
                    : 'left-1'
                }`}
              />
            </button>

          </div>

        </section>

        {/* ====================================
            ACCOUNT
        ===================================== */}

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

          <h2 className="text-lg font-bold text-slate-900">
            Account
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Manage your account.
          </p>

          {/* PASSWORD SUCCESS */}

          {passwordMessage && (
            <div className="mt-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
              {passwordMessage}
            </div>
          )}

          {/* PASSWORD ERROR */}

          {passwordError && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {passwordError}
            </div>
          )}

          <div className="mt-5 space-y-3">

            {/* CHANGE PASSWORD BUTTON */}

            {!showPasswordForm && (
              <button
                type="button"
                onClick={() => {
                  setShowPasswordForm(true)
                  setPasswordError('')
                  setPasswordMessage('')
                }}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-left text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                🔐 Change Password
              </button>
            )}

            {/* PASSWORD FORM */}

            {showPasswordForm && (
              <form
                onSubmit={
                  handleChangePassword
                }
                className="rounded-xl border border-slate-100 bg-slate-50 p-4"
              >

                <div className="space-y-4">

                  {/* CURRENT PASSWORD */}

                  <div>

                    <label
                      htmlFor="current-password"
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      Current Password
                    </label>

                    <input
                      id="current-password"
                      type="password"
                      value={
                        currentPassword
                      }
                      onChange={(event) =>
                        setCurrentPassword(
                          event.target.value
                        )
                      }
                      placeholder="Enter your current password"
                      autoComplete="current-password"
                      disabled={
                        passwordLoading
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                    />

                  </div>

                  {/* NEW PASSWORD */}

                  <div>

                    <label
                      htmlFor="new-password"
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      New Password
                    </label>

                    <input
                      id="new-password"
                      type="password"
                      value={password}
                      onChange={(event) =>
                        setPassword(
                          event.target.value
                        )
                      }
                      placeholder="Enter new password"
                      autoComplete="new-password"
                      disabled={
                        passwordLoading
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                    />

                  </div>

                  {/* CONFIRM NEW PASSWORD */}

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
                      value={
                        confirmPassword
                      }
                      onChange={(event) =>
                        setConfirmPassword(
                          event.target.value
                        )
                      }
                      placeholder="Confirm new password"
                      autoComplete="new-password"
                      disabled={
                        passwordLoading
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                    />

                  </div>

                  {/* BUTTONS */}

                  <div className="flex flex-wrap gap-2">

                    <button
                      type="submit"
                      disabled={
                        passwordLoading
                      }
                      className="rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {passwordLoading
                        ? 'Changing...'
                        : 'Change Password'}
                    </button>

                    <button
                      type="button"
                      onClick={
                        handleCancelPassword
                      }
                      disabled={
                        passwordLoading
                      }
                      className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
                    >
                      Cancel
                    </button>

                  </div>

                </div>

              </form>
            )}

            {/* SIGN OUT */}

            <button
              type="button"
              onClick={handleSignOut}
              disabled={logoutLoading}
              className="w-full rounded-xl border border-red-100 px-4 py-3 text-left text-sm font-medium text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {logoutLoading
                ? 'Signing out...'
                : '🚪 Sign Out'}
            </button>

          </div>

        </section>

      </div>

    </div>
  )
}

export default Settings

