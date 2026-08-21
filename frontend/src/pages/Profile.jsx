import { useState } from 'react'
import { updateProfile } from '../services/authApi'

// ========================================
// GET STORED USER
// ========================================

const getStoredUser = () => {
  try {
    const storedUser =
      localStorage.getItem(
        'studymate_user'
      )

    if (!storedUser) {
      return null
    }

    return JSON.parse(storedUser)
  } catch (error) {
    console.error(
      'Failed to read user:',
      error
    )

    return null
  }
}

function Profile() {
  const storedUser = getStoredUser()

  // ========================================
  // STATE
  // ========================================

  const [name, setName] = useState(
    storedUser?.user_metadata?.name ||
      storedUser?.user_metadata?.full_name ||
      ''
  )

  const [email] = useState(
    storedUser?.email || ''
  )

  const [saving, setSaving] =
    useState(false)

  const [message, setMessage] =
    useState('')

  const [error, setError] =
    useState('')

  // ========================================
  // SAVE PROFILE
  // ========================================

  const handleSave = async (event) => {
    event.preventDefault()

    setMessage('')
    setError('')

    if (!name.trim()) {
      setError(
        'กรุณากรอกชื่อ'
      )

      return
    }

    try {
      setSaving(true)

      const result =
        await updateProfile({
          name: name.trim(),
        })

      const updatedUser =
        result?.data?.user

      if (updatedUser) {
        // Update localStorage
        localStorage.setItem(
          'studymate_user',
          JSON.stringify(
            updatedUser
          )
        )

        // ========================================
        // REALTIME USER SYNC
        // แจ้ง Topbar และ component อื่น ๆ
        // ว่าข้อมูล user เปลี่ยนแล้ว
        // ========================================

        window.dispatchEvent(
          new Event('userUpdated')
        )

        // Update UI immediately
        setName(
          updatedUser
            ?.user_metadata
            ?.name || name.trim()
        )
      }

      setMessage(
        'บันทึกข้อมูลเรียบร้อยแล้ว'
      )
    } catch (error) {
      console.error(
        'Save profile error:',
        error
      )

      setError(
        error.message ||
          'ไม่สามารถบันทึกข้อมูลได้'
      )
    } finally {
      setSaving(false)
    }
  }

  // ========================================
  // CANCEL
  // ========================================

  const handleCancel = () => {
    const currentUser =
      getStoredUser()

    setName(
      currentUser
        ?.user_metadata
        ?.name ||
        currentUser
          ?.user_metadata
          ?.full_name ||
        ''
    )

    setMessage('')
    setError('')
  }

  // ========================================
  // AVATAR
  // ========================================

  const avatar =
    name.trim()
      ? name
          .trim()
          .charAt(0)
          .toUpperCase()
      : 'U'

  // ========================================
  // UI
  // ========================================

  return (
    <div className="mx-auto w-full max-w-4xl">

      {/* HEADER */}

      <div className="mb-6 sm:mb-8">

        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          Profile
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Manage your profile information.
        </p>

      </div>

      {/* PROFILE CARD */}

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">

        {/* USER HEADER */}

        <div className="flex flex-col items-center gap-4 border-b border-slate-100 pb-6 sm:flex-row">

          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-blue-100 text-3xl font-bold text-blue-600">
            {avatar}
          </div>

          <div className="text-center sm:text-left">

            <h2 className="text-xl font-bold text-slate-900">
              {name || 'Student'}
            </h2>

            <p className="text-sm text-slate-500">
              {email}
            </p>

          </div>

        </div>

        {/* SUCCESS */}

        {message && (
          <div className="mt-6 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-600">
            {message}
          </div>
        )}

        {/* ERROR */}

        {error && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* FORM */}

        <form
          onSubmit={handleSave}
          className="mt-6"
        >

          <div className="grid gap-4 sm:grid-cols-2">

            {/* NAME */}

            <div>

              <label
                htmlFor="profile-name"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Name
              </label>

              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(event) =>
                  setName(
                    event.target.value
                  )
                }
                disabled={saving}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
              />

            </div>

            {/* EMAIL */}

            <div>

              <label
                htmlFor="profile-email"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Email
              </label>

              <input
                id="profile-email"
                type="email"
                value={email}
                disabled
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-500 outline-none"
              />

            </div>

          </div>

          {/* BUTTONS */}

          <div className="mt-6 flex flex-wrap gap-3">

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving
                ? 'Saving...'
                : 'Save Changes'}
            </button>

            <button
              type="button"
              onClick={handleCancel}
              disabled={saving}
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
            >
              Cancel
            </button>

          </div>

        </form>

      </div>

    </div>
  )
}

export default Profile